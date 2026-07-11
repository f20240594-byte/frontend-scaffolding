import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import { commandNew } from './new';
import { getDefaultConfig } from '../utils/prompts.js';

let tmp: string;
let originalCwd: string;

beforeEach(async () => {
  originalCwd = process.cwd();
  tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sfs-new-'));
  process.chdir(tmp);
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(async () => {
  process.chdir(originalCwd);
  vi.restoreAllMocks();
  await fs.remove(tmp);
});

describe('commandNew --dry-run', () => {
  it('does not create the project directory or any files', async () => {
    const config = getDefaultConfig('minimal', 'dry-app');
    await commandNew(config, true, { dryRun: true });
    expect(await fs.pathExists(path.join(tmp, 'dry-app'))).toBe(false);
  });

  it('reports the files it would generate', async () => {
    const logSpy = vi.spyOn(console, 'log');
    const config = getDefaultConfig('minimal', 'dry-app');
    await commandNew(config, true, { dryRun: true });
    const output = logSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(output).toContain('package.json');
    expect(output).toContain('src/main.tsx');
    expect(output).toMatch(/file\(s\) would be created/);
  });

  it('logs per-file detail when verbose', async () => {
    const logSpy = vi.spyOn(console, 'log');
    const config = getDefaultConfig('minimal', 'dry-app');
    await commandNew(config, true, { dryRun: true, verbose: true });
    const output = logSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(output).toMatch(/would write .*package\.json \(\d+ bytes\)/);
  });
});
