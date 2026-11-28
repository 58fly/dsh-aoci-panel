/**
 * Workspace discovery for dsh-aoci-bind.
 *
 * A workspace is interesting when it either carries an AOCI index (an
 * `aoci.txt`), or when the operator pointed a scan root at it. Sources:
 *
 *   1. the Host's durable workspace registry (`<home>/storages/workspace.json`);
 *   2. optional scan roots (directories whose children are probed for aoci.txt).
 *
 * Discovery is filesystem-only and never writes.
 *
 * @module dsh-aoci-bind/discovery
 */

import fs from 'node:fs/promises';
import path from 'node:path';

/** Normalise a repository path so it compares equal across slash styles and case. */
export function normalizePath(value) {
  if (typeof value !== 'string' || value === '') return '';
  return path.resolve(value).replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();
}

/** Read the `#Project:` header of a repository's aoci.txt, if any. */
export async function readProject(file) {
  try {
    const text = await fs.readFile(file, 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = /^#Project:\s*(.+?)\s*$/.exec(line);
      if (match) return match[1];
    }
    return null;
  } catch {
    return null;
  }
}

/** Whether a path is a directory. */
async function isDirectory(target) {
  try {
    return (await fs.stat(target)).isDirectory();
  } catch {
    return false;
  }
}

/** Probe one candidate repository directory. */
async function probe(candidate, source) {
  const dir = path.resolve(candidate);
  if (!(await isDirectory(dir))) return undefined;
  const indexFile = path.join(dir, 'aoci.txt');
  const project = await readProject(indexFile);
  return {
    id: `${source}:${normalizePath(dir)}`,
    title: path.basename(dir),
    path: dir,
    hasIndex: project !== null,
    project,
    indexFile,
    source,
  };
}

/** Read the Host workspace registry, tolerating both stored shapes. */
export async function readRegistry(file) {
  let text;
  try {
    text = await fs.readFile(file, 'utf8');
  } catch {
    return { file, workspaces: [], error: undefined };
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { file, workspaces: [], error: `workspace registry is not valid JSON: ${error.message}` };
  }
  const table = parsed?.tables?.workspaces;
  const entries = [];
  if (table !== null && typeof table === 'object') {
    for (const [id, value] of Object.entries(table)) {
      if (value !== null && typeof value === 'object' && typeof value.path === 'string') {
        entries.push({ id, path: value.path, title: typeof value.title === 'string' ? value.title : undefined });
      }
    }
  }
  if (Array.isArray(parsed?.workspaces)) {
    for (const value of parsed.workspaces) {
      if (value !== null && typeof value === 'object' && typeof value.path === 'string') {
        entries.push({ id: value.id, path: value.path, title: value.title });
      }
    }
  }
  return { file, workspaces: entries, error: undefined };
}

/** 扫描深度的默认值：只扫扫描根的直接子目录，与上游行为一致。 */
const DEFAULT_SCAN_DEPTH = 1;
/** 扫描深度上限：再深就不是「自动发现」而是遍历整棵树了。 */
const MAX_SCAN_DEPTH = 4;

/**
 * 把外部给的深度收进合法区间。
 *
 * 非法值（非数字、NaN、负数）一律退回默认值，而不是抛错：发现流程是只读的，
 * 一个坏参数不该让整个面板报错。
 *
 * @param {unknown} value - 调用方给的深度。
 * @returns {number} 1..MAX_SCAN_DEPTH 之间的整数。
 */
function normalizeScanDepth(value) {
  const depth = Math.floor(Number(value));
  if (!Number.isFinite(depth) || depth < 1) return value === 0 ? 0 : DEFAULT_SCAN_DEPTH;
  return Math.min(depth, MAX_SCAN_DEPTH);
}

/**
 * 列出扫描根往下 depth 层的全部候选目录。
 *
 * depth=1 只有直接子目录，depth=2 再加上孙目录，以此类推。点开头目录与
 * node_modules 在任何一层都跳过：它们永远不是工作区，翻进去只是白费 IO。
 *
 * @param {string} dir - 扫描根。
 * @param {number} depth - 已归一的深度（>=1）。
 * @returns {Promise<string[]>} 候选目录的绝对路径，按发现顺序。
 */
async function childrenToDepth(dir, depth) {
  const out = [];
  let level = [dir];
  for (let step = 0; step < depth; step += 1) {
    const next = [];
    for (const parent of level) {
      let children;
      try {
        children = await fs.readdir(parent, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const child of children) {
        if (!child.isDirectory()) continue;
        if (child.name.startsWith('.') || child.name === 'node_modules') continue;
        const childPath = path.join(parent, child.name);
        out.push(childPath);
        next.push(childPath);
      }
    }
    level = next;
    if (level.length === 0) break;
  }
  return out;
}

/**
 * Discover candidate AOCI repositories.
 *
 * @param {{home: string, registryFile?: string, scanRoots?: string[], scanDepth?: number}} options - discovery inputs.
 * @returns {Promise<{workspaces: object[], registryFile: string, registryError?: string, scannedRoots: string[]}>}
 */
export async function discoverWorkspaces(options) {
  const registryFile = options.registryFile ?? path.join(options.home, 'storages', 'workspace.json');
  const registry = await readRegistry(registryFile);
  const found = new Map();
  const scanDepth = normalizeScanDepth(options.scanDepth ?? DEFAULT_SCAN_DEPTH);

  for (const entry of registry.workspaces) {
    const workspace = await probe(entry.path, 'registry');
    if (workspace === undefined) continue;
    if (entry.title !== undefined) workspace.title = entry.title;
    workspace.workspaceId = entry.id;
    found.set(normalizePath(workspace.path), workspace);
  }

  const scannedRoots = [];
  for (const root of options.scanRoots ?? []) {
    const dir = path.resolve(root);
    if (!(await isDirectory(dir))) continue;
    scannedRoots.push(dir);
    if (scanDepth < 1) continue;
    for (const candidate of await childrenToDepth(dir, scanDepth)) {
      const workspace = await probe(candidate, 'scan');
      if (workspace === undefined || !workspace.hasIndex) continue;
      const key = normalizePath(workspace.path);
      if (!found.has(key)) found.set(key, workspace);
    }
  }

  const workspaces = [...found.values()].sort((left, right) => left.path.localeCompare(right.path));
  return { workspaces, registryFile, registryError: registry.error, scannedRoots };
}

/**
 * Choose sensible scan roots from the registered workspaces: the distinct
 * parent directories of the ones that already carry an index.
 *
 * @param {object[]} workspaces - discovered workspaces.
 * @returns {string[]} distinct parent directories.
 */
export function deriveScanRoots(workspaces) {
  const roots = new Set();
  for (const workspace of workspaces) {
    if (!workspace.hasIndex) continue;
    roots.add(path.dirname(workspace.path));
  }
  return [...roots];
}
