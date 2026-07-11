import { describe, expect, it } from 'vitest';
import { isVersionSufficient } from './runtime-check.js';

describe('isVersionSufficient', () => {
  it('returns true when current version equals minimum', () => {
    expect(isVersionSufficient('1.1.0', '1.1.0')).toBe(true);
  });

  it('returns true when current version is greater', () => {
    expect(isVersionSufficient('1.2.5', '1.1.0')).toBe(true);
    expect(isVersionSufficient('2.0.0', '1.9.9')).toBe(true);
  });

  it('returns false when current version is lower', () => {
    expect(isVersionSufficient('1.0.9', '1.1.0')).toBe(false);
    expect(isVersionSufficient('0.9.0', '1.0.0')).toBe(false);
  });

  it('handles version strings with missing minor/patch segments', () => {
    expect(isVersionSufficient('1.1', '1.1.0')).toBe(true);
    expect(isVersionSufficient('1', '1.1.0')).toBe(false);
  });
});
