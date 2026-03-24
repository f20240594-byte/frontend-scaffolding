import type { TemplateContext } from '../utils/templates.js';

export function generatePostcssConfig(context: TemplateContext): string {
  return `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;
}
