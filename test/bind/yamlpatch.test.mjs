import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyEdits, parsePatch, renderMcpRow } from '../../lib/bind/yamlpatch.js';

const VALID = [
  '# comment',
  '- insert:',
  '    - id: aoci-geren',
  "      name: '@deepseek-ai/dsh-mcp-client'",
  '      config:',
  "        serverName: 'aoci'",
  '        transport: stdio',
  "        command: 'C:/aoci/bin/aoci-rc19.exe'",
  '        args:',
  "          - '--repo'",
  "          - 'C:/Users/me/Desktop/Geren'",
  "          - 'mcp'",
  '- id: agent-default-model',
  '  config:',
  '    model: auto',
  '',
].join('\n');

/**
 * 一份覆盖真实补丁文件全部语法形态的夹具：嵌套 insert 块、只有 id 加 disabled 的
 * 纯禁用行、同一个 id 出现两次、跨行单引号、反斜杠续行的双引号、自定义标签、
 * 块标量、流式映射、锚点与合并键。
 */
const KITCHEN_SINK = [
  '# 顶层注释：包含 don\'t 这种撇号，不能被当成不平衡引号',
  '- id: plain-row',
  "  name: '@deepseek-ai/dsh-mcp-client'",
  '  config:',
  "    serverName: 'plain'",
  '    transport: stdio',
  "    command: '/Users/me/.local/bin/aoci'",
  '    args:',
  "      - '--repo'",
  "      - '/Volumes/data/demo'",
  "      - 'mcp'",
  '- id: disabled-only',
  '  disabled: true',
  '- insert:',
  '    - id: nested-row',
  "      name: '@deepseek-ai/dsh-mcp-client'",
  '      config:',
  "        serverName: 'nested'",
  '        transport: stdio',
  "        command: '/opt/homebrew/bin/aoci'",
  '        args:',
  "          - '--repo'",
  "          - '/Users/me/project'",
  "          - 'mcp'",
  '- id: repeated',
  "  name: '@deepseek-ai/dsh-pet'",
  '- id: repeated',
  '  disabled: true',
  '- id: multiline-single',
  "  textZh: 'Nov 4–15: 多语言摘要。 Subscribers enjoy higher",
  "    quotas.'",
  '- id: multiline-backslash',
  '  config:',
  '    PATH: "/Users/me/.local/bin:/opt/homebrew/opt/openjdk@25/\\',
  '      bin:/usr/bin"',
  '- id: custom-tag',
  '  config:',
  '    trustedHosts: !!js ctx.webStartup.trustedHosts',
  '- id: block-scalar',
  '  note: |',
  '    第一行',
  '    第二行',
  '- id: flow-row',
  '  config: { serverName: flow, transport: stdio }',
  '- id: anchored',
  '  config: &base',
  '    transport: stdio',
  '- id: merged',
  '  config:',
  '    <<: *base',
  '',
].join('\n');

test('parses rows and their MCP fields', () => {
  const parsed = parsePatch(VALID);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.rows.length, 2);
  const aoci = parsed.rows.find((row) => row.id === 'aoci-geren');
  assert.equal(aoci.serverName, 'aoci');
  assert.equal(aoci.repo, 'C:/Users/me/Desktop/Geren');
  assert.equal(aoci.command, 'C:/aoci/bin/aoci-rc19.exe');
});

test('rejects tab indentation', () => {
  const parsed = parsePatch('- insert:\n\t- id: bad\n');
  assert.equal(parsed.ok, false);
  assert.match(parsed.errors.join(' '), /line 2/i);
});

test('rejects an unbalanced quote', () => {
  const parsed = parsePatch("- insert:\n    - id: 'broken\n");
  assert.equal(parsed.ok, false);
  assert.match(parsed.errors.join(' '), /line \d+/);
});

test('duplicate row ids are a warning, not a fatal error', () => {
  const text = ['- insert:', '    - id: same', "      name: 'x'", '    - id: same', "      name: 'y'", ''].join('\n');
  const parsed = parsePatch(text);
  assert.equal(parsed.ok, true, 'DSH 允许同一个 id 多次出现，按顺序覆盖');
  assert.equal(parsed.rows.length, 2);
  assert.match(parsed.warnings.join(' '), /same/);
});

