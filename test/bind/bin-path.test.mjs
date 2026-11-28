/**
 * 票 06：二进制路径贯通服务端与前端。
 *
 * 这组用例只断言「路径从哪来」这一件事：
 *   1. 解析入口只认一个优先级链（显式 → 配置 → PATH → bin 目录），
 *      六个功能点复用同一份结果，不再各写各的取法；
 *   2. 状态接口把解析结果原样带回前端（`bin` 字段），
 *      前端才有东西可填；
 *   3. 校验动作不再零兜底；
 *   4. 任何返回文案里都不出现硬编码的 Windows 路径。
 *
 * 全部在伪造环境里跑：不读真实 DSH home，不跑真实 aoci。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { normalizeConfig } from '../../lib/bind/config.js'
import { resolveBinary } from '../../lib/bind/binary.js'

/** 造一个可执行的假 aoci，返回它的绝对路径。 */
function fakeAoci(dir, name = 'aoci') {
  mkdirSync(dir, { recursive: true })
  const file = path.join(dir, name)
  writeFileSync(file, '#!/bin/sh\nexit 0\n', 'utf8')
  chmodSync(file, 0o755)
  return file
}

/** 伪造一套隔离环境，五个变量全钉死，绝不泄漏真实 DSH 目录。 */
function envFor(home, extra = {}) {
  return {
    HOME: home,
    USERPROFILE: home,
    DSH_HOME: home,
    DSH_PROFILE: 'desktop',
    DSH_PROFILE_DIR: path.join(home, 'profiles', 'desktop'),
    PATH: '',
    ...extra,
  }
}

