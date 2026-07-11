import path from 'node:path';
import fs from 'fs-extra';
import pc from 'picocolors';
import ora, { Ora } from 'ora';
import { execSync } from 'node:child_process';
import type { ProjectConfig } from '../utils/config.js';
import type { PromptResult } from '../utils/prompts.js';
import { ensureDir, writeFile, getProjectPath, formatPackageName } from '../utils/files.js';
import { getDependencies, getDevDependencies, getScripts } from '../utils/config.js';
import { renderTemplate, type TemplateContext } from '../utils/templates.js';
import { generatePackageJson } from '../generators/package.js';
import { generateIndexHtml } from '../generators/index-html.js';
import { generateViteConfig } from '../generators/vite-config.js';
import { generateTsconfig } from '../generators/tsconfig.js';
import { generateEslintConfig } from '../generators/eslint-config.js';
import { generatePrettierConfig } from '../generators/prettier-config.js';
import { generateTailwindConfig } from '../generators/tailwind-config.js';
import { generatePostcssConfig } from '../generators/postcss-config.js';
import { generateVitestConfig } from '../generators/vitest-config.js';
import { generateCommitlintConfig } from '../generators/commitlint-config.js';
import { generateCliffToml } from '../generators/cliff-toml.js';
import { generateGitignore } from '../generators/gitignore.js';
import { generateEnvExample } from '../generators/env-example.js';
import { generateMainTsx } from '../generators/main-tsx.js';
import { generateAppTsx } from '../generators/app-tsx.js';
import { generateViteEnvDts } from '../generators/vite-env-dts.js';
import { generateUtilsTs } from '../generators/utils-ts.js';
import { generateApiTs } from '../generators/api-ts.js';
import { generateConstantsTs } from '../generators/constants-ts.js';
import { generateAuthContext } from '../generators/contexts/auth-context.js';
import { generateThemeContext } from '../generators/contexts/theme-context.js';
import { generateNotificationContext } from '../generators/contexts/notification-context.js';
import { generateProtectedRoute } from '../generators/components/protected-route.js';
import { generateAppLayout } from '../generators/components/app-layout.js';
import { generateButton } from '../generators/components/ui/button.js';
import { generateInput } from '../generators/components/ui/input.js';
import { generateLabel } from '../generators/components/ui/label.js';
import { generateCard } from '../generators/components/ui/card.js';
import { generateTabs } from '../generators/components/ui/tabs.js';
import { generateLoginPage } from '../generators/pages/login-page.js';
import { generateDashboardPage } from '../generators/pages/dashboard-page.js';
import { generateGlobalCss } from '../generators/styles/global-css.js';
import { generateI18nConfig } from '../generators/i18n/config.js';
import { generateEnLocale, generateEsLocale } from '../generators/i18n/locales.js';
import { generateLanguageSwitcher } from '../generators/components/language-switcher.js';
import { generateTestsSetup } from '../generators/tests/setup.js';
import { generateTestUtils } from '../generators/tests/test-utils.js';
import { generateHuskyPreCommit } from '../generators/husky/pre-commit.js';
import { generateHuskyCommitMsg } from '../generators/husky/commit-msg.js';

