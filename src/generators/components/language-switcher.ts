import type { TemplateContext } from '../../utils/templates.js';

/**
 * Generates `src/components/LanguageSwitcher.tsx` — a small control that changes
 * the active i18next language. Deliberately dependency-light (native buttons +
 * Tailwind) so it works regardless of the UI-component selection.
 */
export function generateLanguageSwitcher(_context: TemplateContext): string {
  return `import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '@/lib/i18n';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <div className="flex items-center gap-1" role="group" aria-label="Language">
      {supportedLanguages.map((lng) => {
        const active = i18n.resolvedLanguage === lng.code;
        return (
          <button
            key={lng.code}
            type="button"
            onClick={() => i18n.changeLanguage(lng.code)}
            aria-pressed={active}
            className={
              'rounded px-2 py-1 text-xs font-medium transition-colors ' +
              (active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted')
            }
          >
            {lng.code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
`;
}
