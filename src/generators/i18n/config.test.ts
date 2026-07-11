import { describe, expect, it } from 'vitest';
import { generateI18nConfig } from './config';
import type { TemplateContext } from '../../utils/templates.js';

const context = {} as TemplateContext;

describe('generateI18nConfig', () => {
  it('wires react-i18next with a language detector and fallback', () => {
    const result = generateI18nConfig(context);
    expect(result).toContain("from 'react-i18next'");
    expect(result).toContain('initReactI18next');
    expect(result).toContain('LanguageDetector');
    expect(result).toContain('fallbackLng');
  });

  it('exports the supported language list consumed by the switcher', () => {
    expect(generateI18nConfig(context)).toContain('supportedLanguages');
  });
});
