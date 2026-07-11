import { describe, expect, it } from 'vitest';
import { generateLanguageSwitcher } from './language-switcher';
import type { TemplateContext } from '../../utils/templates.js';

const context = {} as TemplateContext;

describe('generateLanguageSwitcher', () => {
  it('renders a switcher driven by i18next changeLanguage', () => {
    const result = generateLanguageSwitcher(context);
    expect(result).toContain('export function LanguageSwitcher');
    expect(result).toContain('useTranslation');
    expect(result).toContain('changeLanguage');
    expect(result).toContain('supportedLanguages');
  });
});
