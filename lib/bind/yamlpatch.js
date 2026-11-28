/**
 * A line model for `cordis.patch.yml` files, parsed by a real YAML implementation.
 *
 * The plugin never re-emits a whole patch file: it only splices the rows it owns,
 * so every unrelated hand-written row, comment and blank line survives
 * byte-for-byte. That is why parsing and writing are split: `yaml` decides what
 * the file *means* (so no legal syntax is ever judged illegal), while edits are
 * still applied by line range (so nothing is silently reformatted).
 *
 * Reading is delegated because a hand-rolled line scanner cannot follow
 * multi-line quoted scalars, backslash continuations, nested `- insert:` blocks,
 * `!!js`-style custom tags, anchors or merge keys — all of which appear in real
 * operator files. Writing stays line-level for the opposite reason: a YAML
 * serializer would reorder keys, drop comments and rewrap scalars.
 *
 * Fatal vs. advisory: only `doc.errors` (structurally broken YAML) blocks a
 * write. Duplicate row ids and unresolvable tags are advisories — DSH itself
 * accepts both, so refusing to write over them would strand the user.
 *
 * @module dsh-aoci-bind/yamlpatch
 */

import { isMap, isScalar, isSeq, parseDocument } from 'yaml';

/** Leading spaces of one line. */
function indentOf(line) {
  return line.length - line.trimStart().length;
}

/** Offsets where each line starts, for offset → line-number conversion. */
function lineStartsOf(text) {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '\n') starts.push(index + 1);
  }
  return starts;
}

/** 0-based line index containing `offset`. */
function lineIndexOf(starts, offset) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid] <= offset) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** First line of a YAML diagnostic message, without its source excerpt. */
function firstLine(message) {
  return String(message ?? '').split('\n')[0].trim();
}

/** `line N: message` when the library reported a position. */
function withLine(node, message) {
  const line = node?.linePos?.[0]?.line;
  const text = firstLine(message);
  return line === undefined ? text : `line ${line}: ${text}`;
}

/** Scalar node value, or `undefined` for null/collection nodes. */
function scalarOf(node) {
  if (!isScalar(node)) return undefined;
  return node.value === null ? undefined : node.value;
}

/** Strip one layer of matching quotes and any trailing comment. */
export function unquoteScalar(text) {
  let value = String(text).trim();
  const hash = value.indexOf(' #');
  if (hash > 0 && !value.startsWith("'") && !value.startsWith('"')) value = value.slice(0, hash).trim();
  if (value.length >= 2) {
    const first = value[0];
    const last = value[value.length - 1];
    if ((first === "'" && last === "'") || (first === '"' && last === '"')) {
      value = value.slice(1, -1);
      if (first === "'") value = value.replaceAll("''", "'");
    }
  }
  return value;
}

