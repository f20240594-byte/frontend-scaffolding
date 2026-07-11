import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import { commandConfig } from './config';
import { loadUserConfig } from '../utils/user-config.js';

let tmpDir: string;
const prevEnv = process.env.SFS_CONFIG_PATH;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sfs-cfgcmd-'));
  process.env.SFS_CONFIG_PATH = path.join(tmpDir, '.sfsrc');
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(async () => {
  if (prevEnv === undefined) delete process.env.SFS_CONFIG_PATH;
  else process.env.SFS_CONFIG_PATH = prevEnv;
  vi.restoreAllMocks();
  await fs.remove(tmpDir);
});

describe('commandConfig', () => {
  it('set persists a string value', async () => {
    await commandConfig('set', 'author', 'Jane');
    expect(loadUserConfig().author).toBe('Jane');
  });

  it('set coerces boolean keys', async () => {
    await commandConfig('set', 'includeTesting', 'true');
    expect(loadUserConfig().includeTesting).toBe(true);
  });

  it('unset removes a saved value', async () => {
    await commandConfig('set', 'author', 'Jane');
    await commandConfig('unset', 'author');
    expect(loadUserConfig().author).toBeUndefined();
  });
});
