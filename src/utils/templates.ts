import Handlebars from 'handlebars';
import { readFile } from './files.js';
import type { ProjectConfig } from './config.js';

/**
 * Template context variables available in all templates
 */
export interface TemplateContext extends ProjectConfig {
  projectName: string;
  packageName: string;
  description: string;
  author: string;
  useTypescript: boolean;
  useTailwind: boolean;
  useI18n: boolean;
  includeAuth: boolean;
  includeLogin: boolean;
  includeDashboard: boolean;
  dashboardRoles: string[];
  useRouter: boolean;
  useQuery: boolean;
  useUI: boolean;
  includeTesting: boolean;
  useHusky: boolean;
  useCommitlint: boolean;
  useLintStaged: boolean;
  useGitCliff: boolean;
  useKnip: boolean;
  timestamp: string;
  year: string;
  // Additional variables for specific templates
  componentName?: string;
  pageName?: string;
  fileName?: string;
}

/**
 * Render a Handlebars template with the given context
 */
export function renderTemplate(
  template: string,
  context: TemplateContext
): string {
  const compiledTemplate = Handlebars.compile(template, {
    strict: true,
    noEscape: true,
  });
  return compiledTemplate(context);
}

/**
 * Load and render a template file
 */
export async function loadAndRenderTemplate(
  templatePath: string,
  context: TemplateContext
): Promise<string> {
  const template = await readFile(templatePath);
  return renderTemplate(template, context);
}

/**
 * Register custom Handlebars helpers
 */
export function registerHelpers(): void {
  // Conditional helper for checking if value equals another
  Handlebars.registerHelper('eq', function (a: unknown, b: unknown): boolean {
    return a === b;
  });

  // Conditional helper for checking if value does not equal another
  Handlebars.registerHelper('ne', function (a: unknown, b: unknown): boolean {
    return a !== b;
  });

  // Conditional helper for AND
  Handlebars.registerHelper('and', function (...args: unknown[]): boolean {
    // Last argument is the options object
    const values = args.slice(0, -1);
    return values.every(v => Boolean(v));
  });

  // Conditional helper for OR
  Handlebars.registerHelper('or', function (...args: unknown[]): boolean {
    // Last argument is the options object
    const values = args.slice(0, -1);
    return values.some(v => Boolean(v));
  });

  // Join array helper
  Handlebars.registerHelper('join', function (
    array: unknown[],
    separator: string = ', '
  ): string {
    return Array.isArray(array) ? array.join(separator) : '';
  });

  // Uppercase helper
  Handlebars.registerHelper('upper', function (str: string): string {
    return typeof str === 'string' ? str.toUpperCase() : '';
  });

  // Lowercase helper
  Handlebars.registerHelper('lower', function (str: string): string {
    return typeof str === 'string' ? str.toLowerCase() : '';
  });

  // Capitalize helper
  Handlebars.registerHelper('capitalize', function (str: string): string {
    return typeof str === 'string'
      ? str.charAt(0).toUpperCase() + str.slice(1)
      : '';
  });

  // JSON stringify helper
  Handlebars.registerHelper('json', function (obj: unknown): string {
    return JSON.stringify(obj, null, 2);
  });

  // Pluralize helper
  Handlebars.registerHelper('pluralize', function (
    count: number,
    singular: string,
    plural: string
  ): string {
    return count === 1 ? singular : plural;
  });
}

// Initialize helpers on import
registerHelpers();