/** Quote a scalar for emission inside a single-quoted YAML scalar. */
export function quoteScalar(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

/**
 * Pull the MCP-relevant fields out of one row node.
 *
 * Top-level scalars are surfaced as-is (`name`, `disabled`, …); scalars nested
 * under `config` are surfaced too, because that is where `serverName`, `command`,
 * `transport` and any plugin-specific override live. `args` is scanned for the
 * `--repo` flag.
 *
 * @param {object} node - a `yaml` Map node.
 * @returns {object} the extracted fields.
 */
export function extractRowFields(node) {
  const fields = {};
  if (!isMap(node)) return fields;

  for (const pair of node.items) {
    const key = scalarOf(pair.key);
    if (key === undefined) continue;
    if (key === 'config') {
      fields.config = true;
      continue;
    }
    const value = scalarOf(pair.value);
    if (value !== undefined) fields[key] = value;
  }

  const config = node.get('config', true);
  if (!isMap(config)) return fields;

  for (const pair of config.items) {
    const key = scalarOf(pair.key);
    const value = scalarOf(pair.value);
    if (key === undefined || value === undefined) continue;
    fields[key] = value;
  }

  const args = config.get('args', true);
  if (isSeq(args)) {
    const values = args.items.map(scalarOf);
    const at = values.indexOf('--repo');
    if (at >= 0 && values[at + 1] !== undefined) fields.repo = values[at + 1];
  }
  return fields;
}

/**
 * Parse a patch file into rows plus graded diagnostics.
 *
 * `errors` are fatal: the file is not valid YAML and must not be written.
 * `warnings` are advisory: DSH accepts these files, so a write is still allowed.
 *
 * Rows are collected from the top-level sequence and from inside `- insert:`
 * blocks alike, because both forms declare plugin rows. Each row carries the
 * line range it occupies so edits can be applied by splicing.
 *
 * @param {string} text - file content.
 * @returns {{ok: boolean, errors: string[], warnings: string[], lines: string[], rows: object[]}}
 */
export function parsePatch(text) {
  const raw = String(text ?? '');
  const doc = parseDocument(raw);
  const lines = raw.split(/\r?\n/);
  const starts = lineStartsOf(raw);

  const errors = doc.errors.map((error) => withLine(error, error.message));
  const warnings = doc.warnings.map((warning) => withLine(warning, warning.message));

  const rows = [];
  const seen = new Set();

  const collect = (items) => {
    for (const item of items) {
      if (!isMap(item)) continue;
      const insert = item.get('insert', true);
      const idNode = item.get('id', true);

      if (idNode === undefined) {
        if (isSeq(insert)) collect(insert.items);
        continue;
      }

      const start = lineIndexOf(starts, item.range[0]);
      const end = lineIndexOf(starts, item.range[2] - 1) + 1;
      const row = {
        id: String(idNode.value),
        indent: indentOf(lines[start] ?? ''),
        start,
        end,
        lines: lines.slice(start, end),
        ...extractRowFields(item),
      };
      rows.push(row);

      if (seen.has(row.id)) {
        warnings.push(`duplicate row id "${row.id}"：DSH 允许同一 id 多次出现，后者覆盖前者`);
      }
      seen.add(row.id);

      if (isSeq(insert)) collect(insert.items);
    }
  };

  if (isSeq(doc.contents)) collect(doc.contents.items);

  return { ok: errors.length === 0, errors, warnings, lines, rows };
}

/**
 * Render one MCP server row at the given indentation.
 *
 * @param {{id: string, serverName: string, command: string, repo: string, name?: string}} row - row data.
 * @param {number} [indent] - spaces before the `- id:` dash.
 * @returns {string[]} lines without a trailing newline.
 */
export function renderMcpRow(row, indent = 4) {
  const pad = ' '.repeat(indent);
  const deep = ' '.repeat(indent + 2);
  const deeper = ' '.repeat(indent + 4);
  return [
    `${pad}- id: ${row.id}`,
    `${deep}name: '@deepseek-ai/dsh-mcp-client'`,
    `${deep}config:`,
    `${deeper}serverName: ${quoteScalar(row.serverName)}`,
    `${deeper}transport: stdio`,
    `${deeper}command: ${quoteScalar(row.command)}`,
    `${deeper}args:`,
    `${deeper}  - '--repo'`,
    `${deeper}  - ${quoteScalar(row.repo)}`,
    `${deeper}  - 'mcp'`,
  ];
}

/**
 * Apply row edits to a patch file's text.
 *
 * Operations are applied to the text as parsed on entry. Replacements reuse the
 * row's original indentation; appends create one fresh top-level `- insert:`
 * block so the file stays valid regardless of how the existing rows are nested.
 *
 * Removing the last row of a nested `- insert:` block drops the block itself,
 * because an empty `- insert:` is a null node, not an empty list.
 *
 * @param {string} text - current file content.
 * @param {Array<{op: 'replace'|'remove'|'append', row?: object, lines?: string[]}>} edits - edits.
 * @returns {string} the new text.
 */
export function applyEdits(text, edits) {
  const parsed = parsePatch(text);
  if (!parsed.ok) throw new Error(`refusing to edit an invalid patch file: ${parsed.errors.join('; ')}`);
  const lines = [...parsed.lines];
  const byId = new Map(parsed.rows.map((row) => [row.id, row]));

  const replacements = [];
  const appends = [];
  for (const edit of edits) {
    if (edit.op === 'append') {
      appends.push(...(edit.lines ?? []));
      continue;
    }
    const row = byId.get(edit.row?.id ?? edit.id);
    if (row === undefined) {
      if (edit.op === 'replace') throw new Error(`row "${edit.id ?? edit.row?.id}" not found`);
      continue;
    }
    replacements.push({ start: row.start, end: row.end, lines: edit.op === 'remove' ? [] : (edit.lines ?? []) });
    byId.delete(row.id);
  }

  replacements.sort((left, right) => right.start - left.start);
  for (const replacement of replacements) {
    lines.splice(replacement.start, replacement.end - replacement.start, ...replacement.lines);
  }

  let output = lines.join('\n');
  if (appends.length > 0) {
    if (!output.endsWith('\n')) output += '\n';
    output += ['', '# --- dsh-aoci-bind: generated MCP bindings ---', '- insert:', ...appends].join('\n');
  }
  if (!output.endsWith('\n')) output += '\n';
  return output;
}

/**
 * Build the appendix lines for one generated `- insert:` block.
 * @param {Array<object>} rows - rows to render.
 * @returns {string[]} rendered lines (without the `- insert:` header).
 */
export function renderInsertRows(rows) {
  const lines = [];
  for (const row of rows) lines.push(...renderMcpRow(row, 4));
  return lines;
}
