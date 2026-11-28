/**
 * Cross-platform binary discovery.
 *
 * These tests pin the behaviour a macOS or Linux operator depends on: the plugin
 * must find a plain `aoci` on PATH or in a directory, derive the DSH home from
 * `HOME`, and never hand a Windows path to the CLI. The Windows conventions must
 * keep working unchanged, so each case that changes behaviour is paired with the
 * Windows equivalent.
 *
 * Nothing here touches a real DSH install or a real `aoci`: every fixture lives
 * under the OS temp directory and every environment is injected.
 */

import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { DEFAULT_CONFIG, normalizeConfig } from '../../lib/bind/config.js'
import {
  findOnPath,
  isAociBinaryName,
  listBinDir,
  rcRankOf,
  resolveBinary,
  userHome,
} from '../../lib/bind/binary.js'

/** A throwaway directory holding executable candidates. */
async function binFixture(names) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-bin-'))
  for (const name of names) {
    const file = path.join(dir, name)
    await fs.writeFile(file, '#!/bin/sh\n', 'utf8')
    await fs.chmod(file, 0o755)
  }
  return dir
}

test('a plain POSIX name is a candidate, and index files beside it are not', () => {
  assert.equal(isAociBinaryName('aoci'), true, 'the bare POSIX name must be accepted')
  assert.equal(isAociBinaryName('aoci-rc19'), true, 'a POSIX release build must be accepted')
  assert.equal(isAociBinaryName('aoci_rc19'), true, 'an underscore separator must be accepted')
  assert.equal(isAociBinaryName('aoci-rc19.exe'), true, 'the Windows form must keep working')

  for (const rejected of ['aoci.txt', 'aoci.meta.txt', 'aoci.code.txt', 'aoci.json', 'aoci.zip', 'aoci.tar.gz', 'aoci.sha256', 'aoci-rc19.exe.bak', 'other-tool']) {
    assert.equal(isAociBinaryName(rejected), false, `${rejected} must not be treated as a binary`)
  }
})

test('rc ranking works without a .exe suffix', () => {
  assert.equal(rcRankOf('aoci-rc19'), 19)
  assert.equal(rcRankOf('aoci-rc19.exe'), 19)
  assert.equal(rcRankOf('aoci'), 0)
  assert.equal(rcRankOf('aoci-rc9'), 9)
})

test('a bin directory lists bare names newest-first and skips non-executables', {
  skip: process.platform === 'win32'
    ? '执行位断言依赖真实文件系统语义：Windows 上 chmod 不改变执行位、accessSync(X_OK) 恒成功，'
      + '即使把 platform 参数写成 darwin 也测不出差别'
    : false,
}, async () => {
  const dir = await binFixture(['aoci', 'aoci-rc9', 'aoci-rc19', 'aoci.txt'])
  await fs.writeFile(path.join(dir, 'aoci-rc21'), '#!/bin/sh\n', 'utf8')
  await fs.chmod(path.join(dir, 'aoci-rc21'), 0o644)

  const found = listBinDir(dir, 'darwin')
  assert.deepEqual(found.map((entry) => entry.name), ['aoci-rc19', 'aoci-rc9', 'aoci'], 'highest rc wins, non-executable skipped')
  assert.ok(found[0].path.startsWith(dir))
})

test('PATH lookup finds a bare POSIX binary and honours the execute bit', {
  skip: process.platform === 'win32'
    ? '执行位断言依赖真实文件系统语义：Windows 上 chmod 不改变执行位、accessSync(X_OK) 恒成功，'
      + '即使把 platform 参数写成 darwin 也测不出差别'
    : false,
}, async () => {
  const dir = await binFixture(['aoci'])
  assert.equal(findOnPath({ PATH: `${dir}:/usr/bin` }, 'darwin'), path.join(dir, 'aoci'))

  await fs.chmod(path.join(dir, 'aoci'), 0o644)
  assert.equal(findOnPath({ PATH: `${dir}:/usr/bin` }, 'darwin'), '', 'a non-executable file is not a binary')
})

test('HOME derives the DSH home when USERPROFILE is absent', {
  skip: process.platform === 'win32'
    ? 'POSIX 路径推导：Windows 的 path.join 是 win32 实现，HOME=/Users/... 会被重写成 \\Users\\...，无法在本平台模拟'
    : false,
}, () => {
  const home = '/Users/operator'
  const settings = normalizeConfig({}, { HOME: home, DSH_PROFILE: 'desktop', DSH_PLATFORM: 'darwin' })
  assert.ok(settings.home.startsWith(home), `home must derive from HOME, got ${settings.home}`)
  assert.equal(settings.home.includes('\\'), false, 'a POSIX home must not contain a backslash')
  assert.ok(settings.profileDir.startsWith(home), 'the profile directory must live under the same home')
})