export async function commandNew(
  config: PromptResult,
  skipPrompts: boolean = false,
): Promise<void> {
  const projectPath = getProjectPath(config.projectName);
  const spinner = ora();

  try {
    // Check if directory already exists
    if (await fs.pathExists(projectPath)) {
      spinner.fail(pc.red(`Directory "${config.projectName}" already exists`));
      process.exit(1);
    }

    // Create project directory
    spinner.start('Creating project directory...');
    await ensureDir(projectPath);
    spinner.succeed('Project directory created');

    // Build full project configuration
    const projectConfig: ProjectConfig = {
      ...config,
      packageName: formatPackageName(config.projectName),
      timestamp: new Date().toISOString(),
      year: new Date().getFullYear().toString(),
    };

    // Create template context
    const templateContext: TemplateContext = {
      ...projectConfig,
    };

    // Create package.json
    spinner.start('Generating package.json...');
    const packageJson = generatePackageJson(templateContext);
    await writeFile(path.join(projectPath, 'package.json'), packageJson);
    spinner.succeed('package.json created');

    // Generate config files
    await generateConfigFiles(projectPath, templateContext, spinner);

    // Generate source files
    await generateSourceFiles(projectPath, templateContext, spinner);

    // Generate UI components (if Tailwind or UI selected)
    if (templateContext.useTailwind || templateContext.useUI) {
      await generateUIComponents(projectPath, templateContext, spinner);
    }

    // Generate pages
    await generatePages(projectPath, templateContext, spinner);

    // Generate test files
    if (templateContext.includeTesting) {
      await generateTestFiles(projectPath, templateContext, spinner);
    }

    // Generate git hooks (if Husky selected)
    if (templateContext.useHusky) {
      await generateGitHooks(projectPath, templateContext, spinner);
    }

    // Initialize git
    spinner.start('Initializing git repository...');
    try {
      execSync('git init', { cwd: projectPath, stdio: 'ignore' });
      spinner.succeed('Git repository initialized');
    } catch {
      spinner.warn('Git initialization failed (git may not be installed)');
    }

    // Install dependencies
    spinner.start('Installing dependencies...');
    try {
      execSync('bun install', { cwd: projectPath, stdio: 'ignore' });
      spinner.succeed('Dependencies installed');
    } catch {
      spinner.warn('Dependency installation failed. Run "bun install" manually.');
    }

    // Setup husky
    if (templateContext.useHusky) {
      spinner.start('Setting up git hooks...');
      try {
        execSync('bun run prepare', { cwd: projectPath, stdio: 'ignore' });
        spinner.succeed('Git hooks configured');
      } catch {
        spinner.warn('Husky setup failed. Run "bun run prepare" manually.');
      }
    }

    // Print success message
    console.log(pc.green(`\n  Success! Created "${config.projectName}"`));
    console.log(pc.cyan('\n  Next steps:\n'));
    console.log(pc.gray(`    cd ${config.projectName}`));
    console.log(pc.gray('    bun dev'));
    console.log();
  } catch (error) {
    spinner.fail('Project creation failed');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}

async function generateConfigFiles(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating config files...');

  const files: Array<[string, string]> = [
    ['index.html', generateIndexHtml(context)],
    ['vite.config.ts', generateViteConfig(context)],
    ['tsconfig.json', generateTsconfig(context)],
    ['tsconfig.app.json', generateTsconfigApp(context)],
    ['tsconfig.node.json', generateTsconfigNode(context)],
    ['src/vite-env.d.ts', generateViteEnvDts(context)],
    ['.gitignore', generateGitignore(context)],
  ];

  if (context.useTailwind) {
    files.push(['tailwind.config.js', generateTailwindConfig(context)]);
    files.push(['postcss.config.js', generatePostcssConfig(context)]);
  }

  if (context.useTypescript) {
    files.push(['eslint.config.js', generateEslintConfig(context)]);
    files.push(['.prettierrc', generatePrettierConfig(context)]);
  }

  if (context.includeTesting) {
    files.push(['vitest.config.ts', generateVitestConfig(context)]);
    files.push(['tsconfig.test.json', generateTsconfigTest(context)]);
  }

  if (context.useCommitlint) {
    files.push(['commitlint.config.js', generateCommitlintConfig(context)]);
  }

  if (context.useGitCliff) {
    files.push(['cliff.toml', generateCliffToml(context)]);
  }

  if (context.includeAuth || context.useQuery) {
    files.push(['.env.example', generateEnvExample(context)]);
  }

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
  }

  spinner.succeed('Config files generated');
}

