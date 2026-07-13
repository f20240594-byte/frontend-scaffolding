import fs from 'fs-extra';
import os from 'node:os';
import path from 'node:path';

export const CONFIG_FILENAME = '.sfsrc';

/** String-valued preference keys. */
export const STRING_KEYS = ['author', 'description', 'preset'] as const;

/** Boolean feature-flag preference keys (mirror PromptResult toggles). */
export const BOOLEAN_KEYS = [
  'useTypescript',
  'useTailwind',
  'useRouter',
  'useQuery',
  'useZustand',
  'useUI',
  'includeAuth',
  'includeLogin',
  'includeDashboard',
  'useI18n',
  'includeTesting',
  'useHusky',
  'useCommitlint',
  'useLintStaged',
  'useGitCliff',
  'useKnip',
] as const;

export type StringKey = (typeof STRING_KEYS)[number];
export type BooleanKey = (typeof BOOLEAN_KEYS)[number];
export type UserConfigKey = StringKey | BooleanKey;

export type UserConfig = Partial<Record<BooleanKey, boolean>> & {
  author?: string;
  description?: string;
  preset?: 'minimal' | 'standard' | 'full';
};

/**
 * Location of the user config file. Honors SFS_CONFIG_PATH (used by tests and
 * for opting into a project-local config) before falling back to ~/.sfsrc.
 */
export function getUserConfigPath(): string {
  return process.env.SFS_CONFIG_PATH || path.join(os.homedir(), CONFIG_FILENAME);
}

export function isBooleanKey(key: string): key is BooleanKey {
  return (BOOLEAN_KEYS as readonly string[]).includes(key);
}

export function isValidKey(key: string): key is UserConfigKey {
  return isBooleanKey(key) || (STRING_KEYS as readonly string[]).includes(key);
}

/** Load the user config, returning an empty object if missing or malformed. */
export function loadUserConfig(): UserConfig {
  const configPath = getUserConfigPath();
  try {
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as UserConfig;
      }
    }
  } catch {
    // Ignore unreadable/malformed config; fall back to defaults.
  }
  return {};
}

export function saveUserConfig(config: UserConfig): void {
  fs.writeFileSync(getUserConfigPath(), `${JSON.stringify(config, null, 2)}\n`, 'utf-8');
}

/** Validate and coerce a raw string value for a key to its stored type. */
export function coerceValue(key: UserConfigKey, raw: string): string | boolean {
  if (isBooleanKey(key)) {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    throw new Error(`"${key}" expects a boolean (true or false), got "${raw}"`);
  }
  if (key === 'preset' && !['minimal', 'standard', 'full'].includes(raw)) {
    throw new Error('"preset" must be one of: minimal, standard, full');
  }
  return raw;
}
