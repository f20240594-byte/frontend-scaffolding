import p from 'prompts';
import pc from 'picocolors';
import validateNpmName from 'validate-npm-package-name';

export type PromptResult = {
  projectName: string;
  description: string;
  author: string;
  preset?: 'minimal' | 'standard' | 'full';
  // Core features
  useTypescript: boolean;
  useTailwind: boolean;
  useRouter: boolean;
  useQuery: boolean;
  // UI components
  useUI: boolean;
  // Auth features
  includeAuth: boolean;
  includeLogin: boolean;
  // Dashboard
  includeDashboard: boolean;
  dashboardRoles: string[];
  // i18n
  useI18n: boolean;
  // Testing
  includeTesting: boolean;
  // Dev tools
  useHusky: boolean;
  useCommitlint: boolean;
  useLintStaged: boolean;
  useGitCliff: boolean;
  useKnip: boolean;
};

/**
 * Get default configuration based on preset
 */
export function getDefaultConfig(
  preset: 'minimal' | 'standard' | 'full' = 'standard',
  projectName: string = 'my-app',
): PromptResult {
  const baseConfig = {
    projectName,
    description: 'A modern frontend application',
    author: '',
    // All new fields with defaults
    useRouter: false,
    useQuery: false,
    useUI: false,
    includeAuth: false,
    includeLogin: false,
    includeDashboard: false,
    dashboardRoles: [] as string[],
    useI18n: false,
    includeTesting: false,
    useHusky: false,
    useCommitlint: false,
    useLintStaged: false,
    useGitCliff: false,
    useKnip: false,
  };

  switch (preset) {
    case 'minimal':
      return {
        ...baseConfig,
        useTypescript: false,
        useTailwind: false,
      };
    case 'standard':
      return {
        ...baseConfig,
        useTypescript: true,
        useTailwind: true,
        useRouter: true,
        useQuery: true,
        useUI: true,
        includeDashboard: true,
        dashboardRoles: ['admin', 'user'],
        includeTesting: true,
      };
    case 'full':
      return {
        ...baseConfig,
        useTypescript: true,
        useTailwind: true,
        useRouter: true,
        useQuery: true,
        useUI: true,
        includeAuth: true,
        includeLogin: true,
        includeDashboard: true,
        dashboardRoles: ['admin', 'user', 'moderator'],
        useI18n: true,
        includeTesting: true,
        useHusky: true,
        useCommitlint: true,
        useLintStaged: true,
        useGitCliff: true,
        useKnip: true,
      };
    default:
      throw new Error(`Unknown preset: ${preset}`);
  }
}

/**
 * Validate project name
 */
export function isValidProjectName(name: string): boolean {
  const validation = validateNpmName(name);
  return validation.validForNewPackages && !/[A-Z]/.test(name);
}

/**
 * Prompt user for project configuration
 */
export async function promptForProject(presetArg?: string): Promise<PromptResult> {
  console.log(pc.cyan('\n  Welcome to SFS - Simple Frontend Scaffolder\n'));

  // Step 1: Choose preset or customize
  const { customize } = await p({
    type: 'confirm',
    name: 'customize',
    message: 'Customize features? (no = use preset)',
    initial: false,
  });

  let config: PromptResult;

  if (!customize) {
    // Use preset
    const { preset } = await p({
      type: 'select',
      name: 'preset',
      message: 'Select a preset:',
      choices: [
        { title: 'Minimal - Vite + React only', value: 'minimal' },
        {
          title: 'Standard - + TypeScript, Tailwind, Router, Query, UI, Testing',
          value: 'standard',
        },
        { title: 'Full - + Auth, i18n, Dev Tools (Husky, commitlint, etc)', value: 'full' },
      ],
      initial: 1,
    });
    config = getDefaultConfig(preset);
  } else {
    // Custom configuration
    config = await promptCustomConfig();
  }

  // Get project details
  const { projectName } = await p({
    type: 'text',
    name: 'projectName',
    message: 'Project name:',
    validate: (name: string) => {
      if (!name || name.trim().length === 0) {
        return 'Project name is required';
      }
      if (!isValidProjectName(name)) {
        return 'Project name must be lowercase and contain only letters, numbers, and hyphens';
      }
      return true;
    },
  });

  const { description } = await p({
    type: 'text',
    name: 'description',
    message: 'Description:',
    initial: 'A modern frontend application',
  });

  const { author } = await p({
    type: 'text',
    name: 'author',
    message: 'Author:',
    initial: '',
  });

  config.projectName = projectName.trim();
  config.description = description.trim();
  config.author = author.trim();

  return config;
}

/**
 * Prompt for custom configuration
 */
