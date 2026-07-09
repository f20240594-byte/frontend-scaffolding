import type { TemplateContext } from '../../utils/templates.js';

export function generateTestsSetup(context: TemplateContext): string {
  return `import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

afterEach(() => {
  cleanup();
});
`;
}
