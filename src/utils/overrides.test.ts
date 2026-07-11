import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import { resolveTemplate } from './overrides';
import type { TemplateContext } from './templates.js';

const context = { componentName: 'About' } as TemplateContext;
let projectPath: string;

beforeEach(async () => {
  projectPath = await fs.mkdtemp(path.join(os.tmpdir(), 'sfs-overrides-'));
});

afterEach(async () => {
  await fs.remove(projectPath);
});

describe('resolveTemplate', () => {
  it('returns the fallback when no override exists', async () => {
    const result = await resolveTemplate(
      projectPath,
      'pages',
      ['AboutPage', 'page'],
      context,
      'FALLBACK',
    );
    expect(result.overridden).toBe(false);
    expect(result.content).toBe('FALLBACK');
  });

  it('renders a matching override with the shared Handlebars engine', async () => {
    const templateDir = path.join(projectPath, '.sfs/templates/pages');
    await fs.ensureDir(templateDir);
    await fs.writeFile(
      path.join(templateDir, 'page.hbs'),
      'export const name = "{{componentName}}";',
    );

    const result = await resolveTemplate(
      projectPath,
      'pages',
      ['AboutPage', 'page'],
      context,
      'FALLBACK',
    );
    expect(result.overridden).toBe(true);
    expect(result.content).toBe('export const name = "About";');
    expect(result.source).toContain('page.hbs');
  });

  it('prefers the first candidate that exists', async () => {
    const templateDir = path.join(projectPath, '.sfs/templates/pages');
    await fs.ensureDir(templateDir);
    await fs.writeFile(path.join(templateDir, 'page.hbs'), 'generic');
    await fs.writeFile(path.join(templateDir, 'AboutPage.hbs'), 'specific');

    const result = await resolveTemplate(
      projectPath,
      'pages',
      ['AboutPage', 'page'],
      context,
      'FALLBACK',
    );
    expect(result.content).toBe('specific');
  });
});
