/**
 * 票 09：工作区发现的扫描深度。
 *
 * 用户的工作区常散在 `~/code/<组>/<项目>` 这种两层结构里。上游 PR 的临时做法是
 * 在外层再套一遍扫描，并在 PR 备注里自认那是绕过。本票把深度做成发现入口的正常参数：
 * 默认 1（与改动前完全一致），可以要 2、3，且有上限保护。
 *
 * 全部在临时目录里跑：不读真实 DSH home。
 */

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { discoverWorkspaces, deriveScanRoots } from '../../lib/bind/discovery.js'

/** 造一个临时 home（含空注册表）。 */
async function makeHome() {
  const home = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-depth-'))
  await fs.mkdir(path.join(home, 'storages'), { recursive: true })
  await fs.writeFile(path.join(home, 'storages', 'workspace.json'), '{"tables":{"workspaces":{}}}', 'utf8')
  return home
}

/** 造一个目录；带 index 时写入最小的 aoci.txt 头。 */
async function makeDir(dir, { index = false, project } = {}) {
  await fs.mkdir(dir, { recursive: true })
  if (index) {
    await fs.writeFile(path.join(dir, 'aoci.txt'), `#AOCI-ROOT-MANIFEST: 1\n#Project: ${project ?? path.basename(dir)}\n`, 'utf8')
  }
  return dir
}

test('深度为 1 时只扫直接子目录，结果与改动前一致', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  const near = await makeDir(path.join(root, 'near'), { index: true })
  await makeDir(path.join(root, 'group', 'far'), { index: true })

  const result = await discoverWorkspaces({ home, scanRoots: [root] })
  const paths = result.workspaces.map((workspace) => workspace.path)
  assert.deepEqual(paths, [near], '默认深度只应看到直接子目录')
})

test('深度为 2 时能发现扫描根的孙目录', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  const near = await makeDir(path.join(root, 'near'), { index: true })
  const far = await makeDir(path.join(root, 'group', 'far'), { index: true })

  const result = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 2 })
  const paths = result.workspaces.map((workspace) => workspace.path).sort()
  assert.deepEqual(paths, [near, far].sort(), '深度 2 应同时看到直接子目录与孙目录')
})

test('向下遍历跳过点开头目录与依赖目录', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  await makeDir(path.join(root, '.hidden', 'deep'), { index: true })
  await makeDir(path.join(root, 'node_modules', 'pkg'), { index: true })
  const real = await makeDir(path.join(root, 'group', 'real'), { index: true })

  const result = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 3 })
  const paths = result.workspaces.map((workspace) => workspace.path)
  assert.deepEqual(paths, [real], '点目录与 node_modules 里的东西都不该被收')
})

test('只有带索引的目录被收录，中间层目录不被误收', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  await makeDir(path.join(root, 'group'))
  const real = await makeDir(path.join(root, 'group', 'real'), { index: true })

  const result = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 2 })
  const paths = result.workspaces.map((workspace) => workspace.path)
  assert.deepEqual(paths, [real], '没有 aoci.txt 的中间层不该出现')
})

test('扫描根为空时按已注册工作区的父目录推导，行为不变', async () => {
  const home = await makeHome()
  const repo = await makeDir(path.join(home, 'code', 'solo'), { index: true })
  await fs.writeFile(
    path.join(home, 'storages', 'workspace.json'),
    JSON.stringify({ tables: { workspaces: { w1: { path: repo, title: 'solo' } } } }),
    'utf8',
  )

  const first = await discoverWorkspaces({ home })
  assert.equal(first.workspaces.length, 1)
  assert.equal(first.workspaces[0].path, repo)

  const roots = deriveScanRoots(first.workspaces)
  assert.deepEqual(roots, [path.dirname(repo)], '扫描根应推导为注册工作区的父目录')

  const second = await discoverWorkspaces({ home, scanRoots: roots, scanDepth: 2 })
  assert.equal(second.workspaces.length, 1, '推导出的根再扫一遍不该多出条目')
})

test('同一路径不因多层扫描出现两次', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  const repo = await makeDir(path.join(root, 'group', 'real'), { index: true })

  const result = await discoverWorkspaces({ home, scanRoots: [root, path.join(root, 'group')], scanDepth: 2 })
  const paths = result.workspaces.map((workspace) => workspace.path)
  assert.equal(paths.filter((item) => item === repo).length, 1, '同一路径只应出现一次')
})

test('深度有上限：给出过大或非法值不会无限向下，也不会抛错', async () => {
  const home = await makeHome()
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'aoci-root-'))
  const deep = await makeDir(path.join(root, 'a', 'b', 'c', 'd', 'e'), { index: true })

  const huge = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 999 })
  const paths = huge.workspaces.map((workspace) => workspace.path)
  assert.ok(paths.length <= 1, '超出上限的深度不应把整棵树翻出来')

  const zero = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 0 })
  assert.deepEqual(zero.workspaces.map((workspace) => workspace.path), [], '深度 0 等于不扫')

  const bad = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 'abc' })
  assert.deepEqual(bad.workspaces.map((workspace) => workspace.path), [], '非法深度退回默认行为')

  const upper = await discoverWorkspaces({ home, scanRoots: [root], scanDepth: 4 })
  assert.ok(
    !upper.workspaces.some((workspace) => workspace.path === deep),
    '第 5 层不该被扫到（上限 4）',
  )
})
