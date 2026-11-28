/**
 * Locating the `aoci` executable on any platform.
 *
 * One module owns every question about the binary, because the same three
 * mistakes kept recurring in three places:
 *
 * - A file-name test that only accepted `*.exe` hid every POSIX install, so the
 *   panel reported "no binary" on a machine where `aoci -v` worked.
 * - A version rank that only matched `rc(\d+)\.exe` scored a POSIX build as
 *   unknown, so the newest build was never preferred.
 * - A hard-coded Windows default was returned as if it were a real answer, which
 *   both hid the PATH lookup and printed `C:/...` in macOS error messages.
 *
 * Resolution order is fixed and deliberate: an explicitly configured path wins
 * over a discovered one, a PATH hit wins over a directory scan, and the legacy
 * Windows location is only a last resort on Windows.
 *
 * @module dsh-aoci-bind/binary
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/** Extensions that look like an `aoci` binary but never are. */
const NOT_BINARY = new Set([
  '.txt', '.json', '.jsonl', '.md', '.zip', '.gz', '.tgz', '.tar',
  '.sums', '.sig', '.sha256', '.bak', '.log', '.yaml', '.yml',
]);

/**
 * Whether a directory entry could be the AOCI CLI.
 *
 * Accepts the bare POSIX name (`aoci`), any release-channel build
 * (`aoci-rc19`, `aoci_rc19`, `aoci.rc19`), and the Windows form
 * (`aoci-rc19.exe`). Rejects the index and archive files that sit beside a real
 * install in the same folder.
 *
 * @param {string} name - file name without a directory part.
 * @returns {boolean} true when the name is a candidate binary.
 */
export function isAociBinaryName(name) {
  const text = String(name ?? '').trim();
  if (text === '') return false;
  if (NOT_BINARY.has(path.extname(text).toLowerCase())) return false;
  return /^aoci(?:[-_.][A-Za-z0-9._-]+)?(?:\.exe)?$/i.test(text);
}

/**
 * Release-candidate rank of a candidate name, for "newest build wins" ordering.
 *
 * A name without an `rc` number ranks 0 so it still beats nothing; a name with
 * one ranks by that number. The suffix is not part of the test, so POSIX builds
 * rank exactly like Windows ones.
 *
 * @param {string} name - file name.
 * @returns {number} the rc number, or 0 when absent.
 */
export function rcRankOf(name) {
  const match = /rc(\d+)/i.exec(String(name ?? ''));
  return match ? Number.parseInt(match[1], 10) : 0;
}

/** Whether a path is an executable file (POSIX needs the execute bit). */
function isExecutableFile(file, platform) {
  try {
    const stat = fs.statSync(file);
    if (!stat.isFile()) return false;
    if (platform === 'win32') return true;
    fs.accessSync(file, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** PATH entries, honouring the platform's separator and `PATHEXT` on Windows. */
function pathEntries(env) {
  const raw = String(env.PATH ?? env.Path ?? '');
  const sep = env.DSH_PLATFORM === 'win32' || process.platform === 'win32' ? ';' : ':';
  return raw
    .split(sep)
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '');
}

/** Windows resolves `aoci` through `PATHEXT`; POSIX uses the bare name. */
function candidateNames(platform, env) {
  if (platform !== 'win32') return ['aoci'];
  const extensions = String(env.PATHEXT ?? '.EXE;.CMD;.BAT').split(';').filter(Boolean);
  return ['aoci', ...extensions.map((extension) => `aoci${extension.toLowerCase()}`)];
}

/**
 * Find the CLI on PATH.
 *
 * @param {NodeJS.ProcessEnv} [env] - environment to read `PATH` from.
 * @param {string} [platform] - platform id; defaults to the running one.
 * @returns {string} the absolute path, or `''` when PATH has no usable binary.
 */
export function findOnPath(env = process.env, platform = env.DSH_PLATFORM || process.platform) {
  for (const dir of pathEntries(env)) {
    for (const name of candidateNames(platform, env)) {
      const file = path.join(dir, name);
      if (isExecutableFile(file, platform)) return file;
    }
  }
  return '';
}

/**
 * List the candidate binaries in one directory, newest build first.
 *
 * @param {string} dir - directory to scan.
 * @param {string} [platform] - platform id.
 * @returns {Array<{name: string, path: string, rank: number}>} candidates.
 */
export function listBinDir(dir, platform = process.platform) {
  if (!dir) return [];
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const found = [];
  for (const entry of entries) {
    if (!isAociBinaryName(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (!isExecutableFile(file, platform)) continue;
    found.push({ name: entry.name, path: file, rank: rcRankOf(entry.name) });
  }
  found.sort((left, right) => right.rank - left.rank || left.name.localeCompare(right.name));
  return found;
}

/** The Windows convention, kept only as a last resort on Windows. */
export const WINDOWS_DEFAULT_BIN = 'C:/aoci/bin/aoci-rc19.exe';

/**
 * Resolve the CLI path with one fixed precedence.
 *
 * @param {object} [options] - resolution inputs.
 * @param {string} [options.explicit] - a path the caller was told to use.
 * @param {string} [options.configured] - the configured path.
 * @param {string} [options.binDir] - a directory to scan.
 * @param {NodeJS.ProcessEnv} [options.env] - environment.
 * @param {string} [options.platform] - platform id.
 * @returns {{path: string, source: string}} the chosen path and where it came from.
 */
export function resolveBinary(options = {}) {
  const env = options.env ?? process.env;
  const platform = options.platform ?? env.DSH_PLATFORM ?? process.platform;

  const explicit = String(options.explicit ?? '').trim();
  if (explicit !== '') return { path: explicit, source: 'explicit' };

  const configured = String(options.configured ?? '').trim();
  if (configured !== '') return { path: configured, source: 'config' };

  const onPath = findOnPath(env, platform);
  if (onPath !== '') return { path: onPath, source: 'path' };

  const scanned = listBinDir(String(options.binDir ?? '').trim(), platform);
  if (scanned.length > 0) return { path: scanned[0].path, source: 'binDir' };

  if (platform === 'win32') return { path: WINDOWS_DEFAULT_BIN, source: 'platform-default' };
  return { path: '', source: 'none' };
}

/** The default `binDir` on this platform: the Windows convention, or none. */
export function defaultBinDir(platform = process.platform) {
  return platform === 'win32' ? 'C:\\aoci\\bin' : '';
}

/** The user's home directory, preferring the variable the platform sets. */
export function userHome(env = process.env, platform = env.DSH_PLATFORM ?? process.platform) {
  const ordered = platform === 'win32'
    ? [env.USERPROFILE, env.HOME]
    : [env.HOME, env.USERPROFILE];
  for (const candidate of ordered) {
    const value = String(candidate ?? '').trim();
    if (value !== '') return value;
  }
  try {
    return os.homedir();
  } catch {
    return '';
  }
}
