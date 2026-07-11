import pc from 'picocolors';

/**
 * Minimum Bun version required to run SFS reliably (text-based bun.lock
 * format and other behaviors this CLI depends on require this baseline).
 * Not exported - only referenced inside this module.
 */
const MIN_BUN_VERSION = '1.1.0';

/**
 * Compare two dot-separated version strings (e.g. "1.2.10" vs "1.1.0").
 * Returns true if `current` is greater than or equal to `minimum`.
 */
export function isVersionSufficient(current: string, minimum: string): boolean {
  const currentParts = current.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const minimumParts = minimum.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const length = Math.max(currentParts.length, minimumParts.length);

  for (let i = 0; i < length; i++) {
    const c = currentParts[i] ?? 0;
    const m = minimumParts[i] ?? 0;
    if (c > m) return true;
    if (c < m) return false;
  }

  return true;
}

/**
 * Check that SFS is running under a supported Bun version. Exits the
 * process with a friendly message instead of failing deep inside file
 * generation if the runtime is missing or too old.
 */
export function checkRuntimeVersion(): void {
  const bunVersion = (globalThis as { Bun?: { version?: string } }).Bun?.version;

  if (!bunVersion) {
    console.error(pc.red('\nSFS requires Bun to run.\n'));
    console.error('Install it from https://bun.sh, then run this command again:');
    console.error(pc.cyan('  curl -fsSL https://bun.sh/install | bash\n'));
    process.exit(1);
  }

  if (!isVersionSufficient(bunVersion, MIN_BUN_VERSION)) {
    console.error(pc.red(`\nSFS requires Bun >= ${MIN_BUN_VERSION}, but found ${bunVersion}.\n`));
    console.error('Upgrade with:');
    console.error(pc.cyan('  bun upgrade\n'));
    process.exit(1);
  }
}
