import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import {
  loadUserConfig,
  saveUserConfig,
  getUserConfigPath,
  isValidKey,
  coerceValue,
} from './user-config';
import { getDefaultConfig } from './prompts';

let tmpDir: string;
let configPath: string;
const prevEnv = process.env.SFS_CONFIG_PATH;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sfs-cfg-'));
  configPath = path.join(tmpDir, '.sfsrc');
  process.env.SFS_CONFIG_PATH = configPath;
});

afterEach(async () => {
  if (prevEnv === undefined) delete process.env.SFS_CONFIG_PATH;
  else process.env.SFS_CONFIG_PATH = prevEnv;
  await fs.remove(tmpDir);
});

describe('user-config', () => {
  it('returns an empty object when no config file exists', () => {
    expect(loadUserConfig()).toEqual({});
  });

  it('round-trips a saved config', () => {
    saveUserConfig({ author: 'Jane', includeTesting: true });
    expect(loadUserConfig()).toEqual({ author: 'Jane', includeTesting: true });
  });

  it('ignores a malformed config file', () => {
    fs.writeFileSync(configPath, 'not json {');
    expect(loadUserConfig()).toEqual({});
  });

  it('honors SFS_CONFIG_PATH for the config location', () => {
    expect(getUserConfigPath()).toBe(configPath);
  });

  it('validates known keys', () => {
    expect(isValidKey('author')).toBe(true);
    expect(isValidKey('includeTesting')).toBe(true);
    expect(isValidKey('nope')).toBe(false);
  });

  it('coerces booleans and validates preset values', () => {
    expect(coerceValue('includeTesting', 'true')).toBe(true);
    expect(coerceValue('includeTesting', 'false')).toBe(false);
    expect(() => coerceValue('includeTesting', 'maybe')).toThrow();
    expect(coerceValue('preset', 'full')).toBe('full');
    expect(() => coerceValue('preset', 'mega')).toThrow();
    expect(coerceValue('author', 'Jane Doe')).toBe('Jane Doe');
  });
});

describe('getDefaultConfig with user defaults', () => {
  it('overlays saved defaults onto the preset', () => {
    saveUserConfig({ author: 'Jane', includeTesting: true });
    const config = getDefaultConfig('minimal', 'x');
    expect(config.author).toBe('Jane');
    expect(config.includeTesting).toBe(true); // minimal preset default is false
    expect(config.useTypescript).toBe(false); // untouched preset value
  });

  it('leaves preset defaults intact when no config exists', () => {
    const config = getDefaultConfig('standard', 'x');
    expect(config.author).toBe('');
    expect(config.includeTesting).toBe(true);
  });
});
