/**
 * 票 07：profile 目录发现与绑定状态。
 *
 * 这组用例只断言一件事：判断「这一项是不是目录」时，两种写法都要认。
 *
 *   - 文件系统抽象实际返回的是标准写法 `directory`；
 *   - 上游代码只认简写 `dir`，于是所有 profile 补丁被跳过；
 *   - 结果是面板永远列不出 profile 层，绑定状态恒为「未绑定」，
 *     一条正常的绑定行还会被报成孤儿。
 *
 * 全部在伪造文件系统里跑：不读真实 DSH home，不跑真实 aoci。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'

/** 造一个假的 DSH home，含 profiles/<name>/cordis.patch.yml。 */
function fakeHome(names = ['desktop', 'web']) {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-profile-'))
  for (const name of names) {
    const dir = path.join(home, 'profiles', name)
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'cordis.patch.yml'), '# empty\n', 'utf8')
  }
  return home
}

/** 一条指向某仓库的 AOCI 行。 */
function aociRow({ id, serverName, repo, command = '/Users/x/.local/bin/aoci' }) {
  return [
    '    - id: ' + id,
    "      name: '@deepseek-ai/dsh-mcp-client'",
    '      config:',
    "        serverName: '" + serverName + "'",
    '        transport: stdio',
    "        command: '" + command + "'",
    '        args:',
    "          - '--repo'",
    "          - '" + repo.replace(/\\/g, '/') + "'",
    "          - 'mcp'",
  ].join('\n')
}

/**
 * 造一个伪造文件系统。
 *
 * `dirType` 决定 listDir / stat 返回的目录项 type 用哪种写法：
 * `directory` 是 DSH fs 抽象的实际写法，`dir` 是上游代码假设的简写。
 */
function fakeFs({ dirType = 'directory' } = {}) {
  return {
    async resolve(target) {
      return { path: typeof target === 'string' ? target : String(target && target.path) }
    },
    async stat(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      try {
        const info = statSync(p)
        return { type: info.isDirectory() ? dirType : 'file', size: info.size, mtimeMs: info.mtimeMs }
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
        type: entry.isDirectory() ? dirType : 'file',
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

/** 挂载面板插件，返回注册的路由表。 */
async function mountPanel({ dirType, home, registry = [] }) {
  const { apply } = await import('../../lib/index.js')
  const routes = new Map()
  const services = {
    fs: fakeFs({ dirType }),
    sessions: { get: () => undefined },
    workspaceRegistry: { list: () => registry },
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
  apply(ctx, { updateCheck: false, bind: { home, syncProfilePatch: true } })
  return routes
}

/** 调一个 GET 路由，返回解析后的 JSON。 */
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

test('目录类型：标准写法 directory 与简写 dir 都认（profile 层被列出来）', async () => {
  for (const dirType of ['directory', 'dir']) {
    const home = fakeHome(['desktop'])
    const repo = mkdtempSync(path.join(os.tmpdir(), 'aoci-profile-repo-'))
    try {
      writeFileSync(path.join(repo, 'aoci.txt'), '#Project: demo\n', 'utf8')
      // profile 层放一条只有它才有的行，用它证明 profile 目标被扫描到了。
      writeFileSync(
        path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'),
        ['# profile patch', '- insert:', aociRow({ id: 'aoci-profile-only', serverName: 'aoci-profile-only', repo }), ''].join('\n'),
        'utf8',
      )
      writeFileSync(path.join(home, 'cordis.patch.yml'), '# empty\n', 'utf8')

      const routes = await mountPanel({ dirType, home, registry: [{ id: 'w1', title: 'demo', path: repo }] })
      const handler = routes.get('/aoci-panel/binding')
      assert.ok(handler, 'binding 路由应已注册')
      const json = await getJson(
        handler,
        '/aoci-panel/binding?repo=' + encodeURIComponent(repo) + '&dshHome=' + encodeURIComponent(home),
      )
      const profileRows = (json.rows || []).filter((row) => String(row.target).startsWith('profile:'))
      assert.ok(
        profileRows.length > 0,
        `type=${dirType} 时 profile 层不应为空，实际 rows=` + JSON.stringify((json.rows || []).map((row) => row.target)),
      )
      assert.ok(
        profileRows.some((row) => row.target === 'profile:desktop'),
        '应能看到 profile:desktop',
      )
    } finally {
      rmSync(home, { recursive: true, force: true })
      rmSync(repo, { recursive: true, force: true })
    }
  }
})

test('绑定状态：正常绑定行不被报成孤儿，不报未绑定', async () => {
  const home = fakeHome(['desktop'])
  const repo = mkdtempSync(path.join(os.tmpdir(), 'aoci-profile-repo-'))
  try {
    writeFileSync(path.join(repo, 'aoci.txt'), '#Project: demo\n', 'utf8')
    const patch = ['# test patch', '- insert:', aociRow({ id: 'aoci-demo', serverName: 'aoci-demo', repo }), ''].join('\n')
    writeFileSync(path.join(home, 'cordis.patch.yml'), patch, 'utf8')
    writeFileSync(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), patch, 'utf8')

    const routes = await mountPanel({ dirType: 'directory', home, registry: [{ id: 'w1', title: 'demo', path: repo }] })
    const handler = routes.get('/aoci-panel/binding')
    const json = await getJson(
      handler,
      '/aoci-panel/binding?repo=' + encodeURIComponent(repo) + '&dshHome=' + encodeURIComponent(home),
    )
    assert.equal(
      (json.findings || []).filter((item) => item.code === 'NOT_BOUND').length,
      0,
      '正常绑定行不应报未绑定',
    )
    const demoRows = (json.rows || []).filter((row) => row.serverName === 'aoci-demo')
    assert.ok(demoRows.length >= 2, '两层补丁各有一条，应都被读到')
    assert.ok(demoRows.every((row) => row.matches === true), '每条都应匹配本仓库')
  } finally {
    rmSync(home, { recursive: true, force: true })
    rmSync(repo, { recursive: true, force: true })
  }
})

test('工具侧状态：补丁文件清单里包含 profile 层条目', async () => {
  const home = fakeHome(['desktop'])
  try {
    writeFileSync(path.join(home, 'cordis.patch.yml'), '# empty\n', 'utf8')
    const { apply: applyBind } = await import('../../lib/bind/index.js')
    const { fakeHost } = await import('./helpers.mjs')
    const host = fakeHost()
    applyBind(host.ctx, { home, syncProfilePatch: true }, {
      USERPROFILE: home,
      HOME: home,
      DSH_HOME: home,
      DSH_PROFILE: 'desktop',
      DSH_PROFILE_DIR: path.join(home, 'profiles', 'desktop'),
    })
    const tool = host.tools.find((item) => item.name === 'aoci_bind_status')
    assert.ok(tool, 'aoci_bind_status 应已注册')
    const value = await tool.execute({ include_orphans: false })
    const roles = (value.patchFiles || []).map((item) => item.role)
    assert.ok(roles.includes('home'), '应含 home 层，实际：' + JSON.stringify(roles))
    assert.ok(roles.includes('profile'), '应含 profile 层，实际：' + JSON.stringify(roles))
    assert.equal(value.summary.problems, 0, '干净环境下问题数应为 0')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})
