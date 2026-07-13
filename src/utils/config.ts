import type { PromptResult } from './prompts.js';

export interface ProjectConfig extends PromptResult {
  packageName: string;
  timestamp: string;
  year: string;
}

/**
 * Get dependencies based on selected features
 */
export function getDependencies(config: ProjectConfig): string[] {
  const deps: string[] = ['react@^19.2.0', 'react-dom@^19.2.0'];

  if (config.useRouter) deps.push('react-router-dom@^7.13.0');
  if (config.useQuery) deps.push('@tanstack/react-query@^5.90.20');
  if (config.useZustand) deps.push('zustand@^5.0.8');
  if (config.includeAuth || config.useQuery) deps.push('axios@^1.13.3');

  // UI components
  if (config.useUI) {
    deps.push(
      '@radix-ui/react-dialog@^1.1.15',
      '@radix-ui/react-dropdown-menu@^2.1.16',
      '@radix-ui/react-switch@^1.2.6',
      'lucide-react@^0.563.0',
      'class-variance-authority@^0.7.1',
      'clsx@^2.1.1',
      'tailwind-merge@^3.4.0',
      'zod@^4.3.6',
    );
  }

  // i18n
  if (config.useI18n) {
    deps.push(
      'i18next@^25.8.13',
      'i18next-browser-languagedetector@^8.2.1',
      'react-i18next@^16.5.4',
    );
  }

  return deps;
}

/**
 * Get devDependencies based on selected features
 */
export function getDevDependencies(config: ProjectConfig): string[] {
  const deps: string[] = [];

  // Always needed for TS projects
  if (config.useTypescript) {
    deps.push(
      '@types/react@^19.2.5',
      '@types/react-dom@^19.2.3',
      '@types/node@^25.1.0',
      'typescript@^5.9.3',
    );
  }

  // Build
  deps.push('@vitejs/plugin-react@^5.1.1', 'vite@npm:rolldown-vite@7.2.5');

  // Tailwind
  if (config.useTailwind) {
    deps.push(
      'tailwindcss@^3',
      'postcss@^8.5.6',
      'autoprefixer@^10.4.23',
      'tailwindcss-animate@^1.0.7',
    );
  }

  // Linting
  if (config.useTypescript) {
    deps.push(
      'eslint@^9.39.1',
      '@eslint/js@^9.39.1',
      'eslint-plugin-react-hooks@^7.0.1',
      'eslint-plugin-react-refresh@^0.4.24',
      'typescript-eslint@^8.46.4',
      'globals@^16.5.0',
      'prettier@^3.8.1',
    );
  }

  // Testing
  if (config.includeTesting) {
    deps.push(
      '@vitest/coverage-v8@^4.0.18',
      'vitest@^4.0.18',
      '@testing-library/react@^16.3.2',
      '@testing-library/jest-dom@^6.9.1',
      '@testing-library/user-event@^14.6.1',
      'jsdom@26.1.0',
    );
  }

  // Dev tools
  if (config.useCommitlint) {
    deps.push('@commitlint/cli@^20.4.3', '@commitlint/config-conventional@^20.4.3');
  }
  if (config.useHusky) {
    deps.push('husky@^9.1.7');
  }
  if (config.useLintStaged) {
    deps.push('lint-staged@^16.2.7');
  }
  if (config.useGitCliff) {
    deps.push('git-cliff@^2.12.0');
  }
  if (config.useKnip) {
    deps.push('knip@^5.82.1');
  }

  return deps;
}

/**
 * Get scripts based on selected features
 */
export function getScripts(config: ProjectConfig): Record<string, string> {
  const scripts: Record<string, string> = {
    dev: 'vite',
    build: 'vite build',
    preview: 'vite preview',
  };

  if (config.useTypescript) {
    scripts.typecheck = 'tsc -b --noEmit';
  }

  if (config.includeTesting) {
    scripts.test = 'vitest';
    scripts['test:run'] = 'vitest run --passWithNoTests';
    scripts['test:coverage'] = 'vitest run --passWithNoTests --coverage';
  }

  if (config.useTypescript) {
    scripts.lint = 'eslint .';
  }

  if (config.useHusky) {
    scripts.prepare = 'husky';
  }

  if (config.useGitCliff) {
    scripts.changelog = 'git-cliff -o CHANGELOG.md';
  }

  if (config.useKnip) {
    scripts.knip = 'knip --no-exit-code';
  }

  return scripts;
}
