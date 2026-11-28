/**
 * serverName 冲突的判定域：只有「同时生效的补丁层」才能互相比 serverName。
 *
 * DSH 一次只加载一个 profile（`DSH_PROFILE`）。补丁的生效集合是
 * `<home>/cordis.patch.yml` + `<home>/profiles/<活动 profile>/cordis.patch.yml`。
 * 其余 profile 的补丁文件在同一时刻是惰性的 —— 它们里面的 serverName
 * 与活动层重名，不会导致 Loader 冲突。
 *
 * 上游实现把「所有 profile 层」聚合进同一个 Map 再比名字，于是同一份
 * 插件被装进 6 个 profile 时，面板报「serverName 在 6 处重复」——
 * 这是误报：那 6 个文件永远不同时加载。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'

/** 造 DSH home，含若干 profile 目录，各带一个空补丁文件。 */
function fakeHome(profiles) {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-scope-'))
  for (const name of profiles) {
    const dir = path.join(home, 'profiles', name)
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'cordis.patch.yml'), '# empty\n', 'utf8')
  }
  writeFileSync(path.join(home, 'cordis.patch.yml'), '# empty\n', 'utf8')
  return home
}

/** 一个 dsh-mcp-client 行。 */
function mcpRow({ id, serverName, repo = '/tmp/demo-repo' }) {
  return [
    '- insert:',
    '    - id: ' + id,
    "      name: '@deepseek-ai/dsh-mcp-client'",
    '      config:',
    "        serverName: '" + serverName + "'",
    '        transport: stdio',
    "        command: '/usr/local/bin/aoci'",
    '        args:',
    "          - '--repo'",
    "          - '" + repo + "'",
    "          - 'mcp'",
    '',
  ].join('\n')
}

function fakeFs() {
  return {
    async resolve(target) {
      return { path: typeof target === 'string' ? target : String(target && target.path) }
    },
    async stat(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      try {
        const info = statSync(p)
        return { type: info.isDirectory() ? 'directory' : 'file', size: info.size, mtimeMs: info.mtimeMs }
      } catch {
        return undefined
      }
    },
    async readText(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      try {
        return readFileSync(p, 'utf8')
      } catch {
        return null
      }
    },
    async listDir(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      let entries = []
      try {
        entries = readdirSync(p, { withFileTypes: true })
      } catch {
        return []
      }
      return entries.map((entry) => ({
        name: entry.name,
        type: entry.isDirectory() ? 'directory' : 'file',
        target: path.join(p, entry.name),
      }))
    },
    async writeText() {
      throw new Error('本用例不允许写盘')
    },
    processPath(target) {
      return typeof target === 'string' ? target : String(target && target.path)
    },
  }
}

async function mountPanel({ home, profile }) {
  const { apply } = await import('../../lib/index.js')
  const routes = new Map()
  const services = {
    fs: fakeFs(),
    sessions: { get: () => undefined },
    workspaceRegistry: { list: () => [] },
  }
  const ctx = {
    get: (name) => services[name],
    effect: (fn) => {
      fn()
      return () => {}
    },
    inject: () => {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { updateCheck: false, profile, bind: { home, syncProfilePatch: true } })
  return routes
}

async function getJson(handler, url) {
  const res = await new Promise((resolve, reject) => {
    const req = Readable.from([])
    req.method = 'GET'
    req.url = url
    const out = {
      status: 0,
      text: '',
      writeHead(status) {
        this.status = status
      },
      end(text) {
        this.text = text || ''
        resolve(this)
      },
    }
    Promise.resolve().then(() => handler(req, out)).catch(reject)
  })
  return JSON.parse(res.text)
}

function codesOf(json) {
  return (json.findings || []).map((finding) => finding.code)
}

test('同一 serverName 只出现在非活动 profile 层时不报冲突', async () => {
  const home = fakeHome(['desktop', 'web', 'acp'])
  try {
    // 三个 profile 各装一份同名 MCP，但只有 desktop 生效。
    for (const name of ['desktop', 'web', 'acp']) {
      writeFileSync(path.join(home, 'profiles', name, 'cordis.patch.yml'), mcpRow({ id: 'magpie', serverName: 'magpie-artifacts' }), 'utf8')
    }
    const routes = await mountPanel({ home, profile: 'desktop' })
    const json = await getJson(routes.get('/aoci-panel/binding'), '/aoci-panel/binding?dshHome=' + encodeURIComponent(home))
    assert.ok(
      !codesOf(json).includes('SERVER_NAME_CONFLICT'),
      '三个 profile 永不同时加载，不该报冲突；实际 findings=' + JSON.stringify(codesOf(json)),
    )
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('活动 profile 层与 home 层同名时才报冲突', async () => {
  const home = fakeHome(['desktop'])
  try {
    writeFileSync(path.join(home, 'cordis.patch.yml'), mcpRow({ id: 'magpie-home', serverName: 'magpie-artifacts' }), 'utf8')
    writeFileSync(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), mcpRow({ id: 'magpie-profile', serverName: 'magpie-artifacts' }), 'utf8')
    const routes = await mountPanel({ home, profile: 'desktop' })
    const json = await getJson(routes.get('/aoci-panel/binding'), '/aoci-panel/binding?dshHome=' + encodeURIComponent(home))
    const conflict = (json.findings || []).find((finding) => finding.code === 'SERVER_NAME_CONFLICT')
    assert.ok(conflict, 'home 层与活动 profile 层同时生效，同名必须报冲突')
    assert.match(conflict.message, /magpie-artifacts/)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('活动 profile 层内部同名两次才报冲突', async () => {
  const home = fakeHome(['desktop'])
  try {
    writeFileSync(
      path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'),
      mcpRow({ id: 'a', serverName: 'dup' }) + mcpRow({ id: 'b', serverName: 'dup' }),
      'utf8',
    )
    const routes = await mountPanel({ home, profile: 'desktop' })
    const json = await getJson(routes.get('/aoci-panel/binding'), '/aoci-panel/binding?dshHome=' + encodeURIComponent(home))
    assert.ok(codesOf(json).includes('SERVER_NAME_CONFLICT'), '同一文件内同名两次必须报冲突')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('行数据标出哪些层当前生效', async () => {
  const home = fakeHome(['desktop', 'web'])
  try {
    writeFileSync(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), mcpRow({ id: 'on', serverName: 'on' }), 'utf8')
    writeFileSync(path.join(home, 'profiles', 'web', 'cordis.patch.yml'), mcpRow({ id: 'off', serverName: 'off' }), 'utf8')
    const routes = await mountPanel({ home, profile: 'desktop' })
    const json = await getJson(routes.get('/aoci-panel/binding'), '/aoci-panel/binding?dshHome=' + encodeURIComponent(home))
    const on = (json.rows || []).find((row) => row.id === 'on')
    const off = (json.rows || []).find((row) => row.id === 'off')
    assert.equal(on && on.active, true, '活动 profile 层的行应标 active')
    assert.equal(off && off.active, false, '非活动 profile 层的行应标 active=false')
    assert.equal(json.activeProfile, 'desktop', '返回值应带出当前活动 profile 名')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})
