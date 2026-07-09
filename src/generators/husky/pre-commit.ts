import type { TemplateContext } from '../../utils/templates.js';

export function generateHuskyPreCommit(context: TemplateContext): string {
  return `#!/usr/bin/env sh
set -e

# Run formatting on staged files
npx lint-staged

# Run tests
npm run test:run

# Run coverage with minimum threshold enforcement
npm run test:coverage

# Check for unused files, dependencies, and exports
npm run knip

# Run type check and build
npm run build
`;
}