test('userHome prefers the variable the platform actually sets', () => {
  assert.equal(userHome({ HOME: '/Users/op', USERPROFILE: 'C:\\Users\\op' }, 'darwin'), '/Users/op')
  assert.equal(userHome({ HOME: '/Users/op', USERPROFILE: 'C:\\Users\\op' }, 'win32'), 'C:\\Users\\op')
  assert.equal(userHome({}, 'darwin'), os.homedir(), 'falls back to the OS answer')
})

test('the platform default binary path is empty off Windows and unchanged on Windows', () => {
  assert.equal(DEFAULT_CONFIG.aociBinary, '', 'a non-empty default makes the panel fallback unreachable')

  const posix = normalizeConfig({}, { HOME: '/home/operator', DSH_PROFILE: 'desktop', DSH_PLATFORM: 'darwin' })
  assert.equal(posix.aociBinary, '', 'a Windows path must not be the default off Windows')
  assert.equal(posix.binDir, '', 'the Windows bin directory must not be the default off Windows')

  const windows = normalizeConfig({}, { USERPROFILE: 'C:\\Users\\operator', DSH_PLATFORM: 'win32', DSH_PROFILE: 'desktop' })
  assert.equal(windows.aociBinary, 'C:/aoci/bin/aoci-rc19.exe', 'the Windows default must survive')
  assert.equal(windows.binDir, 'C:\\aoci\\bin', 'the Windows bin directory must survive')
})

test('resolution order is explicit, then configured, then PATH, then binDir', async () => {
  const dir = await binFixture(['aoci'])
  const explicit = path.join(dir, 'explicit-aoci')
  const configured = path.join(dir, 'configured-aoci')
  const env = { PATH: dir }
  const platform = 'darwin'

  assert.deepEqual(resolveBinary({ explicit, configured, binDir: dir, env, platform }), { path: explicit, source: 'explicit' })
  assert.deepEqual(resolveBinary({ configured, binDir: dir, env, platform }), { path: configured, source: 'config' })
  assert.deepEqual(resolveBinary({ binDir: dir, env, platform }), { path: path.join(dir, 'aoci'), source: 'path' })
  assert.deepEqual(resolveBinary({ binDir: dir, env: { PATH: '/nonexistent' }, platform }), { path: path.join(dir, 'aoci'), source: 'binDir' })
  assert.deepEqual(resolveBinary({ binDir: '/nonexistent', env: { PATH: '/nonexistent' }, platform }), { path: '', source: 'none' })
})

test('a configured binary is reported as configured, so the panel bridge can fill an empty one', () => {
  const settings = normalizeConfig({ aociBinary: '/opt/homebrew/bin/aoci' }, { HOME: '/Users/operator', DSH_PROFILE: 'desktop' })
  assert.equal(settings.aociBinary, '/opt/homebrew/bin/aoci')
  assert.equal(settings.aociBinarySource, 'config')
})

test('a POSIX home with a bin directory resolves a binary end to end', async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-e2e-'))
  const binDir = await binFixture(['aoci-rc19'])
  const env = { HOME: home, DSH_PROFILE: 'desktop', PATH: '/nonexistent' }

  const settings = normalizeConfig({ binDir }, env)
  assert.equal(settings.aociBinary, path.join(binDir, 'aoci-rc19'), 'the bin directory candidate must be used')
  assert.equal(settings.aociBinarySource, 'binDir')
  assert.ok(settings.home.startsWith(home))
})

test('no resolved path contains a Windows-only artefact on POSIX', {
  skip: process.platform === 'win32'
    ? 'POSIX 专属断言：binDir 来自 os.tmpdir()，Windows 上它本身就是 C:\\... 形式，断言无意义'
    : false,
}, async () => {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-nowin-'))
  const binDir = await binFixture(['aoci'])
  const settings = normalizeConfig({ binDir }, { HOME: home, DSH_PROFILE: 'desktop', PATH: '/nonexistent', DSH_PLATFORM: 'darwin' })

  for (const value of [settings.aociBinary, settings.home, settings.profileDir, settings.registryFile]) {
    assert.equal(value.includes('C:/'), false, `${value} must not carry a Windows default`)
    assert.equal(value.includes('C:\\'), false, `${value} must not carry a Windows separator`)
  }
})
