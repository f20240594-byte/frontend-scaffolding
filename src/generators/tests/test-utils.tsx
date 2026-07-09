import type { TemplateContext } from '../../utils/templates.js';

export function generateTestUtils(context: TemplateContext): string {
  return `import { render } from '@testing-library/react';

export function renderWithProviders(ui: React.ReactElement) {
  return render(ui);
}
`;
}
