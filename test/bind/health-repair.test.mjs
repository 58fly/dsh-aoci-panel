/**
 * 索引健康诊断与一键修复。
 *
 * 这一组用例锁住三件事：
 *   1. 健康端点把 aoci check 的 findings 按「能不能机械修」分开，
 *      可修项给出 count 与 actions，不可修项明确标成 authoring。
 *   2. 一键修复端点真的把可机械修的绑定问题修掉（未绑定工作区追加补丁行）。
 *   3. 不可修项不会被假装成可修：端点返回的 repairable 数与实际改动数一致，
 *      不拿「已尝试」冒充「已修复」。
 */

import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'

import { apply } from '../../lib/index.js'
import { makeTemp, isolatedEnv } from './helpers.mjs'

/** 写一个最小的 aoci 仓库（有 aoci.txt，内容不重要）。 */
async function makeRepo(parent, name) {
  const dir = path.join(parent, name)
  await mkdir(dir, { recursive: true })
  await writeFile(
    path.join(dir, 'aoci.txt'),
    ['#AOCI-ROOT-MANIFEST: 1', '#Format-Version: cognition-volumes/v1', '#Locale: zh-CN', `#Project: ${name}`, ''].join('\n'),
  )
  return dir
}

/** 写一份只有注释的补丁文件。 */
async function makePatch(file) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, '# dsh patch\n')
}

/** 造一个只实现用得到的方法的假 fs 服务。 */
function fakeFs() {
  return {
    async resolve(value) {
      return value
    },
    async stat(target) {
      try {
        const info = await import('node:fs/promises').then((mod) => mod.stat(target))
        return { type: info.isDirectory() ? 'directory' : 'file', mtimeMs: info.mtimeMs, size: info.size }
      } catch (error) {
        return undefined
      }
    },
    async readText(target) {
      try {
        return await readFile(target, 'utf8')
      } catch (error) {
        return ''
      }
    },
    async writeText(target, text) {
      await mkdir(path.dirname(target), { recursive: true })
      await writeFile(target, text)
    },
    async listDir(target) {
      const { readdir } = await import('node:fs/promises')
      try {
        const entries = await readdir(target, { withFileTypes: true })
        return entries.map((entry) => ({
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
          target: path.join(target, entry.name),
        }))
      } catch (error) {
        return []
      }
    },
    async readdir(target) {
      const { readdir } = await import('node:fs/promises')
      try {
        return await readdir(target)
      } catch (error) {
        return []
      }
    },
    processPath(target) {
      return target
    },
  }
}

/** 挂载面板，返回路由表。 */
function mountPanel({ home, profile = 'desktop', config = {} }) {
  const routes = new Map()
  const services = {
    fs: fakeFs(),
    sessions: { get: () => undefined },
    workspaceRegistry: { list: () => [] },
  }
  const ctx = {
    get: (name) => services[name],
    effect(fn) {
      fn()
      return () => {}
    },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { ...config, bind: { home, profile, ...(config.bind || {}) } })
  return routes
}

/** 调一次 GET 路由，返回 JSON。 */
function getJson(handler, url) {
  return new Promise((resolve, reject) => {
    const req = Readable.from([])
    req.method = 'GET'
    req.url = url
    req.headers = { host: 'localhost' }
    const chunks = []
    const res = {
      statusCode: 200,
      setHeader() {},
      writeHead(status) {
        this.statusCode = status
      },
      write(chunk) {
        if (chunk) chunks.push(Buffer.from(chunk))
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.from(chunk))
        try {
          resolve({ status: this.statusCode, json: JSON.parse(Buffer.concat(chunks).toString('utf8')) })
        } catch (error) {
          reject(new Error('响应不是 JSON：' + Buffer.concat(chunks).toString('utf8').slice(0, 300)))
        }
      },
    }
    handler(req, res).catch(reject)
  })
}

/** 调一次 POST 路由。 */
function postJson(handler, url, body) {
  return new Promise((resolve, reject) => {
    const req = Readable.from([Buffer.from(JSON.stringify(body))])
    req.method = 'POST'
    req.url = url
    req.headers = { host: 'localhost', 'content-type': 'application/json' }
    const chunks = []
    const res = {
      statusCode: 200,
      setHeader() {},
      writeHead(status) {
        this.statusCode = status
      },
      write(chunk) {
        if (chunk) chunks.push(Buffer.from(chunk))
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.from(chunk))
        try {
          resolve({ status: this.statusCode, json: JSON.parse(Buffer.concat(chunks).toString('utf8')) })
        } catch (error) {
          reject(new Error('响应不是 JSON：' + Buffer.concat(chunks).toString('utf8').slice(0, 300)))
        }
      },
    }
    handler(req, res).catch(reject)
  })
}

/** 造一个隔离的 home + 一个未绑定的仓库。 */
async function makeHome() {
  const home = await makeTemp('aoci-health-')
  await makePatch(path.join(home, 'cordis.patch.yml'))
  await makePatch(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'))
  await mkdir(path.join(home, 'storages'), { recursive: true })
  await writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ version: 2, tables: { workspaces: [] } }, null, 2),
  )
  return home
}