async function promptCustomConfig(): Promise<PromptResult> {
  console.log(pc.cyan('\n  Configure your project features:\n'));

  // Core features
  const coreFeatures = await p([
    {
      type: 'confirm',
      name: 'useTypescript',
      message: 'Use TypeScript?',
      initial: true,
    },
    {
      type: 'confirm',
      name: 'useTailwind',
      message: 'Use Tailwind CSS?',
      initial: true,
    },
    {
      type: 'confirm',
      name: 'useRouter',
      message: 'Add React Router?',
      initial: true,
    },
    {
      type: 'confirm',
      name: 'useQuery',
      message: 'Add TanStack Query?',
      initial: true,
    },
    {
      type: 'confirm',
      name: 'useUI',
      message: 'Add UI components (Radix UI + shadcn-style)?',
      initial: true,
    },
  ]);

  // Auth
  const { includeAuth } = await p({
    type: 'confirm',
    name: 'includeAuth',
    message: 'Include authentication system?',
    initial: false,
  });

  let includeLogin = false;
  if (includeAuth) {
    const result = await p({
      type: 'confirm',
      name: 'includeLogin',
      message: 'Include login/register pages?',
      initial: true,
    });
    includeLogin = result.includeLogin;
  }

  // Dashboard
  const { includeDashboard } = await p({
    type: 'confirm',
    name: 'includeDashboard',
    message: 'Include dashboard page?',
    initial: false,
  });

  let dashboardRoles: string[] = [];
  if (includeDashboard) {
    const { includeRbac } = await p({
      type: 'confirm',
      name: 'includeRbac',
      message: 'Include RBAC (Role-Based Access Control)?',
      initial: false,
    });

    if (includeRbac) {
      const result = await p({
        type: 'multiselect',
        name: 'roles',
        message: 'Select dashboard roles:',
        choices: [
          { title: 'Admin', value: 'admin', selected: true },
          { title: 'User', value: 'user', selected: true },
          { title: 'Moderator', value: 'moderator', selected: false },
          { title: 'Guest', value: 'guest', selected: false },
        ],
      });
      dashboardRoles = result.roles;
    } else {
      dashboardRoles = ['admin'];
    }
  }

  // i18n
  const { useI18n } = await p({
    type: 'confirm',
    name: 'useI18n',
    message: 'Add i18n (react-i18next)?',
    initial: false,
  });

  // Testing
  const { includeTesting } = await p({
    type: 'confirm',
    name: 'includeTesting',
    message: 'Include testing (Vitest + coverage)?',
    initial: true,
  });

  // Dev tools (only prompt if testing or other dev features are enabled)
  const { useDevTools } = await p({
    type: 'confirm',
    name: 'useDevTools',
    message: 'Add development tools?',
    initial: false,
  });

  let useHusky = false;
  let useCommitlint = false;
  let useLintStaged = false;
  let useGitCliff = false;
  let useKnip = false;

  if (useDevTools) {
    const devTools = await p([
      {
        type: 'confirm',
        name: 'useHusky',
        message: '  Add Husky (git hooks)?',
        initial: true,
      },
      {
        type: 'confirm',
        name: 'useCommitlint',
        message: '  Add commitlint (commit message linting)?',
        initial: true,
      },
      {
        type: 'confirm',
        name: 'useLintStaged',
        message: '  Add lint-staged (pre-commit formatting)?',
        initial: true,
      },
      {
        type: 'confirm',
        name: 'useGitCliff',
        message: '  Add git-cliff (changelog generation)?',
        initial: true,
      },
      {
        type: 'confirm',
        name: 'useKnip',
        message: '  Add knip (unused code detection)?',
        initial: true,
      },
    ]);
    useHusky = devTools.useHusky;
    useCommitlint = devTools.useCommitlint;
    useLintStaged = devTools.useLintStaged;
    useGitCliff = devTools.useGitCliff;
    useKnip = devTools.useKnip;
  }

  return {
    projectName: '',
    description: '',
    author: '',
    useTypescript: coreFeatures.useTypescript,
    useTailwind: coreFeatures.useTailwind,
    useRouter: coreFeatures.useRouter,
    useQuery: coreFeatures.useQuery,
    useUI: coreFeatures.useUI,
    includeAuth,
    includeLogin,
    includeDashboard,
    dashboardRoles,
    useI18n,
    includeTesting,
    useHusky,
    useCommitlint,
    useLintStaged,
    useGitCliff,
    useKnip,
  };
}

/**
 * Prompt for dashboard roles when running make:dashboard
 */
export async function promptForDashboardRoles(): Promise<string[]> {
  const { includeRbac } = await p({
    type: 'confirm',
    name: 'includeRbac',
    message: 'Include RBAC (Role-Based Access Control)?',
    initial: false,
  });

  if (!includeRbac) {
    return ['admin'];
  }

  const { roles } = await p({
    type: 'multiselect',
    name: 'roles',
    message: 'Select dashboard roles:',
    choices: [
      { title: 'Admin', value: 'admin', selected: true },
      { title: 'User', value: 'user', selected: true },
      { title: 'Moderator', value: 'moderator', selected: false },
      { title: 'Guest', value: 'guest', selected: false },
    ],
  });
  return roles ?? ['admin', 'user'];
}
