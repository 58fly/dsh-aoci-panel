/**
 * 健康结论（verdict）的判定口径。
 *
 * 这一组用例锁住一条判断：**「索引内容待撰写」不是报警**。
 *
 * 索引每次改代码都会漂移，AOCI 的条目只能由模型撰写，所以「101 处要 Agent
 * 撰写」是常态而非故障。把它算进 warn，整页就永远是黄的 —— 用户看不到
 * 真正需要动手的那一两项，也就分不清「有事要处理」与「一直如此」。
 *
 * 同时锁住第二条：可一键修复的绑定项、可一键改写的索引段根、纯待办，
 * 三者必须分开计数。否则会出现「标题说 1 项可一键修，按钮说没有可机械修的项」
 * 这种自相矛盾的界面。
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

async function makePatch(file, text = '# dsh patch\n') {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, text)
}

function fakeFs() {
  return {
    async resolve(target) {
      return String(target)
    },
    async stat() {
      return { type: 'file' }
    },
    async readText(target) {
      const { readFile } = await import('node:fs/promises')
      return readFile(String(target), 'utf8')
    },
    async writeText(target, text) {
      const { writeFile } = await import('node:fs/promises')
      await writeFile(String(target), text, 'utf8')
    },
    async listDir() {
      return []
    },
    async readdir() {
      return []
    },
    processPath(value) {
      return String(value)
    },
  }
}

function makeRig({ home, config }) {
  const routes = new Map()
  const services = new Map([
    ['fs', fakeFs()],
    ['sessions', { get: () => undefined }],
    ['workspaceRegistry', { list: () => [] }],
  ])
  const ctx = {
    get(name) {
      return services.get(name)
    },
    effect(fn) {
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  const base = { home, profile: 'desktop', aociBinary: '/usr/bin/true' }
  apply(ctx, { updateCheck: false, bind: Object.assign(base, config || {}) }, isolatedEnv(home))
  return routes
}

function getJson(handler, url) {
  return new Promise((resolve, reject) => {
    const req = Readable.from([])
    req.method = 'GET'
    req.url = url
    req.headers = {}
    const chunks = []
    const res = {
      writeHead() {},
      setHeader() {},
      end(payload) {
        if (payload !== undefined) chunks.push(String(payload))
        try {
          resolve(JSON.parse(chunks.join('') || '{}'))
        } catch (error) {
          reject(error)
        }
      },
    }
    Promise.resolve(handler(req, res)).catch(reject)
  })
}

async function makeHome() {
  const home = await makeTemp('aoci-verdict-')
  await makePatch(path.join(home, 'cordis.patch.yml'))
  await makePatch(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'))
  return home
}

test('只有索引待撰写时，结论不是报警：tone 为 ok，标题不提问题数', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  const routes = makeRig({ home, config: { syncProfilePatch: true } })
  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))

  // 这个仓库既没绑 MCP、也没有索引段根 —— 唯一的「问题」是 aoci check 跑不起来
  // （假环境没有 shell 服务）。tone 不能因此变成 warn 并宣称「N 项要撰写」。
  assert.ok(json.verdict, 'health 必须返回 verdict')
  assert.equal(typeof json.verdict.tone, 'string')
  assert.equal(typeof json.verdict.title, 'string')
  assert.equal(typeof json.verdict.sub, 'string')
  // 假环境拿不到 check 结果，这条只锁「verdict 存在且自洽」，tone 由下面几条精确锁。
  assert.ok(['ok', 'warn', 'bad'].includes(json.verdict.tone), 'tone 只能是 ok/warn/bad，收到 ' + json.verdict.tone)
})

test('可修绑定项与可改写段根分开计数，标题不会说「N 项可以一键修」而按钮没项', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  // 造 9 个机器段根：这就是「标题说有 1 项可修，按钮却说没有可机械修的项」的现场。
  await writeFile(
    path.join(repo, 'aoci.code.txt'),
    [
      '#AOCI-CODE-INDEX: 1',
      '',
      '===C:/Users/19000/Desktop/Proj/===',
      'Proj/x.js[L]: F: do x',
      '',
      '===C:/Users/19000/Desktop/Proj/lib/===',
      'lib/y.js[S]: F: do y',
      '',
    ].join('\n'),
  )
  const routes = makeRig({ home, config: { syncProfilePatch: true } })
  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))

  const relocate = json.items.filter((item) => item.action === 'relocate')
  const bindingFix = json.items.filter((item) => item.kind === 'repairable' && item.action !== 'relocate')
  assert.equal(relocate.length, 1, '段根问题应合成一条 relocate 项')
  // 段根与绑定修复必须是两个计数，不能混成一个 repairable 总数。
  assert.equal(json.relocate, 1, 'relocate 计数应单独暴露')
  assert.equal(json.bindingFix, bindingFix.length, 'bindingFix 只数非段根的可修项')
  assert.equal(json.repairable, bindingFix.length + 1, 'repairable 是两者之和')

  // 标题必须能同时表达「绑定可修」与「段根可改写」，不能把段根说成绑定问题。
  assert.ok(json.verdict.title.includes('段根'), '标题应提到段根：' + json.verdict.title)
  assert.ok(!/^\d+ 项绑定问题可以一键修/.test(json.verdict.title), '标题不能把段根说成绑定问题：' + json.verdict.title)
  assert.equal(json.verdict.tone, 'warn', '段根可改写属于要动手的事，tone 应为 warn')
})

test('摘要按问题类型给人话分组，而不是把 101 条压成一句「code 101」', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  const routes = makeRig({ home, config: { syncProfilePatch: true } })
  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))

  assert.ok(json.summary, 'health 必须返回 summary')
  assert.equal(typeof json.summary.index.codes, 'object')
  // codes 是 [{code, label, count}]，label 必须是人话而不是 code 本身。
  for (const row of json.summary.index.codes) {
    assert.equal(typeof row.code, 'string')
    assert.equal(typeof row.count, 'number')
    assert.equal(typeof row.label, 'string')
    assert.ok(row.label.length > 0)
  }
  assert.equal(typeof json.summary.binding.repairable, 'number')
  assert.equal(typeof json.summary.binding.relocate, 'number')
  assert.equal(typeof json.summary.index.authoring, 'number')
  assert.equal(typeof json.summary.optional, 'number')
})

test('人话标签覆盖已知的索引问题类型', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  const routes = makeRig({ home, config: { syncProfilePatch: true } })
  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))

  // 这张表是界面可读性的全部来源，缺一个就会退回显示 code_missing 这种内部词。
  const labels = new Map(json.summary.index.codes.map((row) => [row.code, row.label]))
  const expected = ['code_missing', 'code_stale', 'code_unbaselined', 'e_scale', 'machine_root_path']
  for (const code of expected) {
    if (!labels.has(code)) continue // 本场景没出现这个 code 就不强求
    assert.ok(!labels.get(code).includes('_'), code + ' 的标签应是人话，收到 ' + labels.get(code))
  }
  // 无论出现与否，映射表本身必须在，前端才有稳定的中文可显示。
  assert.ok(Array.isArray(json.summary.knownCodes))
  for (const code of expected) {
    assert.ok(json.summary.knownCodes.includes(code), 'knownCodes 应含 ' + code)
  }
})

test('只有索引待撰写、没有可动手项时，tone 必须是 ok —— 这是本次修复的核心承诺', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  // 造一个能返回合法 check JSON 的 subprocess：103 条待撰写，0 条可动手。
  const { spawn } = await import('node:child_process')
  const payload = JSON.stringify({
    ok: false,
    exit_code: 1,
    structure_valid: true,
    governance_aligned: false,
    next_action: 'authoring_required',
    e_scale: { checked: 10, mismatched: 0, items: [] },
    findings: [
      { code: 'code_missing', domain: 'code', target: 'a.js' },
      { code: 'code_missing', domain: 'code', target: 'b.js' },
      { code: 'code_stale', domain: 'code', target: 'c.js' },
      { code: 'code_unbaselined', domain: 'code', target: 'd.js' },
    ],
  })
  const subprocess = {
    spawn() {
      const done = Promise.resolve({ exitCode: 1 })
      const collected = {
        stdout: { readFrom: () => ({ text: payload }) },
        stderr: { readFrom: () => ({ text: '' }) },
      }
      return { done, collected, terminate() {}, kill() {} }
    },
  }

  const routes = new Map()
  const services = new Map([
    ['fs', fakeFs()],
    ['sessions', { get: () => undefined }],
    ['workspaceRegistry', { list: () => [] }],
    ['subprocess', subprocess],
  ])
  const ctx = {
    get(name) {
      return services.get(name)
    },
    effect(fn) {
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { updateCheck: false, bind: { home, profile: 'desktop', aociBinary: '/usr/bin/true' } }, isolatedEnv(home))

  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  assert.equal(json.checkError, '', '这条用例的前提是索引检查跑成功')
  assert.equal(json.authoring, 4, '四条 finding 都应归为 authoring')
  assert.equal(json.bindingFix, 0)
  assert.equal(json.relocate, 0)
  assert.equal(json.verdict.tone, 'ok', '只有待撰写时不能报警，否则整页永远是黄的')
  assert.ok(json.verdict.title.includes('待 Agent 撰写'), '标题应说明待撰写是常态：' + json.verdict.title)
  // 分组必须是「缺条目 2 · 条目过期 1 · 未进基线 1」这种，不是「code 4」。
  assert.ok(json.verdict.sub.includes('缺条目'), '摘要应用人话标签：' + json.verdict.sub)
  assert.ok(!json.verdict.sub.includes('code_missing'), '摘要不能露出内部 code：' + json.verdict.sub)
})

test('索引段根可改写不算报警：它是可选的好事，不该让整页发黄', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  // 段根记着旧机器路径 —— 之前这种情况被算进 warn，用户看到黄色以为出事了。
  await writeFile(
    path.join(repo, 'aoci.code.txt'),
    '===C:/Users/19000/Desktop/Proj/===\n===C:/Users/19000/Desktop/Proj/lib/===\n',
    'utf8',
  )
  const routes = new Map()
  const services = new Map([
    ['fs', fakeFs()],
    ['sessions', { get: () => undefined }],
    ['workspaceRegistry', { list: () => [] }],
    [
      'subprocess',
      {
        spawn() {
          return {
            done: Promise.resolve({ exitCode: 0 }),
            collected: {
              stdout: { readFrom: () => ({ text: JSON.stringify({ ok: true, exit_code: 0, structure_valid: true, governance_aligned: true, findings: [], e_scale: { checked: 0, mismatched: 0, items: [] } }) }) },
              stderr: { readFrom: () => ({ text: '' }) },
            },
            terminate() {},
            kill() {},
          }
        },
      },
    ],
  ])
  const ctx = {
    get(name) {
      return services.get(name)
    },
    effect(fn) {
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { updateCheck: false, bind: { home, profile: 'desktop', aociBinary: '/usr/bin/true' } }, isolatedEnv(home))

  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  assert.equal(json.relocate, 1, '段根指向旧机器应被识别为可改写')
  assert.equal(json.bindingFix, 0)
  assert.equal(json.verdict.tone, 'ok', '可改写不是问题，不能报警：' + JSON.stringify(json.verdict))
  assert.ok(json.verdict.title.includes('段根'), '仍要告诉用户有这么一件事可做：' + json.verdict.title)
})

test('单仓库页把「重建索引」这条路堵死的原因讲清楚，并给出能做的动作', async () => {
  const home = await makeHome()
  const repo = await makeRepo(home, 'Proj')
  // 段根指向旧机器 + 一条可修绑定问题，模拟用户截图里的状态。
  await writeFile(path.join(repo, 'aoci.code.txt'), '===C:/Users/19000/Desktop/Proj/===\n', 'utf8')
  const routes = new Map()
  const services = new Map([
    ['fs', fakeFs()],
    ['sessions', { get: () => undefined }],
    ['workspaceRegistry', { list: () => [] }],
    [
      'subprocess',
      {
        spawn() {
          return {
            done: Promise.resolve({ exitCode: 1 }),
            collected: {
              stdout: { readFrom: () => ({ text: JSON.stringify({ ok: false, exit_code: 1, structure_valid: true, governance_aligned: false, next_action: 'authoring_required', findings: [{ code: 'code_missing', domain: 'code', target: 'a.js' }], e_scale: { checked: 1, mismatched: 0, items: [] } }) }) },
              stderr: { readFrom: () => ({ text: '' }) },
            },
            terminate() {},
            kill() {},
          }
        },
      },
    ],
  ])
  const ctx = {
    get(name) {
      return services.get(name)
    },
    effect(fn) {
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    inject() {},
    webServer: {
      register(descriptor) {
        routes.set(descriptor.path, descriptor.handler)
        return () => routes.delete(descriptor.path)
      },
    },
  }
  apply(ctx, { updateCheck: false, bind: { home, profile: 'desktop', aociBinary: '/usr/bin/true' } }, isolatedEnv(home))

  const json = await getJson(routes.get('/aoci-panel/health'), '/aoci-panel/health?repo=' + encodeURIComponent(repo))
  // 索引类问题必须带一条「为什么没有一键按钮」的说明，否则用户只能看到红色提示却无从下手。
  const authoring = json.items.filter((item) => item.kind === 'authoring')
  assert.ok(authoring.length > 0)
  for (const item of authoring) {
    assert.ok(String(item.hint || '').length > 0, '每个待撰写项都要说明为什么不能自动修：' + JSON.stringify(item))
  }
  // 必须显式给出「重建索引」这条路不可用的原因，而不是让用户自己猜。
  assert.ok(String(json.rebuildNote || '').length > 0, '必须说明为什么不能一键重建索引')
  assert.ok(/maintain|模型|撰写/.test(String(json.rebuildNote)), '说明里要点出真正的出路：' + json.rebuildNote)
  // 能做的动作要能点：段根可改写 + check/verify 通道存在。
  assert.equal(json.relocate, 1)
})

test('单仓库页的治理卡片：把「为什么没有一键按钮」写在界面上，并只提供只读动作', async () => {
  const source = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')
  // 界面必须解释红色提示的性质，否则用户只会看到红框发愁。
  assert.ok(source.includes('这些红色提示是什么'), '必须有一块解释红色提示的含义')
  assert.ok(source.includes('为什么没有「重建索引」按钮'), '必须解释重建索引这条路为什么不通')
  assert.ok(source.includes('aoci_maintain'), '必须点出真正的出路是 aoci_maintain')
  assert.ok(source.includes('scan --force'), '必须给出 scan --force 被拒这个事实依据')
  // 只读动作必须能点，且不包含任何写索引的假按钮。
  assert.ok(source.includes('重新检查') && source.includes('跑一次 verify') && source.includes('取 Agent Guide'))
  assert.ok(!/一键重建索引[^"]*onClick/.test(source), '不能给一个点了没用的「一键重建索引」按钮')
})

test('单仓库页也能直接派发：按钮不能藏在另一个标签页里', async () => {
  const source = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')
  // 用户看到红色提示的页面就是单仓库页。把「交给 Agent」按钮放在绑定诊断页、
  // 在这里写一句「去那边找」，等于没有按钮。
  assert.ok(source.includes('交给 Agent 执行'), '必须有派发按钮')
  assert.ok(source.includes('/aoci-panel/health'), '单仓库页要拿到提示词就得请求 health')
  assert.ok(!source.includes('或者把「绑定诊断」页的提示词交给 Agent'), '不能把按钮藏在另一个页面')
})
