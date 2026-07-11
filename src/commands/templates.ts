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

Templates in this directory override SFS's built-in output when running
\`sfs make:*\` commands. A template is a Handlebars (\`.hbs\`) file placed in the
category folder that matches the command.

## Which command reads which template

| Command                    | Category      | Template file (first match wins)          |
| -------------------------- | ------------- | ----------------------------------------- |
| \`sfs make:page <name>\`     | \`pages/\`      | \`<Name>Page.hbs\`, \`<Name>.hbs\`, \`page.hbs\` |
| \`sfs make:login\`           | \`pages/\`      | \`LoginPage.hbs\`, \`login.hbs\`               |
| \`sfs make:dashboard\`       | \`pages/\`      | \`DashboardPage.hbs\`, \`dashboard.hbs\`        |
| \`sfs make:auth\`            | \`components/\` | \`AuthContext.hbs\`                           |

If no matching template exists, the built-in output is used unchanged.

## Available variables

- \`{{projectName}}\` - Project name
- \`{{packageName}}\` - npm package name
- \`{{componentName}}\` - Component name (make:page)
- \`{{pageName}}\` / \`{{fileName}}\` - Page name and output file base (make:page)
- \`{{timestamp}}\` - Current timestamp
- \`{{year}}\` - Current year

## Example

A generic override applied to every generated page:

\`\`\`handlebars
{{! .sfs/templates/pages/page.hbs }}
import { useNavigate } from 'react-router-dom';

export default function {{componentName}}() {
  const navigate = useNavigate();
  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">{{componentName}}</h1>
    </div>
  );
}
\`\`\`

Then generate with: \`sfs make:page about\`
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
