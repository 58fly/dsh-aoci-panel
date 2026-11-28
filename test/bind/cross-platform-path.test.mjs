import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizePath, sameRepository } from '../../lib/bind/discovery.js'
import { planRepair } from '../../lib/bind/binding.js'

test('归一化不依赖运行平台：Windows 路径在任何平台上得到同一个键', () => {
  const win = 'C:\\Users\\19289\\Desktop\\proj'
  const winSlash = 'C:/Users/19289/Desktop/proj'
  assert.equal(normalizePath(win), normalizePath(winSlash))
  assert.equal(normalizePath(win), 'c:/users/19289/desktop/proj')
  assert.ok(!normalizePath(win).startsWith('/volumes'), 'Windows 路径不能被拼到本地工作目录后面')
})

test('归一化不依赖运行平台：POSIX 路径保持绝对形态', () => {
  assert.equal(normalizePath('/Volumes/data/proj'), '/volumes/data/proj')
  assert.equal(normalizePath('/Volumes/data/proj/'), '/volumes/data/proj')
})

test('归一化对相对路径不做 cwd 拼接（不做隐式平台绑定）', () => {
  assert.equal(normalizePath('proj'), 'proj')
  assert.equal(normalizePath('./proj'), 'proj')
})

test('UNC 路径归一化到统一形态', () => {
  assert.equal(normalizePath('\\\\server\\share\\proj'), '//server/share/proj')
})

test('仓库身份：同一仓库换机器换盘符仍判为同一仓库', () => {
  const mac = { path: '/Volumes/data/dsh-aoci-panel', project: 'dsh-aoci-panel', remote: 'https://github.com/58fly/dsh-aoci-panel.git' }
  const win = { path: 'C:\\Users\\19289\\Desktop\\dsh-aoci-panel', project: 'dsh-aoci-panel', remote: 'https://github.com/58fly/dsh-aoci-panel.git' }
  assert.equal(sameRepository(mac, win), true)
})

test('仓库身份：#Project 不同则判为不同仓库（即使目录名相同）', () => {
  const a = { path: '/a/utils', project: 'alpha', remote: '' }
  const b = { path: '/b/utils', project: 'beta', remote: '' }
  assert.equal(sameRepository(a, b), false)
})

test('仓库身份：没有 #Project 时退回目录尾段 + remote 双重确认', () => {
  const a = { path: '/Volumes/data/proj', project: '', remote: 'https://github.com/x/proj.git' }
  const b = { path: 'D:\\work\\proj', project: '', remote: 'https://github.com/x/proj.git' }
  assert.equal(sameRepository(a, b), true)
})

test('仓库身份：只有目录尾段相同、remote 不同则不算同一仓库', () => {
  const a = { path: '/a/proj', project: '', remote: 'https://github.com/x/proj.git' }
  const b = { path: '/b/proj', project: '', remote: 'https://github.com/y/proj.git' }
  assert.equal(sameRepository(a, b), false)
})

test('仓库身份：两侧都无 project 无 remote 时，只认归一化路径相等', () => {
  const a = { path: '/Volumes/data/proj', project: '', remote: '' }
  const b = { path: 'D:\\work\\proj', project: '', remote: '' }
  assert.equal(sameRepository(a, b), false, '没有任何身份锚时不能凭目录名猜')
  assert.equal(sameRepository(a, { path: '/Volumes/data/proj', project: '', remote: '' }), true)
})

// ── 诊断层：跨平台换路径要被单独识别，而不是笼统报 wrong_repo ──
import { diagnose } from '../../lib/bind/binding.js'

function row(overrides) {
  return { id: 'aoci-proj', serverName: 'aoci-proj', command: '/usr/local/bin/aoci', repo: '', role: 'home', file: '/h/cordis.patch.yml', indent: 4, ...overrides }
}
function workspace(overrides) {
  return { path: '/Volumes/data/proj', title: 'proj', project: 'proj', hasIndex: true, source: 'registry', ...overrides }
}
const cfg = { serverNamePrefix: 'aoci', patchFiles: [{ role: 'home', file: '/h/cordis.patch.yml' }] }

test('诊断：--repo 记的是另一台机器的路径、目录名相同 → path_moved', () => {
  const result = diagnose({
    workspaces: [workspace()],
    rows: [row({ repo: 'C:\\Users\\19289\\Desktop\\proj' })],
    config: cfg,
  })
  assert.equal(result.workspaces[0].state, 'path_moved')
  assert.match(result.workspaces[0].detail, /C:/)
  assert.match(result.workspaces[0].detail, /\/Volumes\/data\/proj/)
})

test('诊断：目录名不同、身份锚也不同 → 仍然是 unbound，不猜', () => {
  const result = diagnose({
    workspaces: [workspace({ path: '/Volumes/data/other', project: 'other', title: 'other' })],
    rows: [row({ repo: 'C:\\Users\\19289\\Desktop\\proj' })],
    config: cfg,
  })
  assert.equal(result.workspaces[0].state, 'unbound')
})

test('诊断：路径完全一致时照旧 bound，不受新状态影响', () => {
  const result = diagnose({
    workspaces: [workspace()],
    rows: [row({ repo: '/Volumes/data/proj' })],
    config: cfg,
  })
  assert.equal(result.workspaces[0].state, 'bound')
})

test('修复：path_moved 会被写成本机路径（同一行的 replace，不新增行）', () => {
  const workspaces = [workspace()]
  const rows = [row({ repo: 'C:\\Users\\19289\\Desktop\\proj' })]
  const diagnosis = diagnose({ workspaces, rows, config: cfg })
  const plan = planRepair({ diagnosis, rows, config: cfg })
  assert.equal(plan.errors.length, 0)
  assert.equal(plan.changes.length, 1)
  assert.equal(plan.changes[0].action, 'replace')
  assert.equal(plan.changes[0].repo, '/Volumes/data/proj')
})
