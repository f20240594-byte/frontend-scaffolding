import type { TemplateContext } from '../../utils/templates.js';

export function generateHuskyCommitMsg(context: TemplateContext): string {
  return `#!/usr/bin/env sh
set -e

# Run commitlint to validate commit message
npx --no -- commitlint --edit $1
`;
}