test('append keeps every unrelated line and adds one insert block', () => {
  const next = applyEdits(VALID, [
    {
      op: 'append',
      lines: renderMcpRow({ id: 'aoci-store', serverName: 'aoci-store', command: 'C:/aoci/bin/aoci-rc19.exe', repo: 'C:/Repo/StoreProject' }, 4),
    },
  ]);
  assert.match(next, /# comment/);
  assert.match(next, /model: auto/);
  assert.match(next, /# --- dsh-aoci-bind: generated MCP bindings ---/);
  assert.match(next, /- id: aoci-store/);
  assert.match(next, /serverName: 'aoci-store'/);
  assert.match(next, /- 'C:\/Repo\/StoreProject'/);
  assert.equal(parsePatch(next).ok, true);
});

test('replace preserves the row indentation and drops the old block', () => {
  const next = applyEdits(VALID, [
    {
      op: 'replace',
      id: 'aoci-geren',
      lines: renderMcpRow({ id: 'aoci-geren', serverName: 'aoci-geren', command: 'C:/aoci/bin/aoci-rc19.exe', repo: 'C:/elsewhere/Geren' }, 4),
    },
  ]);
  const parsed = parsePatch(next);
  assert.equal(parsed.ok, true);
  const row = parsed.rows.find((item) => item.id === 'aoci-geren');
  assert.equal(row.serverName, 'aoci-geren');
  assert.equal(row.repo, 'C:/elsewhere/Geren');
  assert.equal((next.match(/aoci-rc19/g) ?? []).length, 1, 'old command must be gone');
});

test('remove drops exactly one row', () => {
  const next = applyEdits(VALID, [{ op: 'remove', id: 'aoci-geren' }]);
  const parsed = parsePatch(next);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.rows.length, 1);
  assert.equal(parsed.rows[0].id, 'agent-default-model');
});

test('refuses to edit an invalid file', () => {
  assert.throws(() => applyEdits('- insert:\n\t- id: bad\n', [{ op: 'append', lines: [] }]), /invalid patch file/);
});

// --- 票 04：真实文件上的误判 ---

test('nested insert block rows are ordinary rows, never "neither name nor config"', () => {
  const parsed = parsePatch(KITCHEN_SINK);
  const nested = parsed.rows.find((row) => row.id === 'nested-row');
  assert.equal(nested.serverName, 'nested');
  assert.equal(nested.repo, '/Users/me/project');
  assert.equal(nested.command, '/opt/homebrew/bin/aoci');
  assert.doesNotMatch(parsed.errors.join(' '), /neither name nor config/);
});

test('a row with only id and disabled is an ordinary row', () => {
  const parsed = parsePatch(KITCHEN_SINK);
  const disabled = parsed.rows.find((row) => row.id === 'disabled-only');
  assert.equal(disabled.name, undefined);
  assert.equal(disabled.disabled, true);
  assert.doesNotMatch(parsed.errors.join(' '), /neither name nor config/);
});

test('multi-line quoted scalars and backslash continuations parse', () => {
  const parsed = parsePatch(KITCHEN_SINK);
  const single = parsed.rows.find((row) => row.id === 'multiline-single');
  assert.match(single.textZh, /Subscribers enjoy higher quotas\./);
  assert.doesNotMatch(parsed.errors.join(' '), /unbalanced quote/);
});

test('an unresolvable custom tag is a warning that keeps the raw text', () => {
  const parsed = parsePatch(KITCHEN_SINK);
  const tagged = parsed.rows.find((row) => row.id === 'custom-tag');
  assert.equal(parsed.ok, true, '自定义标签是 DSH 的合法用法，不能判整份文件非法');
  assert.match(parsed.warnings.join(' '), /line \d+/);
  assert.equal(tagged.trustedHosts, 'ctx.webStartup.trustedHosts');
});

test('a structurally broken file is still refused, with a line number and reason', () => {
  const parsed = parsePatch('- id: ok\n  name: x\n\t- id: broken\n');
  assert.equal(parsed.ok, false);
  assert.match(parsed.errors.join(' '), /line \d+/);
});

test('the whole kitchen-sink fixture yields zero fatal diagnostics', () => {
  const parsed = parsePatch(KITCHEN_SINK);
  assert.deepEqual(parsed.errors, [], `夹具里全是合法语法，不该报致命：${parsed.errors.join('; ')}`);
  assert.equal(parsed.ok, true);
  assert.ok(parsed.rows.length >= 11, `应识别出全部条目，实际 ${parsed.rows.length}`);
});

test('write-back stays line-level: every original byte survives, no round-trip', () => {
  const next = applyEdits(KITCHEN_SINK, [
    {
      op: 'append',
      lines: renderMcpRow({ id: 'aoci-new', serverName: 'aoci-new', command: '/opt/homebrew/bin/aoci', repo: '/Volumes/data/demo' }, 4),
    },
  ]);
  const originalLines = KITCHEN_SINK.split('\n');
  const nextLines = next.split('\n');
  for (const line of originalLines) {
    if (line === '') continue;
    assert.ok(nextLines.includes(line), `原始行必须逐字保留：${JSON.stringify(line)}`);
  }
  assert.match(next, /trustedHosts: !!js ctx\.webStartup\.trustedHosts/, '自定义标签必须原样保留');
  assert.match(next, /Nov 4–15/, '跨行标量必须原样保留');
  assert.match(next, /- id: aoci-new/);
  assert.equal(parsePatch(next).ok, true);
});

test('a real-world patch file has zero fatal diagnostics', (t) => {
  const file = path.join(os.homedir(), '.dsh', 'profiles', 'desktop', 'cordis.patch.yml');
  if (!fs.existsSync(file)) {
    t.skip(`本机没有 ${file}，跳过真实文件回归`);
    return;
  }
  const text = fs.readFileSync(file, 'utf8');
  const lineCount = text.split('\n').length;
  const parsed = parsePatch(text);
  assert.deepEqual(parsed.errors, [], `真实文件（${lineCount} 行）不该报致命：${parsed.errors.join('; ')}`);
  assert.ok(parsed.rows.length > 40, `真实文件应识别出全部条目，实际 ${parsed.rows.length}`);
});
