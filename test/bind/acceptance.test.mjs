/**
 * 票 10：只读验收脚本。
 *
 * 这组用例守两件事：
 *
 *   1. 三项检查各自的判定是对的（该失败时失败、该通过时通过）；
 *   2. 脚本真的只读 —— 跑完之后目标目录里没有任何新增或改动。
 *
 * 用例用子进程跑脚本本身，断言退出码与输出，而不是直接调内部函数：
 * 退出码就是脚本对外的合同，绕过它测不到真东西。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const SCRIPT = path.join(ROOT, 'scripts', 'acceptance.mjs')

/** 跑一次验收脚本，返回 { code, stdout, stderr }。 */
function run(args = [], env = {}) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...env },
    timeout: 60000,
  })
  return { code: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' }
}

/** 造一个伪造 DSH home：两层补丁 + 空注册表。 */
async function fakeHome({ homePatch, profilePatch } = {}) {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-accept-'))
  await fs.mkdir(path.join(home, 'storages'), { recursive: true })
  await fs.writeFile(path.join(home, 'storages', 'workspace.json'), '{"tables":{"workspaces":{}}}', 'utf8')
  await fs.mkdir(path.join(home, 'profiles', 'desktop'), { recursive: true })
  await fs.writeFile(path.join(home, 'cordis.patch.yml'), homePatch ?? '# home patch\n', 'utf8')
  await fs.writeFile(path.join(home, 'profiles', 'desktop', 'cordis.patch.yml'), profilePatch ?? '# profile patch\n', 'utf8')
  return home
}

/** 目录里所有文件的内容指纹，用来证明脚本没动过任何东西。 */
async function snapshotDir(dir) {
  const out = new Map()
  async function walk(current) {
    for (const entry of await fs.readdir(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        await walk(full)
        continue
      }
      if (!entry.isFile()) continue
      const bytes = await fs.readFile(full)
      out.set(path.relative(dir, full), createHash('sha256').update(bytes).digest('hex'))
    }
  }
  await walk(dir)
  return out
}

test('全部通过时退出码为零，且输出三项检查结论', async () => {
  const home = await fakeHome()
  const { code, stdout } = run(['--dsh-home', home, '--bin', process.execPath])
  assert.equal(code, 0, '应通过：' + stdout)
  assert.match(stdout, /补丁解析/, '应报告第一项检查')
  assert.match(stdout, /二进制/, '应报告第二项检查')
  assert.match(stdout, /绑定/, '应报告第三项检查')
  assert.match(stdout, /通过/, '应给出总体结论')
})

test('补丁文件有致命错误时退出码非零，并指出行号', async () => {
  const home = await fakeHome()
  const broken = path.join(home, 'broken.patch.yml')
  await fs.writeFile(broken, "- insert:\n    - id: broken\n      name: 'unclosed\n", 'utf8')
  const { code, stdout } = run(['--dsh-home', home, '--patch', broken, '--bin', process.execPath])
  assert.notEqual(code, 0, '致命诊断应让脚本失败：' + stdout)
  assert.match(stdout, /致命|失败/, '应说明失败')
  assert.match(stdout, /行|line/i, '应指出位置')
})

test('二进制找不到时退出码非零，并给出下一步', {
  skip: process.platform === 'win32'
    ? 'Windows 上 resolveBinary 会回落到历史默认路径，找不到二进制这个前提不成立'
    : false,
}, async () => {
  const home = await fakeHome()
  const { code, stdout } = run(['--dsh-home', home, '--bin', ''], { PATH: '/nonexistent-path-for-test' })
  assert.notEqual(code, 0, '找不到二进制应失败：' + stdout)
  assert.match(stdout, /PATH|路径|安装/, '应给出可操作的下一步')
})

test('绑定状态有问题时退出码非零', async () => {
  const home = await fakeHome()
  const repo = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-accept-repo-'))
  await fs.writeFile(path.join(repo, 'aoci.txt'), '#AOCI-ROOT-MANIFEST: 1\n#Project: demo\n', 'utf8')
  await fs.writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ tables: { workspaces: { w1: { path: repo, title: 'demo' } } } }),
    'utf8',
  )
  const { code, stdout } = run(['--dsh-home', home, '--bin', process.execPath])
  assert.notEqual(code, 0, '未绑定的工作区应让脚本失败：' + stdout)
  assert.match(stdout, /需处理 [1-9]/, '应指出要处理的数量')
  assert.match(stdout, /unbound /, '应点名是哪个仓库没绑定')
})

test('脚本对文件系统只读：跑完之后目标目录逐字节不变', async () => {
  const home = await fakeHome()
  const before = await snapshotDir(home)
  run(['--dsh-home', home, '--bin', process.execPath])
  const after = await snapshotDir(home)
  assert.deepEqual([...after.keys()].sort(), [...before.keys()].sort(), '不应新增或删除文件')
  for (const [file, digest] of before) {
    assert.equal(after.get(file), digest, `${file} 不应被改动`)
  }
})

test('缺省参数时按平台推导，不因缺少参数而崩', async () => {
  const { code, stdout, stderr } = run([])
  assert.ok(code === 0 || code === 1, '应正常退出，实际 code=' + code + ' stderr=' + stderr)
  assert.ok(stdout.length > 0, '应打印简报')
  assert.equal(stderr, '', '不应把异常当崩溃抛出来')
})
