#!/usr/bin/env node
/**
 * 只读验收：一条命令给出三项真实答案。
 *
 *   1. 补丁解析 —— 目标补丁文件还有没有致命诊断（有就该拒写）；
 *   2. 二进制   —— 本机能不能解析出 aoci 可执行文件，来源是哪一级；
 *   3. 绑定     —— 已知工作区里还有多少未绑定/孤儿。
 *
 * 这个脚本是 macOS 支持从「声称」变成「可验证」的那一步：没有它，每张票的
 * 「已修复」都只能靠人肉点面板确认。
 *
 * **只读**：不创建、不修改、不备份、不删除任何文件。写回类验收不在这里做。
 *
 * 用法：
 *   node scripts/acceptance.mjs
 *   node scripts/acceptance.mjs --dsh-home ~/.dsh --bin /usr/local/bin/aoci
 *   node scripts/acceptance.mjs --patch ~/.dsh/profiles/desktop/cordis.patch.yml
 *
 * 退出码：0 = 三项全过；1 = 任一项失败。
 */

import { existsSync, readFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { normalizeConfig } from '../lib/bind/config.js'
import { resolveBinary, userHome } from '../lib/bind/binary.js'
import { buildSnapshot } from '../lib/bind/state.js'
import { parsePatch } from '../lib/bind/yamlpatch.js'

const args = process.argv.slice(2)

/** 取一个 `--name value` 参数；没给返回 undefined（与「给了空串」区分开）。 */
function argOf(name) {
  const index = args.indexOf(name)
  if (index < 0) return undefined
  return args[index + 1] ?? ''
}

const checks = []
function record(name, ok, detail, next) {
  checks.push({ name, ok, detail, next })
}

/** 按平台推导默认补丁文件：优先 profile 层，回退 home 层。 */
function defaultPatchFile(dshHome, profile) {
  const profilePatch = path.join(dshHome, 'profiles', profile, 'cordis.patch.yml')
  if (existsSync(profilePatch)) return profilePatch
  return path.join(dshHome, 'cordis.patch.yml')
}

async function main() {
  const env = process.env
  const platform = env.DSH_PLATFORM || process.platform
  const homeArg = argOf('--dsh-home')
  const profile = env.DSH_PROFILE || 'desktop'
  const dshHome =
    homeArg !== undefined && homeArg !== ''
      ? path.resolve(homeArg)
      : path.join(userHome(env, platform), '.dsh')
  const patchArg = argOf('--patch')
  const patchFile = patchArg !== undefined && patchArg !== '' ? path.resolve(patchArg) : defaultPatchFile(dshHome, profile)

  // ── 检查一：补丁解析 ────────────────────────────────────────────────
  if (!existsSync(patchFile)) {
    record('补丁解析', false, `${patchFile} 不存在`, '确认 DSH home 与 profile 名，或用 --patch 指定补丁文件')
  } else {
    const parsed = parsePatch(readFileSync(patchFile, 'utf8'))
    const fatal = parsed.errors.length
    const notes = parsed.warnings.length
    const ok = fatal === 0
    record(
      '补丁解析',
      ok,
      `${patchFile} · ${parsed.rows.length} 条 · 致命 ${fatal} · 提示 ${notes}` +
        (ok ? '' : ` · 首个致命：${parsed.errors[0]}`),
      ok ? '' : '把致命项修掉再重跑；插件遇到致命项会拒绝写回，不会替你改文件',
    )
  }

  // ── 检查二：二进制 ──────────────────────────────────────────────────
  const explicitBin = argOf('--bin')
  // 显式给了 home 就把它钉死：真实环境里 DSH_HOME / DSH_PROFILE_DIR 常被设成
  // 用户自己的目录，不剥掉的话「验收这个 home」会偷偷读到另一个 home。
  const isolated = homeArg !== undefined && homeArg !== ''
  const configEnv = isolated ? { ...env, DSH_HOME: dshHome, DSH_PROFILE_DIR: path.join(dshHome, 'profiles', profile) } : env
  const config = normalizeConfig(
    {
      home: dshHome,
      ...(isolated ? { profileDir: path.join(dshHome, 'profiles', profile) } : {}),
      ...(explicitBin !== undefined && explicitBin !== '' ? { aociBinary: explicitBin } : {}),
    },
    configEnv,
  )
  const resolved = resolveBinary({
    explicit: explicitBin !== undefined && explicitBin !== '' ? explicitBin : '',
    configured: config.aociBinary,
    binDir: config.binDir,
    env: configEnv,
    platform,
  })
  const binOk = resolved.path !== ''
  record(
    '二进制',
    binOk,
    binOk ? `${resolved.path} · 来源 ${resolved.source}` : `未找到（来源 ${resolved.source}）`,
    binOk ? '' : '把 aoci 放进 PATH，或用 --bin 指定路径，或在配置里写 bind.aociBinary',
  )

  // ── 检查三：绑定 ────────────────────────────────────────────────────
  try {
    const snapshot = await buildSnapshot(config)
    const problems = snapshot.diagnosis.problems
    const orphans = snapshot.diagnosis.orphans.length
    const workspaces = snapshot.diagnosis.workspaces.length
    // 只有 error 级才算失败。no_index 是「这个仓库没建索引，本来就不在范围内」，
    // 把它算成问题会让一台机器上几十个无关仓库压掉真正要修的那一条。
    const errors = problems.filter((problem) => problem.severity === 'error')
    const warnings = problems.length - errors.length
    const ok = errors.length === 0
    const targets = errors.slice(0, 3).map((problem) => `${problem.state} ${problem.target}`).join('；')
    record(
      '绑定',
      ok,
      `${workspaces} 个工作区 · 需处理 ${errors.length} · 提示 ${warnings} · 孤儿 ${orphans}`
        + (errors.length > 0 ? ` · ${targets}` : ''),
      ok ? '' : '用 aoci_bind_status 看具体项，再用 aoci_bind_repair 修；或点面板的「修复绑定」',
    )
  } catch (error) {
    record('绑定', false, `读取绑定状态失败：${error && error.message ? error.message : error}`, '检查 DSH home 是否可读')
  }

  // ── 简报 ────────────────────────────────────────────────────────────
  const failed = checks.filter((check) => !check.ok).length
  console.log('')
  console.log('AOCI 面板只读验收')
  console.log(`DSH home：${dshHome}`)
  console.log(`平台：${platform} · Node ${process.version}`)
  console.log('')
  for (const check of checks) {
    console.log(`${check.ok ? '[通过]' : '[失败]'} ${check.name} — ${check.detail}`)
    if (!check.ok && check.next) console.log(`         下一步：${check.next}`)
  }
  console.log('')
  console.log(failed === 0 ? '结论：三项全部通过。' : `结论：${failed} 项失败。`)
  return failed === 0 ? 0 : 1
}

process.exit(await main())
