import type { TemplateContext } from '../utils/templates.js';

export function generateTsconfig(context: TemplateContext): string {
  return `{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    ${context.includeTesting ? '{ "path": "./tsconfig.test.json" },' : ''}
    { "path": "./tsconfig.node.json" }
  ]
}
`;
}
