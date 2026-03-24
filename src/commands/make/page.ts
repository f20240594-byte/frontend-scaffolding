import path from 'node:path';
import pc from 'picocolors';
import ora from 'ora';
import fs from 'fs-extra';

export async function commandMakePage(
  name: string,
  projectPath: string = process.cwd()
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

    // Capitalize first letter for component name
    const componentName = name.charAt(0).toUpperCase() + name.slice(1);
    const fileName = name.endsWith('Page') ? name : `${name}Page`;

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

    await fs.writeFile(
      path.join(projectPath, `src/pages/${fileName}.tsx`),
      pageContent
    );

    spinner.succeed(`${fileName} generated`);
    console.log(pc.green(`  ✓ ${fileName} created`));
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
