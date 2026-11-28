/**
 * 索引段根改写（aoci index relocate）的面板接入。
 *
 * 这一组用例锁住两件事：
 *   1. 面板能自己看出「索引段根记的是建索引那台机器的路径」——这是跨平台
 *      迁移后唯一无法靠改补丁修好的问题（补丁改的是 MCP 行的 --repo，
 *      索引里写的是文件在旧机器上的位置）。
 *   2. 检测与执行分得清：检测是只读的，执行走独立端点并如实转达 CLI 的
 *      结果，CLI 不可用时报错，不假装成功。
 */

import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'

import { apply } from '../../lib/index.js'
import { makeTemp } from './helpers.mjs'

const MACHINE_ROOTS = [
  '===C:/Users/19289/Desktop/dsh-aoci-panel/===',
  '===D:/work/store/===',
  '===/Users/someone/code/app/===',
  '===/Volumes/data/proj/===',
]

const NEUTRAL_ROOTS = [
  '===/dsh-aoci-panel/===',
  '===/app/docs/===',
]

/** 写一个带 Code 卷段根的仓库。 */
async function makeIndexedRepo(parent, name, roots) {
  const dir = path.join(parent, name)
  await mkdir(dir, { recursive: true })
  await writeFile(
    path.join(dir, 'aoci.txt'),
    ['#AOCI-ROOT-MANIFEST: 1', '#Format-Version: cognition-volumes/v1', '#Locale: zh-CN', `#Project: ${name}`, ''].join('\n'),
  )
  const lines = ['#Format-Version: cognition-volumes/v1', '']
  for (const root of roots) lines.push(root, 'lib/index.js[code]: F: test entry', '')
  await writeFile(path.join(dir, 'aoci.code.txt'), lines.join('\n'))
  return dir
}

function fakeFs() {
  return {
    async resolve(value) {
      return value
    },
    async stat(target) {
      const { stat } = await import('node:fs/promises')
      try {
        const info = await stat(target)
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

async function makeHome() {
  const home = await makeTemp('aoci-relocate-')
  await mkdir(path.join(home, 'profiles', 'desktop'), { recursive: true })
  await writeFile(path.join(home, 'cordis.patch.yml'), '# dsh patch\n')
  await writeFile(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), '# dsh patch\n')
  await mkdir(path.join(home, 'storages'), { recursive: true })
  await writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ version: 2, tables: { workspaces: [] } }, null, 2),
  )
  return home
}

test('段根记的是旧机器路径时，健康端点报出一条可执行的 relocate 项', async () => {
  const home = await makeHome()
  const repo = await makeIndexedRepo(path.dirname(home), path.basename(home) + '-moved', MACHINE_ROOTS)
  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/health')
  assert.ok(handler, '健康端点应该注册在 /aoci-panel/health')

  const res = await getJson(handler, '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  const relocate = res.json.items.filter((item) => item.action === 'relocate')

  assert.equal(relocate.length, 1, '四个机器段根应该合成一条 relocate 项，而不是四条')
  assert.equal(relocate[0].kind, 'repairable', 'relocate 是可机械执行的，不能归为 authoring')
  assert.equal(relocate[0].code, 'machine_root_path')
  assert.ok(
    String(relocate[0].hint).includes('relocate') || String(relocate[0].hint).includes('段根'),
    'hint 应该说清这是段根改写：' + JSON.stringify(relocate[0]),
  )
  // 计数必须跟着明细走。
  assert.ok(res.json.repairable >= 1, 'relocate 应该进可修计数')
})

test('段根已经是中性根时，健康端点不报 relocate', async () => {
  const home = await makeHome()
  const repo = await makeIndexedRepo(path.dirname(home), path.basename(home) + '-neutral', NEUTRAL_ROOTS)
  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/health')

  const res = await getJson(handler, '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  const relocate = res.json.items.filter((item) => item.action === 'relocate')
  assert.equal(relocate.length, 0, '中性根不该再报 relocate，否则用户会被反复要求做同一件事')
})

test('relocate 端点：缺仓库时明确报错，不静默成功', async () => {
  const home = await makeHome()
  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/relocate')
  assert.ok(handler, 'relocate 端点应该注册在 /aoci-panel/relocate')

  const res = await postJson(handler, '/aoci-panel/relocate', { bin: '/usr/bin/true' })
  assert.ok(res.json.error, '缺 repo 必须返回 error，不能返回 ok:true')
  assert.equal(res.json.ok, undefined, '缺参数时不该出现 ok 字段')
})

test('relocate 端点：dry-run 不写盘，CLI 不可用时如实报错', async () => {
  const home = await makeHome()
  const repo = await makeIndexedRepo(path.dirname(home), path.basename(home) + '-dry', MACHINE_ROOTS)
  const before = await readFile(path.join(repo, 'aoci.code.txt'), 'utf8')

  const routes = mountPanel({ home, config: { bind: { aociBinary: '/usr/bin/true' } } })
  const handler = routes.get('/aoci-panel/relocate')

  const res = await postJson(handler, '/aoci-panel/relocate', { repo, bin: '/nonexistent/aoci', dryRun: true })
  // /usr/bin/true 不是 aoci：CLI 跑不出 JSON，端点必须承认失败。
  assert.equal(res.json.ok, false, 'CLI 不可用时不能报成功')
  assert.ok(res.json.error || (res.json.errors && res.json.errors.length > 0), '必须给出可读的失败原因')

  const after = await readFile(path.join(repo, 'aoci.code.txt'), 'utf8')
  assert.equal(after, before, 'dry-run 且 CLI 失败时，索引文件必须一个字节都不变')
})