test('解析入口按固定优先级：显式 → 配置 → PATH → bin 目录', () => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-bin-path-'))
  try {
    const onPath = fakeAoci(path.join(home, 'on-path'))
    const inBinDir = fakeAoci(path.join(home, 'bin-dir'), 'aoci-rc19')
    const configured = fakeAoci(path.join(home, 'cfg'), 'aoci-cfg')
    const explicit = fakeAoci(path.join(home, 'explicit'), 'aoci-explicit')
    const env = envFor(home, { PATH: path.dirname(onPath) })

    assert.equal(
      resolveBinary({ explicit, configured, binDir: path.dirname(inBinDir), env, platform: 'darwin' }).path,
      explicit,
      '显式传入优先于一切',
    )
    assert.equal(
      resolveBinary({ configured, binDir: path.dirname(inBinDir), env, platform: 'darwin' }).path,
      configured,
      '配置显式路径优先于 PATH',
    )
    assert.equal(
      resolveBinary({ binDir: path.dirname(inBinDir), env, platform: 'darwin' }).path,
      onPath,
      'PATH 查找优先于 bin 目录扫描',
    )
    assert.equal(
      resolveBinary({ binDir: path.dirname(inBinDir), env: envFor(home), platform: 'darwin' }).path,
      inBinDir,
      'PATH 空时退回 bin 目录候选',
    )
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('配置归一化把解析结果与来源一起带出来', {
  skip: process.platform === 'win32'
    ? 'POSIX 专属断言：Windows 上 resolveBinary 最后会落到历史默认路径 C:/aoci/bin/aoci-rc19.exe，'
      + '且 chmod 不生效，这些前提在本平台不成立'
    : false,
}, () => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-bin-cfg-'))
  try {
    const onPath = fakeAoci(path.join(home, 'on-path'))
    const settings = normalizeConfig({}, envFor(home, { PATH: path.dirname(onPath) }))
    assert.equal(settings.aociBinary, onPath, '配置里应带上从 PATH 解析到的路径')
    assert.equal(settings.aociBinarySource, 'path', '应标明来源是 PATH')
    assert.ok(settings.aociBinary.length > 0, '路径不能是空串')
    assert.ok(!/[A-Za-z]:[\\/]/.test(settings.aociBinary), '不能是 Windows 风格路径：' + settings.aociBinary)
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('完全没有候选时路径为空且来源标 none，不编造默认值', {
  skip: process.platform === 'win32'
    ? 'POSIX 专属断言：Windows 上 resolveBinary 最后会落到历史默认路径 C:/aoci/bin/aoci-rc19.exe，'
      + '且 chmod 不生效，这些前提在本平台不成立'
    : false,
}, () => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-bin-none-'))
  try {
    const settings = normalizeConfig({}, envFor(home))
    assert.equal(settings.aociBinary, '', '找不到就该是空串')
    assert.equal(settings.aociBinarySource, 'none', '来源应标 none')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('Windows 平台仍保留历史默认值，不因跨平台改造回归', () => {
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-bin-win-'))
  try {
    const settings = normalizeConfig({}, {
      USERPROFILE: home,
      DSH_HOME: home,
      DSH_PROFILE: 'desktop',
      DSH_PROFILE_DIR: path.join(home, 'profiles', 'desktop'),
      PATH: '',
      DSH_PLATFORM: 'win32',
    })
    assert.equal(settings.aociBinary, 'C:/aoci/bin/aoci-rc19.exe')
    assert.equal(settings.aociBinarySource, 'platform-default')
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
})

test('六处取路径统一：宿主半不再各写各的取法', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(new URL('../../lib/index.js', import.meta.url), 'utf8')
  // 旧写法：只看请求参数 + 候选列表第一项，从不读配置显式路径。
  const legacy = /const bin = (?:str\()?(?:query|body)\.get\('bin'\)[^\n]*bins\[0\]\.path/g
  assert.equal(legacy.test(source), false, '仍存在「只看请求参数与候选列表」的旧取法')
  // 校验动作不得零兜底（`const bin = query.get('bin') || ''`）。
  assert.equal(
    /const bin = query\.get\('bin'\) \|\| ''/.test(source),
    false,
    '校验动作仍是零兜底',
  )
})

test('状态端点真的把解析到的路径带回前端（伪造环境端到端）', {
  skip: process.platform === 'win32'
    ? 'POSIX 专属断言：Windows 上 resolveBinary 最后会落到历史默认路径 C:/aoci/bin/aoci-rc19.exe，'
      + '且 chmod 不生效，这些前提在本平台不成立'
    : false,
}, async () => {
  const { apply } = await import('../../lib/index.js')
  const { Readable } = await import('node:stream')
  const home = mkdtempSync(path.join(os.tmpdir(), 'aoci-bin-state-'))
  const savedPath = process.env.PATH
  const savedHome = process.env.DSH_HOME
  try {
    const bin = fakeAoci(path.join(home, 'on-path'))
    process.env.PATH = path.dirname(bin)
    process.env.DSH_HOME = home

    const routes = new Map()
    const fsService = {
      async resolve(target) {
        return { path: typeof target === 'string' ? target : String(target && target.path) }
      },
      async stat(target) {
        const p = typeof target === 'string' ? target : String(target && target.path)
        try {
          const info = (await import('node:fs')).statSync(p)
          return { type: info.isDirectory() ? 'dir' : 'file', size: info.size, mtimeMs: info.mtimeMs }
        } catch {
          return undefined
        }
      },
      async readText(target) {
        const p = typeof target === 'string' ? target : String(target && target.path)
        return (await import('node:fs')).readFileSync(p, 'utf8')
      },
      listDir: async () => [],
      async readdir() {
        return []
      },
      processPath(target) {
        return typeof target === 'string' ? target : String(target && target.path)
      },
    }
    const services = { fs: fsService, sessions: { get: () => undefined }, workspaceRegistry: { list: () => [] } }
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
    apply(ctx, { updateCheck: false })

    const handler = routes.get('/aoci-panel/state')
    assert.ok(handler, 'state 路由应已注册')
    const res = await new Promise((resolve, reject) => {
      const req = Readable.from([])
      req.method = 'GET'
      req.url = '/aoci-panel/state'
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
    const json = JSON.parse(res.text)
    assert.equal(typeof json.bin, 'string', 'state 应返回 bin 字段')
    assert.equal(json.bin, bin, 'bin 应是 PATH 上那个假 aoci')
    assert.ok(!/[A-Za-z]:[\\/]/.test(json.bin), '不能是 Windows 风格路径')
  } finally {
    process.env.PATH = savedPath
    if (savedHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = savedHome
    rmSync(home, { recursive: true, force: true })
  }
})

test('前端 applyState 会读服务端给的 bin，并在缺失时退回候选第一项', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(new URL('../../lib/client.js', import.meta.url), 'utf8')
  assert.match(source, /if \(res\.bin\) return String\(res\.bin\)/, 'applyState 应读 res.bin')
  assert.match(source, /const first = \(res\.bins \|\| \[\]\)\[0\]/, 'applyState 应退回候选第一项')
})
