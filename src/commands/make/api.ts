import path from 'node:path';
import fs from 'fs-extra';
import ora from 'ora';
import pc from 'picocolors';

import { generateApiResource } from '../../generators/api-resource.js';

export async function commandMakeApi(
  resource: string,
  projectPath: string = process.cwd(),
): Promise<void> {
  const spinner = ora();

  try {
    if (!resource) {
      spinner.fail(pc.red('Resource name is required'));
      console.log(pc.cyan('  Usage: sfs make:api <resource>'));
      process.exit(1);
    }

    const pkgPath = path.join(projectPath, 'package.json');

    if (!(await fs.pathExists(pkgPath))) {
      spinner.fail(pc.red('Not a valid project directory'));
      process.exit(1);
    }

    const resourceName =
      resource.charAt(0).toUpperCase() + resource.slice(1);

    spinner.start(`Generating ${resource}-api.ts...`);

    await fs.ensureDir(path.join(projectPath, 'src/lib'));

const filePath = path.join(
  projectPath,
  `src/lib/${resource}-api.ts`,
);

if (await fs.pathExists(filePath)) {
  spinner.fail(`${resource}-api.ts already exists`);
  process.exit(1);
}

await fs.writeFile(
  filePath,
  generateApiResource(resourceName),
);

    spinner.succeed(`${resource}-api.ts generated`);

    console.log(pc.green(`  ✓ src/lib/${resource}-api.ts created`));
  } catch (error) {
    spinner.fail('Failed to generate API module');

    if (error instanceof Error) {
      console.error(pc.red(error.message));
    }

    process.exit(1);
  }
}