/**
 * 票 08：写回可见性与幂等。
 *
 * 这组用例只盯一件事：用户点完「修复绑定」，能不能在面板里认出自己刚写进去的那一行。
 *
 * 原实现写 home 层、展示层也含 profile 层，但没有任何一处告诉用户
 * 「哪一层是写入层」，于是用户盯着 profile 层看，以为修复没生效。
 * 本票只对齐可见性：写入层保持不变（home 层），把它显式标出来。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { boundPatch, configFor, fakeHost, isolatedEnv, makeRepo, makeTemp, readText, writeRegistry } from './helpers.mjs'

/** 挂载 bind 插件，返回注册的工具表。 */
async function mountBind(home, overrides = {}) {
  const { apply } = await import('../../lib/bind/index.js')
  const host = fakeHost()
  apply(host.ctx, { home, syncProfilePatch: true, ...overrides }, isolatedEnv(home))
  const find = (name) => {
    const tool = host.tools.find((item) => item.name === name)
    assert.ok(tool, `${name} 应已注册`)
    return tool
  }
  return { find, host }
}

/** 造一个未绑定的工作区：仓库有索引，注册表认识它，两层补丁都空。 */
async function unboundFixture() {
  const home = await makeTemp('aoci-vis-')
  const repo = await makeRepo(home, 'demo')
  await writeRegistry(home, [{ id: 'w1', title: 'demo', path: repo }])
  await fs.mkdir(path.join(home, 'profiles', 'desktop'), { recursive: true })
  await fs.writeFile(path.join(home, 'cordis.patch.yml'), '# home patch\n', 'utf8')
  await fs.writeFile(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), '# profile patch\n', 'utf8')
  return { home, repo }
}

test('补丁文件清单里恰好一个写入层，且它就是 home 层', async () => {
  const { home } = await unboundFixture()
  const { find } = await mountBind(home)
  const value = await find('aoci_bind_status').execute({ include_orphans: false })
  const primaries = value.patchFiles.filter((file) => file.primary === true)
  assert.equal(primaries.length, 1, '应恰好有一个写入层，实际：' + JSON.stringify(value.patchFiles))
  assert.equal(primaries[0].role, 'home', '写入层应是 home 层')
  assert.equal(primaries[0].file, path.join(home, 'cordis.patch.yml'), '写入层路径应是 home 层的补丁文件')
})

test('修复完成后立刻查状态，能看到刚写入的绑定条目', async () => {
  const { home, repo } = await unboundFixture()
  const { find } = await mountBind(home, { aociBinary: '/usr/bin/true' })
  const repair = await find('aoci_bind_repair').execute({})
  assert.equal(repair.changes.length, 1, '首次修复应产生一条新增，实际：' + JSON.stringify(repair.changes))
  assert.equal(repair.errors.length, 0, '首次修复不应有错误：' + JSON.stringify(repair.errors))

  const after = await find('aoci_bind_status').execute({ include_orphans: false })
  const bound = after.workspaces.filter((workspace) => workspace.state === 'bound')
  assert.equal(bound.length, 1, '修复后工作区应变为已绑定，实际：' + JSON.stringify(after.workspaces))
  assert.equal(bound[0].path, repo)
  assert.equal(after.summary.problems, 0, '修复后问题数应为 0')
})

test('连续执行两次修复：第二次零变更、零备份、文件字节级不变', async () => {
  const { home } = await unboundFixture()
  const { find } = await mountBind(home, { aociBinary: '/usr/bin/true' })
  const repairTool = find('aoci_bind_repair')

  const first = await repairTool.execute({})
  assert.equal(first.changes.length, 1)
  assert.equal(first.backups.length, 1, '首次写入应有备份')
  const patchFile = path.join(home, 'cordis.patch.yml')
  const bytesAfterFirst = await readText(patchFile)

  const second = await repairTool.execute({})
  assert.equal(second.changes.length, 0, '第二次不应产生变更，实际：' + JSON.stringify(second.changes))
  assert.equal(second.backups.length, 0, '第二次不应产生备份，实际：' + JSON.stringify(second.backups))
  assert.equal(await readText(patchFile), bytesAfterFirst, '第二次不应改动文件内容')
})

test('已绑定状态下重复修复不改动文件，也不留新备份', async () => {
  const home = await makeTemp('aoci-vis-bound-')
  const repo = await makeRepo(home, 'demo')
  await writeRegistry(home, [{ id: 'w1', title: 'demo', path: repo }])
  await fs.mkdir(path.join(home, 'profiles', 'desktop'), { recursive: true })
  // 只写 home 层一条：这正是 repair 的写入层，重复跑必须零变更。
  const patch = boundPatch({ id: 'aoci-demo', serverName: 'aoci-demo', repo })
  await fs.writeFile(path.join(home, 'cordis.patch.yml'), patch, 'utf8')
  await fs.writeFile(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), '# profile patch\n', 'utf8')

  const { find } = await mountBind(home, { aociBinary: '/usr/bin/true' })
  const before = await readText(path.join(home, 'cordis.patch.yml'))
  const repair = await find('aoci_bind_repair').execute({})
  assert.equal(repair.changes.length, 0, '已绑定状态不应产生变更：' + JSON.stringify(repair.changes))
  assert.equal(repair.backups.length, 0, '不应产生备份')
  assert.equal(await readText(path.join(home, 'cordis.patch.yml')), before, '文件应字节级不变')
})

test('面板绑定路由标出写入层路径，与实际写入路径相同', async () => {
  const { home, repo } = await unboundFixture()
  // 先让 repair 写一次，好让展示里真的有 home 层条目。
  const { find } = await mountBind(home, { aociBinary: '/usr/bin/true' })
  await find('aoci_bind_repair').execute({})
  const { apply } = await import('../../lib/index.js')
  const routes = new Map()
  const fakeFs = {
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
      try {
        return readdirSync(p, { withFileTypes: true }).map((entry) => ({
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
          target: path.join(p, entry.name),
        }))
      } catch {
        return []
      }
    },
  }
  const ctx = {
    get: (name) => (name === 'fs' ? fakeFs : undefined),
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
  apply(ctx, { updateCheck: false, bind: { home, syncProfilePatch: true, aociBinary: '/usr/bin/true' } })
  const handler = routes.get('/aoci-panel/binding')
  assert.ok(handler, 'binding 路由应已注册')

  const json = await new Promise((resolve, reject) => {
    const req = {
      method: 'GET',
      url: '/aoci-panel/binding?repo=' + encodeURIComponent(repo) + '&dshHome=' + encodeURIComponent(home),
    }
    const out = {
      writeHead() {},
      end(text) {
        resolve(JSON.parse(text || '{}'))
      },
    }
    Promise.resolve().then(() => handler(req, out)).catch(reject)
  })

  assert.equal(json.writePath, path.join(home, 'cordis.patch.yml'), '应标出写入层路径')
  assert.equal(json.writeTarget, 'home', '写入层应是 home')
  assert.ok(
    (json.rows || []).some((row) => row.target === 'home'),
    '展示的补丁行应含 home 层条目',
  )
})

test('配置里的写入层与状态展示一致：home 层永远排第一', async () => {
  const home = await makeTemp('aoci-vis-order-')
  const config = configFor(home, { syncProfilePatch: true })
  assert.equal(config.patchFiles[0].role, 'home', '配置里第一项应是 home 层')
  assert.equal(config.patchFiles[0].file, path.join(home, 'cordis.patch.yml'))
  assert.ok(
    config.patchFiles.some((entry) => entry.role === 'profile'),
    '开启同步后应含 profile 层',
  )
})
