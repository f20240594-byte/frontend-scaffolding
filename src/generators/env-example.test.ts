import { describe, expect, it } from 'vitest';
import { generateEnvExample } from './env-example';
import type { TemplateContext } from '../utils/templates.js';

const context = {} as TemplateContext;
const authContext = { includeAuth: true } as TemplateContext;

describe('generateEnvExample', () => {
  it('produces non-empty file content', () => {
    const result = generateEnvExample(context);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('includes the expected env var keys', () => {
    const result = generateEnvExample(context);
    expect(result).toContain('VITE_SERVER_URL');
    expect(result).toContain('VITE_ENABLE_ANALYTICS');
  });

  it('does not include real secret values', () => {
    const result = generateEnvExample(context);
    expect(result).not.toMatch(/sk-[a-zA-Z0-9]{20,}/);
  });

  it('emits dev-auth flags without hardcoded credentials when auth is enabled', () => {
    const result = generateEnvExample(authContext);
    expect(result).toContain('VITE_ENABLE_DEV_AUTH=false');
    expect(result).toContain('VITE_DEV_AUTH_USERNAME=');
    expect(result).toContain('VITE_DEV_AUTH_PASSWORD=');
    // The old hardcoded demo credentials must never appear.
    expect(result).not.toContain('swecha');
    expect(result).not.toContain('freedom123');
  });

  it('omits the dev-auth section when auth is not enabled', () => {
    const result = generateEnvExample(context);
    expect(result).not.toContain('VITE_ENABLE_DEV_AUTH');
  });
});
