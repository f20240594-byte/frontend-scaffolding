import { describe, expect, it } from 'vitest';
import { generateEnLocale, generateEsLocale } from './locales';
import type { TemplateContext } from '../../utils/templates.js';

const context = {} as TemplateContext;

describe('i18n locales', () => {
  it('produces valid English JSON with the expected keys', () => {
    const parsed = JSON.parse(generateEnLocale(context));
    expect(parsed.nav.dashboard).toBe('Dashboard');
    expect(parsed.nav.about).toBe('About');
    expect(parsed.actions.logout).toBe('Logout');
  });

  it('produces Spanish JSON mirroring the English structure', () => {
    const en = JSON.parse(generateEnLocale(context));
    const es = JSON.parse(generateEsLocale(context));
    expect(Object.keys(es.nav).sort()).toEqual(Object.keys(en.nav).sort());
    expect(es.nav.dashboard).not.toBe(en.nav.dashboard);
  });
});
