import path from 'node:path';
import fs from 'fs-extra';
import { renderTemplate, type TemplateContext } from './templates.js';

export type TemplateCategory = 'components' | 'pages' | 'configs';

export interface ResolvedTemplate {
  /** Final file content — either a rendered override or the built-in fallback. */
  content: string;
  /** True when a custom template under `.sfs/templates/` was used. */
  overridden: boolean;
  /** Absolute path of the override that was applied, when overridden. */
  source?: string;
}

/**
 * Resolves the content for a generated file, preferring a user-provided override
 * in `.sfs/templates/<category>/<name>.hbs` over the built-in `fallback`.
 *
 * `candidates` are tried in order, allowing both a specific name (e.g.
 * `AboutPage`) and a generic one (e.g. `page`). Overrides are rendered with the
 * shared Handlebars engine, so they can use the same `{{variables}}` as the
 * built-in generators.
 */
export async function resolveTemplate(
  projectPath: string,
  category: TemplateCategory,
  candidates: string[],
  context: TemplateContext,
  fallback: string,
): Promise<ResolvedTemplate> {
  const templatesDir = path.join(projectPath, '.sfs/templates', category);

  for (const name of candidates) {
    const overridePath = path.join(templatesDir, `${name}.hbs`);
    if (await fs.pathExists(overridePath)) {
      const template = await fs.readFile(overridePath, 'utf8');
      return {
        content: renderTemplate(template, context),
        overridden: true,
        source: overridePath,
      };
    }
  }

  return { content: fallback, overridden: false };
}
