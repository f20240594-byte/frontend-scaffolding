import { describe, expect, it } from 'vitest';
import { generateNotFoundPage } from './not-found-page.js';
import type { TemplateContext } from '../../utils/templates.js';

const tailwindContext = { useTailwind: true } as TemplateContext;
const plainContext = { useTailwind: false } as TemplateContext;

describe('generateNotFoundPage', () => {
  it('produces non-empty file content', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('exports a default NotFoundPage component', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain('export default function NotFoundPage');
  });

  it('links back to the home route', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain('Link');
    expect(result).toContain('to="/"');
  });

  it('uses Tailwind classes when useTailwind is true', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain('className=');
  });

  it('falls back to inline styles when useTailwind is false', () => {
    const result = generateNotFoundPage(plainContext);
    expect(result).not.toContain('className=');
    expect(result).toContain('style={{');
  });
});
