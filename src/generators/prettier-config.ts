import type { TemplateContext } from '../utils/templates.js';

export function generatePrettierConfig(context: TemplateContext): string {
  return `{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
`;
}
