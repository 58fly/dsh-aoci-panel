/**
 * Test isolation: no test may reach the developer's real DSH directories.
 *
 * The plugin resolves its home and patch files from environment variables, and
 * a developer machine has those set for real (`DSH_HOME`, `DSH_PROFILE`,
 * `DSH_PROFILE_DIR`). A fixture that only overrides part of them silently ends
 * up editing the real profile patch, which makes results depend on the machine.
 *
 * These tests pin the contract: the entry point accepts an injectable
 * environment, and the shared fixture passes a complete one.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { apply } from '../../lib/bind/index.js';
import { configFor, fakeHost, isolatedEnv, makeTemp, ENV_KEYS } from './helpers.mjs';

/** The patch file paths a mounted plugin reports through `aoci_bind_status`. */
async function reportedPatchFiles(host) {
  const status = host.tools.find((definition) => definition.name === 'aoci_bind_status');
  assert.ok(status, 'aoci_bind_status must be registered');
  const value = await status.execute({}, {});
  return value.patchFiles.map((file) => file.file);
}

test('apply accepts an injectable environment instead of reading process.env', async () => {
  const home = await makeTemp();
  const host = fakeHost();
  apply(
    host.ctx,
    { home, profile: 'desktop', legacyHome: 'off', aociBinary: path.join(home, 'none.exe') },
    isolatedEnv(home),
  );
  const files = await reportedPatchFiles(host);
  assert.ok(files.length > 0, 'at least the home-level patch file is reported');
  for (const file of files) {
    assert.ok(
      file.startsWith(home),
      `patch file ${file} escaped the throwaway home ${home}`,
    );
  }
});

test('the fixture pins every environment variable the config layer reads', async () => {
  const home = await makeTemp();
  const config = configFor(home);
  for (const file of config.patchFiles) {
    assert.ok(
      file.file.startsWith(home),
      `fixture patch file ${file.file} escaped the throwaway home ${home}`,
    );
  }
  assert.equal(config.home, home);
  assert.equal(config.profileDir, path.join(home, 'profiles', 'desktop'));
});

test('an isolated environment leaves no real DSH path anywhere in the snapshot', async () => {
  const home = await makeTemp();
  const host = fakeHost();
  apply(
    host.ctx,
    { home, profile: 'desktop', legacyHome: 'off', aociBinary: path.join(home, 'none.exe') },
    isolatedEnv(home),
  );
  const status = host.tools.find((definition) => definition.name === 'aoci_bind_status');
  const value = await status.execute({}, {});
  const dump = JSON.stringify(value);
  // `DSH_PROFILE` is a profile *name*, not a path, so only the path-valued
  // variables can leak a real directory.
  for (const key of ENV_KEYS.filter((name) => name !== 'DSH_PROFILE')) {
    const real = process.env[key];
    if (typeof real !== 'string' || real === '' || real === home) continue;
    assert.ok(!dump.includes(real), `snapshot leaked ${key}=${real}`);
  }
  assert.ok(!dump.includes(path.join(os.homedir(), '.dsh')), 'snapshot leaked the real DSH home');
});
