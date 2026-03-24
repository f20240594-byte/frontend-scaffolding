import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';

export async function commandTemplatesInit(projectPath: string = process.cwd()): Promise<void> {
  const spinner = ora();

  try {
    const templatesDir = path.join(projectPath, '.sfs/templates');

    spinner.start('Initializing custom templates...');

    // Create template directories
    await fs.ensureDir(path.join(templatesDir, 'components'));
    await fs.ensureDir(path.join(templatesDir, 'pages'));
    await fs.ensureDir(path.join(templatesDir, 'configs'));

    // Create README
    const readmeContent = `# Custom Templates

This directory contains custom templates for SFS. Templates in this directory
override the built-in templates when running \`sfs make:*\` commands.

## Structure

- \`components/\` - Custom component templates
- \`pages/\` - Custom page templates
- \`configs/\` - Custom config file templates

## Usage

1. Create a new template file (e.g., \`components/MyComponent.hbs\`)
2. Use Handlebars syntax with available variables:
   - \`{{projectName}}\` - Project name
   - \`{{packageName}}\` - npm package name
   - \`{{componentName}}\` - Component name
   - \`{{timestamp}}\` - Current timestamp
   - \`{{year}}\` - Current year

## Example Template

\`\`\`handlebars
// .sfs/templates/components/MyComponent.hbs
import type { ReactNode } from 'react';

interface {{componentName}}Props {
  children?: ReactNode;
}

export function {{componentName}}({ children }: {{componentName}}Props) {
  return <div className="p-4">{children}</div>;
}
\`\`\`

Then generate with: \`sfs make:component MyComponent\`
`;

    await fs.writeFile(path.join(templatesDir, 'README.md'), readmeContent);
    await fs.writeFile(path.join(templatesDir, '.gitkeep'), '');

    spinner.succeed('Custom templates initialized');
    console.log(pc.green('  ✓ .sfs/templates/ created'));
    console.log(pc.cyan('\n  Add your custom templates to override built-in ones'));
  } catch (error) {
    spinner.fail('Failed to initialize templates');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}
