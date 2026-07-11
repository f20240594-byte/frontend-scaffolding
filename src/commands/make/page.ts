import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';
import { resolveTemplate } from '../../utils/overrides.js';
import type { TemplateContext } from '../../utils/templates.js';

export async function commandMakePage(
  name: string,
  projectPath: string = process.cwd(),
): Promise<void> {
  const spinner = ora();

  try {
    if (!name) {
      spinner.fail(pc.red('Page name is required'));
      console.log(pc.cyan('  Usage: sfs make:page <name>'));
      process.exit(1);
    }

    const pkgPath = path.join(projectPath, 'package.json');
    if (!(await fs.pathExists(pkgPath))) {
      spinner.fail(pc.red('Not a valid project directory'));
      process.exit(1);
    }

    const pkg = await fs.readJson(pkgPath);

    // Capitalize first letter for component name (React components are PascalCase)
    const componentName = name.charAt(0).toUpperCase() + name.slice(1);
    const fileName = componentName.endsWith('Page') ? componentName : `${componentName}Page`;

    spinner.start(`Generating ${fileName}...`);

    await fs.ensureDir(path.join(projectPath, 'src/pages'));

    const pageContent = `import { useNavigate } from 'react-router-dom';

export default function ${componentName}() {
  const navigate = useNavigate();

  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">${componentName}</h1>
      <p className="text-muted-foreground">
        This is the ${componentName} component.
      </p>
    </div>
  );
}
`;

    // Prefer a user override in .sfs/templates/pages/ over the built-in template.
    const context = {
      projectName: pkg.name || 'project',
      packageName: pkg.name,
      componentName,
      pageName: name,
      fileName,
      timestamp: new Date().toISOString(),
      year: new Date().getFullYear().toString(),
    } as TemplateContext;

    const { content, overridden, source } = await resolveTemplate(
      projectPath,
      'pages',
      [fileName, componentName, 'page'],
      context,
      pageContent,
    );

    await fs.writeFile(path.join(projectPath, `src/pages/${fileName}.tsx`), content);

    spinner.succeed(`${fileName} generated`);
    console.log(pc.green(`  ✓ ${fileName} created`));
    if (overridden && source) {
      console.log(pc.gray(`    (from custom template ${path.relative(projectPath, source)})`));
    }
    console.log(pc.cyan(`\n  Next: Add route to App.tsx:`));
    console.log(pc.gray(`    <Route path="/${name.toLowerCase()}" element={<${fileName} />} />`));
  } catch (error) {
    spinner.fail('Failed to generate page');
    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }
    process.exit(1);
  }
}
