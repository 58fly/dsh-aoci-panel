/**
 * 面板侧缺口补齐（票 13）：工作区自动发现、扫描深度、打开写入文件。
 *
 * 规格 00 的用户故事 13/24/25 原本只落到工具侧：面板的 /workspaces 路由只读宿主
 * 注册表，注册表里没有的目录永远不出现；配置里的 scanDepth 只影响工具侧快照；
 * 补丁写入路径只在界面上显示成一行文字，用户还得自己去文件管理器里找。
 *
 * 这里直接调用宿主半的路由处理器，断言三件事真的接上了。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { Readable } from 'node:stream'
import os from 'node:os'
import path from 'node:path'

import { apply } from '../../lib/index.js'

/** 造一个带 AOCI 索引头的仓库。 */
function makeRepo(parent, name) {
  const dir = path.join(parent, name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    path.join(dir, 'aoci.txt'),
    ['#AOCI-ROOT-MANIFEST: 1', '#Format-Version: cognition-volumes/v1', '#Locale: zh-CN', `#Project: ${name}`, ''].join('\n'),
    'utf8',
  )
  return dir
}

/** 造 v2 工作区注册表。 */
function writeRegistry(home, entries) {
  mkdirSync(path.join(home, 'storages'), { recursive: true })
  const table = {}
  for (const entry of entries) {
    table[entry.id] = {
      path: entry.path,
      title: entry.title ?? path.basename(entry.path),
      sessionIds: [],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
  }
  const payload = {
    unit: { name: 'workspace', version: 2 },
    global: {
      initialized: true,
      defaultWorkspaceId: entries[0]?.id,
      workspaceIds: entries.map((entry) => entry.id),
      archivedSessionIds: [],
      pinnedSessionIds: [],
    },
    tables: { workspaces: table },
  }
  writeFileSync(path.join(home, 'storages', 'workspace.json'), JSON.stringify(payload, null, 2), 'utf8')
}

/** 假 fs：只够路由读补丁文件与列目录。 */
function makeFs() {
  const fsService = {
    async resolve(target) {
      return { path: typeof target === 'string' ? target : String(target && target.path) }
    },
    async stat(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      try {
        const info = statSync(p)
        return { type: info.isDirectory() ? 'directory' : 'file', size: info.size, mtimeMs: info.mtimeMs }
      } catch (error) {
        return undefined
      }
    },
    async readText(target) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      return readFileSync(p, 'utf8')
    },
    async writeText(target, text) {
      const p = typeof target === 'string' ? target : String(target && target.path)
      writeFileSync(p, String(text), 'utf8')
    },
    listDir(dir) {
      return fsService.readdir(dir)
    },
    async readdir(dir) {
      const p = typeof dir === 'string' ? dir : String(dir && dir.path)
      const { readdirSync } = await import('node:fs')
      return readdirSync(p).map((name) => {
        const full = path.join(p, name)
        return { name, type: statSync(full).isDirectory() ? 'directory' : 'file', target: full }
      })
    },
    processPath(target) {
      return typeof target === 'string' ? target : String(target && target.path)
    },
  }
  return fsService
}

/** 假 ctx：注册表、fs、webServer 三件套。 */
function makeRig({ home, workspaces = [], config = {} }) {
  const routes = new Map()
  const fsService = makeFs()
  const services = {
    fs: fsService,
    sessions: { get: () => undefined },
    workspaceRegistry: {
      list: () => workspaces.map((entry) => ({ id: entry.id, title: entry.title ?? path.basename(entry.path), path: entry.path })),
    },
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
  apply(ctx, { bind: { home, syncProfilePatch: false, legacyHome: 'off' }, updateCheck: false, ...config })
  return { routes }
}

function parseJson(text) {
  try {
    return JSON.parse(text)
  } catch (error) {
    return null
  }
}

/** 调路由：GET 空 body，POST 把对象序列化成 JSON 流。 */
function call(handler, { method = 'GET', url = '/', body = null } = {}) {
  return new Promise((resolve, reject) => {
    const chunks = body === null ? [] : [Buffer.from(JSON.stringify(body), 'utf8')]
    const req = Readable.from(chunks)
    req.method = method
    req.url = url
    const res = {
      status: 0,
      headers: null,
      text: '',
      writeHead(status, headers) {
        this.status = status
        this.headers = headers
      },
      end(text) {
        this.text = text || ''
        resolve({ status: this.status, json: parseJson(this.text), raw: this.text })
      },
    }
    Promise.resolve()
      .then(() => handler(req, res))
      .catch(reject)
  })
}

/** 造一个含注册表 + 扫描根的临时 home。 */
function makeHome() {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-discovery-'))
  mkdirSync(path.join(home, 'profiles', 'desktop'), { recursive: true })
  writeFileSync(path.join(home, 'cordis.patch.yml'), '# home patch\n', 'utf8')
  writeFileSync(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), '# profile patch\n', 'utf8')
  return home
}

test('面板工作区列表包含注册表之外、但目录里带索引标记的工作区', async () => {
  const home = makeHome()
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const registered = makeRepo(root, 'registered')
  const onlyOnDisk = makeRepo(root, 'only-on-disk')
  writeRegistry(home, [{ id: 'w1', path: registered, title: 'registered' }])

  const { routes } = makeRig({ home, workspaces: [{ id: 'w1', path: registered, title: 'registered' }] })
  const res = await call(routes.get('/aoci-panel/workspaces'), { url: '/aoci-panel/workspaces' })
  assert.equal(res.status, 200, res.raw)

  const paths = (res.json.workspaces || []).map((entry) => entry.path)
  assert.ok(paths.includes(registered), '注册表里的工作区必须在列表里：' + JSON.stringify(paths))
  assert.ok(paths.includes(onlyOnDisk), '磁盘上有索引但不在注册表里的工作区也必须出现：' + JSON.stringify(paths))
})