async function generateSourceFiles(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating source files...');

  await ensureDir(path.join(projectPath, 'src/lib'));
  await ensureDir(path.join(projectPath, 'src/contexts'));
  await ensureDir(path.join(projectPath, 'src/components'));
  await ensureDir(path.join(projectPath, 'src/styles'));

  const files: Array<[string, string]> = [
    ['src/main.tsx', generateMainTsx(context)],
    ['src/App.tsx', generateAppTsx(context)],
  ];

  if (context.useTailwind || context.useUI) {
    files.push(['src/lib/utils.ts', generateUtilsTs(context)]);
    files.push(['src/contexts/ThemeContext.tsx', generateThemeContext(context)]);
    files.push(['src/components/AppLayout.tsx', generateAppLayout(context)]);
    files.push(['src/styles/globals.css', generateGlobalCss(context)]);
  }

  if (context.includeAuth) {
    files.push(['src/lib/api.ts', generateApiTs(context)]);
    files.push(['src/lib/constants.ts', generateConstantsTs(context)]);
    files.push(['src/contexts/AuthContext.tsx', generateAuthContext(context)]);
    files.push(['src/contexts/NotificationContext.tsx', generateNotificationContext(context)]);
    files.push(['src/components/ProtectedRoute.tsx', generateProtectedRoute(context)]);
  }

  if (context.useI18n) {
    await ensureDir(path.join(projectPath, 'src/locales/en'));
    await ensureDir(path.join(projectPath, 'src/locales/es'));
    files.push(['src/lib/i18n.ts', generateI18nConfig(context)]);
    files.push(['src/locales/en/common.json', generateEnLocale(context)]);
    files.push(['src/locales/es/common.json', generateEsLocale(context)]);
    files.push(['src/components/LanguageSwitcher.tsx', generateLanguageSwitcher(context)]);
  }

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
  }

  spinner.succeed('Source files generated');
}

async function generateUIComponents(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating UI components...');

  await ensureDir(path.join(projectPath, 'src/components/ui'));

  const files: Array<[string, string]> = [
    ['src/components/ui/button.tsx', generateButton(context)],
    ['src/components/ui/input.tsx', generateInput(context)],
    ['src/components/ui/label.tsx', generateLabel(context)],
  ];

  // Card and Tabs are generated when UI is included
  if (context.useUI) {
    files.push(
      ['src/components/ui/card.tsx', generateCard(context)],
      ['src/components/ui/tabs.tsx', generateTabs(context)],
    );
  }

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
  }

  spinner.succeed('UI components generated');
}

async function generatePages(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating pages...');

  await ensureDir(path.join(projectPath, 'src/pages'));

  const files: Array<[string, string]> = [];

  if (context.includeAuth && context.includeLogin) {
    files.push(['src/pages/LoginPage.tsx', generateLoginPage(context)]);
  }

  if (context.includeDashboard) {
    files.push(['src/pages/DashboardPage.tsx', generateDashboardPage(context)]);
  }

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
  }

  spinner.succeed(`${files.length} page(s) generated`);
}

async function generateTestFiles(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating test files...');

  await ensureDir(path.join(projectPath, 'tests'));

  const files: Array<[string, string]> = [
    ['tests/setup.ts', generateTestsSetup(context)],
    ['tests/test-utils.tsx', generateTestUtils(context)],
  ];

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
  }

  spinner.succeed('Test files generated');
}

async function generateGitHooks(
  projectPath: string,
  context: TemplateContext,
  spinner: Ora,
): Promise<void> {
  spinner.start('Generating git hooks...');

  await ensureDir(path.join(projectPath, '.husky'));

  const files: Array<[string, string]> = [['.husky/pre-commit', generateHuskyPreCommit(context)]];

  if (context.useCommitlint) {
    files.push(['.husky/commit-msg', generateHuskyCommitMsg(context)]);
  }

  for (const [filePath, content] of files) {
    await writeFile(path.join(projectPath, filePath), content);
    // Make hooks executable
    await fs.chmod(path.join(projectPath, filePath), 0o755);
  }

  spinner.succeed('Git hooks generated');
}

// Helper functions for tsconfig variants
function generateTsconfigApp(context: TemplateContext): string {
  return `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "types": ["vite/client"${context.includeTesting ? ', "vitest/globals"' : ''}],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",${context.useI18n ? '\n    "resolveJsonModule": true,' : ''}

    /* Path Aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"${context.includeTesting ? ', "tests"' : ''}]
}
`;
}

function generateTsconfigNode(context: TemplateContext): string {
  return `{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" }
  ]
}
`;
}

function generateTsconfigTest(context: TemplateContext): string {
  return `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["tests"]
}
`;
}
