import pc from 'picocolors';
import {
  loadUserConfig,
  saveUserConfig,
  getUserConfigPath,
  isValidKey,
  coerceValue,
  STRING_KEYS,
  BOOLEAN_KEYS,
} from '../utils/user-config.js';

/**
 * `sfs config <action> [key] [value]` — manage persistent default preferences
 * stored in ~/.sfsrc. These defaults pre-fill `sfs new` prompts and the
 * `--yes` fast path.
 */
export async function commandConfig(action?: string, key?: string, value?: string): Promise<void> {
  switch (action) {
    case undefined:
    case 'list':
      listConfig();
      return;
    case 'path':
      console.log(getUserConfigPath());
      return;
    case 'get':
      getConfigValue(key);
      return;
    case 'set':
      setConfigValue(key, value);
      return;
    case 'unset':
      unsetConfigValue(key);
      return;
    default:
      console.error(pc.red(`Unknown action "${action}"`));
      printUsage();
      process.exit(1);
  }
}

function printUsage(): void {
  console.log(pc.cyan('\n  Usage:'));
  console.log(pc.gray('    sfs config list                 Show all saved defaults'));
  console.log(pc.gray('    sfs config get <key>            Show one value'));
  console.log(pc.gray('    sfs config set <key> <value>    Save a default'));
  console.log(pc.gray('    sfs config unset <key>          Remove a default'));
  console.log(pc.gray('    sfs config path                 Print the config file location'));
  console.log(pc.gray(`\n  Keys: ${[...STRING_KEYS, ...BOOLEAN_KEYS].join(', ')}`));
  console.log();
}

function listConfig(): void {
  const config = loadUserConfig();
  const entries = Object.entries(config);
  console.log(pc.cyan(`\n  SFS config (${getUserConfigPath()}):\n`));
  if (entries.length === 0) {
    console.log(pc.gray('    (empty — set defaults with `sfs config set <key> <value>`)'));
  } else {
    for (const [k, v] of entries) {
      console.log(`    ${pc.green(k)} = ${String(v)}`);
    }
  }
  console.log();
}

function getConfigValue(key?: string): void {
  if (!key) {
    console.error(pc.red('Missing key. Usage: sfs config get <key>'));
    process.exit(1);
  }
  const value = (loadUserConfig() as Record<string, unknown>)[key];
  console.log(value === undefined ? pc.gray('(not set)') : String(value));
}

function setConfigValue(key?: string, value?: string): void {
  if (!key || value === undefined) {
    console.error(pc.red('Usage: sfs config set <key> <value>'));
    process.exit(1);
  }
  if (!isValidKey(key)) {
    console.error(pc.red(`Unknown key "${key}"`));
    printUsage();
    process.exit(1);
  }

  let coerced: string | boolean;
  try {
    coerced = coerceValue(key, value);
  } catch (error) {
    console.error(pc.red(error instanceof Error ? error.message : String(error)));
    process.exit(1);
  }

  const config = loadUserConfig();
  (config as Record<string, unknown>)[key] = coerced;
  saveUserConfig(config);
  console.log(pc.green(`  ✓ ${key} = ${String(coerced)}`));
}

function unsetConfigValue(key?: string): void {
  if (!key) {
    console.error(pc.red('Usage: sfs config unset <key>'));
    process.exit(1);
  }
  const config = loadUserConfig() as Record<string, unknown>;
  if (!(key in config)) {
    console.log(pc.gray('(not set)'));
    return;
  }
  delete config[key];
  saveUserConfig(config);
  console.log(pc.green(`  ✓ removed ${key}`));
}
