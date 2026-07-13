import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';
import { generateLoginPage } from '../../generators/pages/login-page.js';
import { resolveTemplate } from '../../utils/overrides.js';
import type { TemplateContext } from '../../utils/templates.js';

export async function commandMakeLogin(projectPath: string = process.cwd()): Promise<void> {
  const spinner = ora();

  try {
    const pkgPath = path.join(projectPath, 'package.json');
    if (!(await fs.pathExists(pkgPath))) {
      spinner.fail(pc.red('Not a valid project directory'));
      process.exit(1);
    }

    const pkg = await fs.readJson(pkgPath);
    const context: TemplateContext = {
      projectName: pkg.name || 'project',
      packageName: pkg.name,
      description: pkg.description || '',
      author: pkg.author || '',

      useTypescript: true,
      useTailwind: true,
      useI18n: false,

      includeAuth: true,
      includeLogin: true,
      includeDashboard: false,

      dashboardRoles: [],

      useRouter: true,
      useQuery: false,
      useZustand: false,
      useUI: true,
      includeTesting: true,

      useHusky: true,
      useCommitlint: true,
      useLintStaged: true,
      useGitCliff: true,
      useKnip: true,

      preset: 'full',
      timestamp: new Date().toISOString(),
      year: new Date().getFullYear().toString(),
    };

    spinner.start('Generating login page...');

    await fs.ensureDir(path.join(projectPath, 'src/pages'));

    const { content, overridden, source } = await resolveTemplate(
      projectPath,
      'pages',
      ['LoginPage', 'login'],
      context,
      generateLoginPage(context),
    );
    await fs.writeFile(path.join(projectPath, 'src/pages/LoginPage.tsx'), content);

    spinner.succeed('Login page generated');
    console.log(pc.green('  ✓ LoginPage created'));
    if (overridden && source) {
      console.log(pc.gray(`    (from custom template ${path.relative(projectPath, source)})`));
    }
    console.log(pc.cyan('\n  Next: Add login route to your App.tsx'));
  } catch (error) {
    spinner.fail('Failed to generate login page');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}
