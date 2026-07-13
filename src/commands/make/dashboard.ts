import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';
import { promptForDashboardRoles } from '../../utils/prompts.js';
import { generateDashboardPage } from '../../generators/pages/dashboard-page.js';
import { generateAppLayout } from '../../generators/components/app-layout.js';
import { resolveTemplate } from '../../utils/overrides.js';
import type { TemplateContext } from '../../utils/templates.js';

export async function commandMakeDashboard(
  roles?: string[],
  projectPath: string = process.cwd(),
): Promise<void> {
  const spinner = ora();

  try {
    const pkgPath = path.join(projectPath, 'package.json');
    if (!(await fs.pathExists(pkgPath))) {
      spinner.fail(pc.red('Not a valid project directory'));
      process.exit(1);
    }

    const pkg = await fs.readJson(pkgPath);

    // Prompt for roles if not provided
    const dashboardRoles = roles || (await promptForDashboardRoles());

    const context: TemplateContext = {
      projectName: pkg.name || 'project',
      packageName: pkg.name,
      description: pkg.description || '',
      author: pkg.author || '',

      useTypescript: true,
      useTailwind: true,
      useI18n: false,

      includeAuth: true,
      includeLogin: false,
      includeDashboard: true,

      dashboardRoles,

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

    spinner.start('Generating dashboard...');

    await fs.ensureDir(path.join(projectPath, 'src/pages'));

    const dashboard = await resolveTemplate(
      projectPath,
      'pages',
      ['DashboardPage', 'dashboard'],
      context,
      generateDashboardPage(context),
    );
    await fs.writeFile(path.join(projectPath, 'src/pages/DashboardPage.tsx'), dashboard.content);

    // Also generate AppLayout if it doesn't exist
    const layoutPath = path.join(projectPath, 'src/components/AppLayout.tsx');
    if (!(await fs.pathExists(layoutPath))) {
      await fs.writeFile(layoutPath, generateAppLayout(context));
    }

    spinner.succeed('Dashboard generated');
    console.log(pc.green('  ✓ DashboardPage created'));
    if (dashboard.overridden && dashboard.source) {
      console.log(
        pc.gray(`    (from custom template ${path.relative(projectPath, dashboard.source)})`),
      );
    }
    console.log(pc.green(`  ✓ Roles: ${dashboardRoles.join(', ')}`));
    console.log(pc.cyan('\n  Next: Add dashboard route to your App.tsx'));
  } catch (error) {
    spinner.fail('Failed to generate dashboard');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}
