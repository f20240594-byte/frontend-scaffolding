import { describe, expect, it } from 'vitest';
import { generateEnvExample } from './env-example';
import type { TemplateContext } from '../utils/templates.js';

const context = {} as TemplateContext;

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
});
