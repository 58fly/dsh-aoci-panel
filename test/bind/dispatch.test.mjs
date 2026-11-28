/**
 * 「一键交给 Agent」的派发通道。
 *
 * 索引条目只能由模型撰写，脚本生成不了 —— 但插件可以把任务派给当前会话的
 * Agent。这一组用例锁住：派发真的把消息投进了会话、消息结构合法、
 * 会话不在线时不假装成功。
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'

import { apply } from '../../lib/index.js'
import { makeTemp, isolatedEnv } from './helpers.mjs'

async function makeRepo(parent, name) {
  const dir = path.join(parent, name)
  await mkdir(dir, { recursive: true })
  await writeFile(
    path.join(dir, 'aoci.txt'),
    ['#AOCI-ROOT-MANIFEST: 1', '#Format-Version: cognition-volumes/v1', '#Locale: zh-CN', `#Project: ${name}`, ''].join('\n'),
  )
  return dir
}

function fakeFs() {
  return {
    async resolve(target) { return String(target) },
    async stat() { return { type: 'file' } },
    async readText(target) {
      const { readFile } = await import('node:fs/promises')
      return readFile(String(target), 'utf8')
    },
    async writeText(target, text) {
      const { writeFile } = await import('node:fs/promises')
      await writeFile(String(target), text, 'utf8')
    },
    async listDir() { return [] },
    async readdir() { return [] },
    processPath(value) { return String(value) },
  }
}

function makeAgent(id) {
  return { id, status: 'idle', session: { id }, sent: [], followup(message) { this.sent.push(message) } }
}

function makeRig({ home, agents }) {
  const routes = new Map()
  const agentMap = agents || new Map()
  const flushed = []
  const services = new Map([
    ['fs', fakeFs()],
    ['sessions', { get: () => undefined, flush: async (session) => { flushed.push(session); return true } }],
    ['workspaceRegistry', { list: () => [] }],
    ['agents', { get: (id) => agentMap.get(id) }],
  ])
  const ctx = {
    get(name) { return services.get(name) },
    effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {} },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { updateCheck: false, bind: { home, profile: 'desktop', aociBinary: '/usr/bin/true' } }, isolatedEnv(home))
  return { routes, flushed }
}

function postJson(handler, url, body) {
  return new Promise((resolve, reject) => {
    const req = Readable.from([Buffer.from(JSON.stringify(body || {}))])
    req.method = 'POST'
    req.url = url
    req.headers = { 'content-type': 'application/json' }
    const chunks = []
    const res = {
      writeHead() {},
      setHeader() {},
      end(payload) {
        if (payload !== undefined) chunks.push(String(payload))
        try { resolve(JSON.parse(chunks.join('') || '{}')) } catch (error) { reject(error) }
      },
    }
    Promise.resolve(handler(req, res)).catch(reject)
  })
}

test('会话在线时派发真的把消息投进该会话，消息结构合法', async () => {
  const home = await makeTemp('aoci-dispatch-')
  const repo = await makeRepo(home, 'Proj')
  const agent = makeAgent('sess-abc')
  const { routes, flushed } = makeRig({ home, agents: new Map([['sess-abc', agent]]) })

  const json = await postJson(routes.get('/aoci-panel/dispatch'), '/aoci-panel/dispatch', {
    repo,
    sessionId: 'sess-abc',
    prompt: '请调用无参数 aoci_maintain 领取当前批次',
  })

  assert.equal(json.ok, true, '应该派发成功：' + JSON.stringify(json))
  assert.equal(json.sessionId, 'sess-abc')
  assert.equal(agent.sent.length, 1, '会话应收到正好一条消息')
  const message = agent.sent[0]
  assert.equal(message.role, 'user', '派发的消息必须是 user 角色')
  assert.equal(typeof message.id, 'string')
  assert.ok(message.id.length > 0, '消息必须有 id')
  assert.equal(typeof message.source, 'object')
  assert.equal(typeof message.source.kind, 'string')
  assert.ok(message.source.kind.length > 0, 'source.kind 不能为空')
  assert.equal(message.content[0].type, 'text')
  assert.equal(message.content[0].text, '请调用无参数 aoci_maintain 领取当前批次')
  assert.equal(flushed.length, 1, '派发后必须 flush 会话，否则重启会丢消息')
})

test('没有会话编号时明确失败，不假装派发成功', async () => {
  const home = await makeTemp('aoci-dispatch-')
  const repo = await makeRepo(home, 'Proj')
  const { routes } = makeRig({ home })

  const json = await postJson(routes.get('/aoci-panel/dispatch'), '/aoci-panel/dispatch', {
    repo,
    prompt: '请调用无参数 aoci_maintain',
  })

  assert.equal(json.ok, false, '缺会话编号必须失败')
  assert.ok(String(json.error).includes('会话'), '错误里要说清是会话的问题：' + json.error)
  assert.ok(String(json.detail).length > 0, '要给出下一步怎么做')
})

test('会话不在线时明确失败，并说明原因', async () => {
  const home = await makeTemp('aoci-dispatch-')
  const repo = await makeRepo(home, 'Proj')
  const { routes } = makeRig({ home, agents: new Map() })

  const json = await postJson(routes.get('/aoci-panel/dispatch'), '/aoci-panel/dispatch', {
    repo,
    sessionId: 'sess-gone',
    prompt: '请调用无参数 aoci_maintain',
  })

  assert.equal(json.ok, false)
  assert.ok(String(json.detail || json.error).length > 0)
})

test('提示词为空时不派发，避免往会话里塞空消息', async () => {
  const home = await makeTemp('aoci-dispatch-')
  const agent = makeAgent('sess-abc')
  const { routes } = makeRig({ home, agents: new Map([['sess-abc', agent]]) })

  const json = await postJson(routes.get('/aoci-panel/dispatch'), '/aoci-panel/dispatch', {
    repo: '/tmp/x',
    sessionId: 'sess-abc',
    prompt: '   ',
  })

  assert.equal(json.ok, false)
  assert.equal(agent.sent.length, 0, '空提示词不能派发')
})

test('前端有「交给 Agent 执行」的按钮，且会带上当前会话编号', async () => {
  const source = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes('/aoci-panel/dispatch'), '前端要调用派发端点')
  assert.ok(source.includes('交给 Agent'), '按钮文案要说明它是交给 Agent：' + source.slice(0, 0))
  assert.ok(source.includes('sessionId'), '派发必须带上会话编号')
})