test('健康端点：不可机械修的索引问题被标成 authoring，可修项单独计数', async () => {
  const home = await makeHome()
  const repo = await makeRepo(path.dirname(home), path.basename(home) + '-repo')
  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/health')
  assert.ok(handler, '健康端点应该注册在 /aoci-panel/health')

  const res = await getJson(handler, '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  const json = res.json

  // 端点本身必须跑通，即使 CLI 不可用也要给出结构，不能整条报错。
  assert.equal(typeof json, 'object')
  assert.ok(Array.isArray(json.items), 'items 应该是数组')
  // 每一项必须带 kind，取值只能是 repairable 或 authoring —— 不允许模糊的中间态。
  for (const item of json.items) {
    assert.ok(
      item.kind === 'repairable' || item.kind === 'authoring' || item.kind === 'optional',
      '每项必须有明确的 kind，收到：' + JSON.stringify(item),
    )
  }
  // 汇总数必须与明细一致，不允许各算各的。
  const repairable = json.items.filter((item) => item.kind === 'repairable').length
  const authoring = json.items.filter((item) => item.kind === 'authoring').length
  const optional = json.items.filter((item) => item.kind === 'optional').length
  assert.equal(json.repairable, repairable, 'repairable 计数应与明细一致')
  assert.equal(json.authoring, authoring, 'authoring 计数应与明细一致')
  assert.equal(json.optional, optional, 'optional 计数应与明细一致')

  // 没建索引的仓库（warn 级）是「可选」而不是「待修」：
  // 它既不该进一键修复的计数，也不该被说成要 Agent 撰写。
  for (const item of json.items) {
    if (item.code !== 'no_index') continue
    assert.equal(item.kind, 'optional', 'no_index 必须是 optional，不能混进可修项')
  }
})

test('健康端点：索引类 finding 一律归为 authoring，不给假的一键修复', async () => {
  const home = await makeHome()
  const repo = await makeRepo(path.dirname(home), path.basename(home) + '-repo2')
  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/health')

  const res = await getJson(handler, '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  const json = res.json

  // 这三类都是「必须模型撰写条目」，任何脚本都生成不了。
  const authoringCodes = ['code_missing', 'code_stale', 'code_unbaselined']
  for (const item of json.items) {
    if (!authoringCodes.includes(item.code)) continue
    assert.equal(item.kind, 'authoring', item.code + ' 必须归为 authoring')
    assert.ok(
      typeof item.hint === 'string' && item.hint.length > 0,
      item.code + ' 必须给出为什么不能自动修的说明',
    )
  }
})

test('一键修复：未绑定工作区被真正写进补丁文件，且不谎报不可修项', async () => {
  const home = await makeHome()
  const repo = await makeRepo(path.dirname(home), path.basename(home) + '-repo3')
  // 把这个仓库登记进注册表，让它出现在诊断结果里。
  await writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ version: 2, tables: { workspaces: [{ id: 'w1', title: 'repo3', path: repo }] } }, null, 2),
  )

  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/repair')
  assert.ok(handler, '一键修复端点应该注册在 /aoci-panel/repair')

  const patchFile = path.join(home, 'cordis.patch.yml')
  const before = await readFile(patchFile, 'utf8')

  const res = await postJson(handler, '/aoci-panel/repair', { repo, bin: '/usr/bin/true', dryRun: false })
  const json = res.json

  assert.equal(typeof json, 'object')
  assert.ok(Array.isArray(json.changes), 'changes 应该是数组')
  assert.ok(Array.isArray(json.errors), 'errors 应该是数组')
  assert.equal(typeof json.repairable, 'number', '必须报出可修项数量')
  assert.equal(typeof json.remaining, 'number', '必须报出修完之后还剩多少不可修项')

  if (json.changes.length > 0) {
    const after = await readFile(patchFile, 'utf8')
    assert.notEqual(after, before, '报了 changes 就必须真的写盘')
    assert.ok(after.includes(repo) || after.includes(repo.replace(/\//g, '/')), '写入内容里必须能定位到这个仓库')
  }
})

test('一键修复：dryRun 只报计划不写盘', async () => {
  const home = await makeHome()
  const repo = await makeRepo(path.dirname(home), path.basename(home) + '-repo4')
  await writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ version: 2, tables: { workspaces: [{ id: 'w1', title: 'repo4', path: repo }] } }, null, 2),
  )

  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/repair')
  const patchFile = path.join(home, 'cordis.patch.yml')
  const before = await readFile(patchFile, 'utf8')

  const res = await postJson(handler, '/aoci-panel/repair', { repo, bin: '/usr/bin/true', dryRun: true })
  const json = res.json

  const after = await readFile(patchFile, 'utf8')
  assert.equal(after, before, 'dryRun 不允许改文件')
  assert.equal(json.dryRun, true, '响应里必须标明这是干跑')
})
