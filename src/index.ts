#!/usr/bin/env bun
import cac from 'cac';
import { checkRuntimeVersion } from './utils/runtime-check.js';
import pc from 'picocolors';
import { promptForProject, getDefaultConfig } from './utils/prompts.js';
import { commandNew } from './commands/new.js';
import { commandMakeAuth } from './commands/make/auth.js';
import { commandMakeLogin } from './commands/make/login.js';
import { commandMakeDashboard } from './commands/make/dashboard.js';
import { commandMakePage } from './commands/make/page.js';
import { commandList } from './commands/list.js';
import { commandTemplatesInit } from './commands/templates.js';
import { commandConfig } from './commands/config.js';
import { loadUserConfig } from './utils/user-config.js';

checkRuntimeVersion();

const cli = cac('sfs');

cli.version('0.1.0').help();

// sfs new <project-name>
cli
  .command('[project-name]', 'Create a new project')
  .option('-p, --preset <preset>', 'Project preset (minimal|standard|full)')
  .option('--dry-run', 'Preview the files that would be generated without writing anything')
  .option('-v, --verbose', 'Print every file written and command executed')
  .action(
    async (
      projectName: string | undefined,
      options: { preset?: string; dryRun?: boolean; verbose?: boolean },
    ) => {
      const config = await promptForProject(options.preset);
      await commandNew(config, false, { dryRun: options.dryRun, verbose: options.verbose });
    },
  );

// sfs new:explicit <project-name>
cli
  .command('new <project-name>', 'Create a new project')
  .option('-p, --preset <preset>', 'Project preset (minimal|standard|full)')
  .option('-y, --yes', 'Use defaults for all prompts')
  .option('--dry-run', 'Preview the files that would be generated without writing anything')
  .option('-v, --verbose', 'Print every file written and command executed')
  .action(
    async (
      projectName: string,
      options: { preset?: string; yes?: boolean; dryRun?: boolean; verbose?: boolean },
    ) => {
      const preset = (options.preset || loadUserConfig().preset || 'standard') as
        'minimal' | 'standard' | 'full';
      const config = options.yes
        ? getDefaultConfig(preset, projectName)
        : await promptForProject(options.preset);
      // Override project name from argument
      config.projectName = projectName;
      await commandNew(config, options.yes, { dryRun: options.dryRun, verbose: options.verbose });
    },
  );

// sfs make:auth
cli.command('make:auth', 'Generate authentication system').action(async () => {
  await commandMakeAuth();
});

// sfs make:login
cli.command('make:login', 'Generate login page').action(async () => {
  await commandMakeLogin();
});

// sfs make:dashboard
cli
  .command('make:dashboard', 'Generate dashboard page')
  .option('-r, --roles <roles>', 'Dashboard roles (comma-separated)')
  .action(async (_, options: { roles?: string }) => {
    const roles = options.roles ? options.roles.split(',') : undefined;
    await commandMakeDashboard(roles);
  });

// sfs make:page <name>
cli.command('make:page <name>', 'Generate a new page').action(async (name: string) => {
  await commandMakePage(name);
});

// sfs list
cli.command('list', 'List available generators').action(() => {
  commandList();
});

// sfs templates:init
cli.command('templates:init', 'Initialize custom templates').action(async () => {
  await commandTemplatesInit();
});

// sfs config [action] [key] [value]
cli
  .command('config [action] [key] [value]', 'Manage persistent default preferences (~/.sfsrc)')
  .action(async (action?: string, key?: string, value?: string) => {
    await commandConfig(action, key, value);
  });

cli.parse();

// Show help if no command provided
if (!cli.matchedCommand) {
  cli.outputHelp();
}
