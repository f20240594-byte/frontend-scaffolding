import type { TemplateContext } from '../utils/templates.js';

export function generateViteEnvDts(context: TemplateContext): string {
  return `/// <reference types="vite/client" />
`;
}
