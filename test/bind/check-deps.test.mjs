/**
 * 自检门的依赖断言（票 12）。
 *
 * 三条断言各自都要能红：
 *  1. 代码里 import 的每个外部包都在 dependencies 里声明；
 *  2. 声明的版本是精确版本，不带 ^ ~ > < = * 等范围前缀；
 *  3. 声明的依赖真的装上了；没装时给出「运行 npm install」这种可操作的失败原因，
 *     而不是等到运行时报 ERR_MODULE_NOT_FOUND。
 *
 * 用 `--root` 指向伪造仓库来验证失败路径，不动真实仓库。
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { makeTemp } from './helpers.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const CHECK = path.join(ROOT, 'scripts', 'check.mjs')

/** 造一个最小可跑的自检目标仓库。 */
async function fakeRoot({ dependencies = {}, source }) {
  const dir = await makeTemp('check-deps-')
  mkdirSync(path.join(dir, 'lib'), { recursive: true })
  const manifest = {
    name: 'fake-plugin',
    version: '1.0.0',
    type: 'module',
    main: 'lib/index.js',
    engines: { dsh: '>=0.2.0-rc.1' },
    files: ['lib'],
  }
  if (Object.keys(dependencies).length > 0) manifest.dependencies = dependencies
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify(manifest, null, 2))
  writeFileSync(path.join(dir, 'lib', 'index.js'), source)
  return dir
}

function runCheck(root) {
  const out = spawnSync(process.execPath, [CHECK, '--root', root], { encoding: 'utf8' })
  return { status: out.status, stdout: out.stdout || '', stderr: out.stderr || '' }
}

/** 取某条断言的输出行（[pass] / [fail] / [warn] 开头的那一行）。 */
function lineOf(stdout, name) {
  return stdout.split('\n').find((line) => line.includes(name) && /^\[(pass|fail|warn)\]/.test(line)) || ''
}

test('依赖断言：真实仓库上三条都通过', () => {
  const { stdout } = runCheck(ROOT)
  for (const name of ['依赖声明完整', '依赖版本精确', '依赖已安装']) {
    const line = lineOf(stdout, name)
    assert.ok(line.startsWith('[pass]'), `${name} 应当是 pass，实际：${line}`)
  }
})

test('依赖断言：代码 import 了未声明的外部包 → 失败并点名', async () => {
  const dir = await fakeRoot({
    source: "import { parse } from 'yaml'\nexport const ok = typeof parse\n",
  })
  const { status, stdout } = runCheck(dir)
  const line = lineOf(stdout, '依赖声明完整')
  assert.equal(status, 1, `应当退出码 1，实际 ${status}\n${stdout}`)
  assert.ok(line.startsWith('[fail]'), `应当是 fail，实际：${line}`)
  assert.match(line, /yaml/, '失败信息里应当点名未声明的包')
})

test('依赖断言：声明了但版本带范围前缀 → 失败并点名', async () => {
  const dir = await fakeRoot({
    dependencies: { yaml: '^2.9.1' },
    source: "import { parse } from 'yaml'\nexport const ok = typeof parse\n",
  })
  const { status, stdout } = runCheck(dir)
  const line = lineOf(stdout, '依赖版本精确')
  assert.equal(status, 1, `应当退出码 1，实际 ${status}\n${stdout}`)
  assert.ok(line.startsWith('[fail]'), `应当是 fail，实际：${line}`)
  assert.match(line, /\^2\.9\.1/, '失败信息里应当带上那个版本串')
})

test('依赖断言：声明了但没装 → 失败并提示 npm install', async () => {
  const dir = await fakeRoot({
    dependencies: { yaml: '2.9.1' },
    source: "import { parse } from 'yaml'\nexport const ok = typeof parse\n",
  })
  const { status, stdout } = runCheck(dir)
  const line = lineOf(stdout, '依赖已安装')
  assert.equal(status, 1, `应当退出码 1，实际 ${status}\n${stdout}`)
  assert.ok(line.startsWith('[fail]'), `应当是 fail，实际：${line}`)
  assert.match(line, /npm install/, '失败信息里应当给出可操作的下一步')
})

test('依赖断言：node: 内置模块与相对 import 不算外部依赖', async () => {
  const dir = await fakeRoot({
    source: "import path from 'node:path'\nimport { helper } from './helper.js'\nexport const ok = typeof path + typeof helper\n",
  })
  writeFileSync(path.join(dir, 'lib', 'helper.js'), 'export const helper = 1\n')
  const { stdout } = runCheck(dir)
  const line = lineOf(stdout, '依赖声明完整')
  assert.ok(line.startsWith('[pass]'), `应当是 pass，实际：${line}`)
})