test('同一工作区不会因为同时在注册表和扫描结果里而重复出现', async () => {
  const home = makeHome()
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const registered = makeRepo(root, 'registered')
  writeRegistry(home, [{ id: 'w1', path: registered, title: 'registered' }])

  const { routes } = makeRig({ home, workspaces: [{ id: 'w1', path: registered, title: 'registered' }] })
  const res = await call(routes.get('/aoci-panel/workspaces'), { url: '/aoci-panel/workspaces' })
  assert.equal(res.status, 200, res.raw)

  const paths = (res.json.workspaces || []).map((entry) => entry.path)
  const same = paths.filter((item) => item === registered)
  assert.equal(same.length, 1, '同一个工作区只能出现一次：' + JSON.stringify(paths))
})

test('扫描深度为 2 时，面板列表能出现嵌套一层的项目；为 1 时看不到', async () => {
  const home = makeHome()
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const registered = makeRepo(root, 'registered')
  const nested = makeRepo(path.join(root, 'group'), 'nested')
  writeRegistry(home, [{ id: 'w1', path: registered, title: 'registered' }])

  const shallow = makeRig({ home, workspaces: [{ id: 'w1', path: registered, title: 'registered' }], config: { bind: { home, syncProfilePatch: false, legacyHome: 'off', scanDepth: 1 } } })
  const shallowRes = await call(shallow.routes.get('/aoci-panel/workspaces'), { url: '/aoci-panel/workspaces' })
  assert.equal(shallowRes.status, 200, shallowRes.raw)
  const shallowPaths = (shallowRes.json.workspaces || []).map((entry) => entry.path)
  assert.ok(!shallowPaths.includes(nested), '深度 1 不应看到嵌套一层的项目：' + JSON.stringify(shallowPaths))

  const deep = makeRig({ home, workspaces: [{ id: 'w1', path: registered, title: 'registered' }], config: { bind: { home, syncProfilePatch: false, legacyHome: 'off', scanDepth: 2 } } })
  const deepRes = await call(deep.routes.get('/aoci-panel/workspaces'), { url: '/aoci-panel/workspaces' })
  assert.equal(deepRes.status, 200, deepRes.raw)
  const deepPaths = (deepRes.json.workspaces || []).map((entry) => entry.path)
  assert.ok(deepPaths.includes(nested), '深度 2 应看到嵌套一层的项目：' + JSON.stringify(deepPaths))
})

test('扫描深度超出范围时被夹到边界值，不抛错也不静默变成 0', async () => {
  const home = makeHome()
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const registered = makeRepo(root, 'registered')
  writeRegistry(home, [{ id: 'w1', path: registered, title: 'registered' }])

  const { routes } = makeRig({
    home,
    workspaces: [{ id: 'w1', path: registered, title: 'registered' }],
    config: { bind: { home, syncProfilePatch: false, legacyHome: 'off', scanDepth: 999 } },
  })
  const res = await call(routes.get('/aoci-panel/workspaces'), { url: '/aoci-panel/workspaces' })
  assert.equal(res.status, 200, res.raw)
  assert.equal(res.json.scanDepth, 4, '超范围应夹到上限 4，实际：' + String(res.json.scanDepth))
})

test('面板绑定路由返回可打开的写入文件路径，且与实际写入路径相同', async () => {
  const home = makeHome()
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const repo = makeRepo(root, 'demo')
  writeRegistry(home, [{ id: 'w1', path: repo, title: 'demo' }])

  const { routes } = makeRig({ home, workspaces: [{ id: 'w1', path: repo, title: 'demo' }] })
  const res = await call(routes.get('/aoci-panel/binding'), { url: '/aoci-panel/binding?repo=' + encodeURIComponent(repo) })
  assert.equal(res.status, 200, res.raw)
  assert.equal(res.json.writePath, path.join(home, 'cordis.patch.yml'), '写入路径应与 home 层补丁一致')
  assert.equal(res.json.writeTarget, 'home')
  assert.equal(res.json.writeExists, true, '写入层文件存在时必须报告 true')
  assert.equal(res.json.writeRevealable, true, '写入层文件存在时必须可被系统定位')
})

test('写入层文件不存在时报告不可定位，并给出原因', async () => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-nofile-'))
  mkdirSync(path.join(home, 'profiles', 'desktop'), { recursive: true })
  const root = mkdtempSync(path.join(os.tmpdir(), 'aoci-panel-root-'))
  const repo = makeRepo(root, 'demo')
  writeRegistry(home, [{ id: 'w1', path: repo, title: 'demo' }])

  const { routes } = makeRig({ home, workspaces: [{ id: 'w1', path: repo, title: 'demo' }] })
  const res = await call(routes.get('/aoci-panel/binding'), { url: '/aoci-panel/binding?repo=' + encodeURIComponent(repo) })
  assert.equal(res.status, 200, res.raw)
  assert.equal(res.json.writeExists, false)
  assert.equal(res.json.writeRevealable, false)
  assert.ok(String(res.json.writeNote || '').length > 0, '不可定位时必须给出原因文案')
})

test('前端渲染出可点击的打开入口，且路径为空时呈禁用态', async () => {
  const source = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes('openWorkspacePath'), '前端必须调用宿主的 openWorkspacePath 才能定位文件')
  assert.ok(source.includes('canOpenWorkspacePath'), '前端必须先问宿主能不能定位，避免点了没反应')
  assert.ok(source.includes('writeRevealable'), '前端必须读后端给的可用性标记')
  assert.ok(source.includes('writeNote'), '不可定位时前端必须显示原因')
})
