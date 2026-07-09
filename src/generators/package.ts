import type { TemplateContext } from '../utils/templates.js';
import { getDependencies, getDevDependencies, getScripts } from '../utils/config.js';

export function generatePackageJson(context: TemplateContext): string {
  const dependencies = getDependencies(context);
  const devDependencies = getDevDependencies(context);
  const scripts = getScripts(context);

  // Convert dependency arrays to objects
  const depsObj: Record<string, string> = {};
  for (const dep of dependencies) {
    const match = dep.match(/^(@?[^@]+)@(.+)/);
    if (match) {
      depsObj[match[1]] = match[2];
    }
  }

  const devDepsObj: Record<string, string> = {};
  for (const dep of devDependencies) {
    const match = dep.match(/^(@?[^@]+)@(.+)/);
    if (match) {
      devDepsObj[match[1]] = match[2];
    }
  }

  return JSON.stringify(
    {
      name: context.packageName,
      version: '0.1.0',
      description: context.description,
      type: 'module',
      scripts,
      dependencies: depsObj,
      devDependencies: devDepsObj,
      overrides:
        context.useRouter || context.useQuery || context.includeAuth
          ? {
              vite: 'npm:rolldown-vite@7.2.5',
              jsdom: '26.1.0',
            }
          : undefined,
      'lint-staged': context.useLintStaged
        ? {
            '*.{js,jsx,ts,tsx}': ['prettier --write', 'eslint --fix'],
          }
        : undefined,
    },
    null,
    2,
  );
}
