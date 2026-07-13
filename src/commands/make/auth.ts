import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';
import { generateAuthContext } from '../../generators/contexts/auth-context.js';
import { generateProtectedRoute } from '../../generators/components/protected-route.js';
import { generateApiTs } from '../../generators/api-ts.js';
import { generateConstantsTs } from '../../generators/constants-ts.js';
import { resolveTemplate } from '../../utils/overrides.js';
import type { TemplateContext } from '../../utils/templates.js';

export async function commandMakeAuth(projectPath: string = process.cwd()): Promise<void> {
  const spinner = ora();

  try {
    // Check if we're in a valid project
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
      includeLogin: false,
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

    spinner.start('Generating auth system...');

    // Ensure directories exist
    await fs.ensureDir(path.join(projectPath, 'src/contexts'));
    await fs.ensureDir(path.join(projectPath, 'src/components'));
    await fs.ensureDir(path.join(projectPath, 'src/lib'));

    // Generate files (AuthContext supports a .sfs/templates/components override).
    const authContext = await resolveTemplate(
      projectPath,
      'components',
      ['AuthContext'],
      context,
      generateAuthContext(context),
    );
    await fs.writeFile(path.join(projectPath, 'src/contexts/AuthContext.tsx'), authContext.content);
    await fs.writeFile(
      path.join(projectPath, 'src/components/ProtectedRoute.tsx'),
      generateProtectedRoute(context),
    );

    // Check if api.ts exists before overwriting
    const apiPath = path.join(projectPath, 'src/lib/api.ts');
    if (!(await fs.pathExists(apiPath))) {
      await fs.writeFile(apiPath, generateApiTs(context));
    }

    // Check if constants.ts exists before overwriting
    const constantsPath = path.join(projectPath, 'src/lib/constants.ts');
    if (!(await fs.pathExists(constantsPath))) {
      await fs.writeFile(constantsPath, generateConstantsTs(context));
    }

    spinner.succeed('Auth system generated');
    console.log(pc.green('  ✓ AuthContext created'));
    if (authContext.overridden && authContext.source) {
      console.log(
        pc.gray(`    (from custom template ${path.relative(projectPath, authContext.source)})`),
      );
    }
    console.log(pc.green('  ✓ ProtectedRoute created'));
    console.log(pc.cyan('\n  Next: Add auth to your App.tsx with AuthProvider'));
  } catch (error) {
    spinner.fail('Failed to generate auth system');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}
