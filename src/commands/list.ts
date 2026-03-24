import pc from 'picocolors';

export function commandList(): void {
  console.log(pc.cyan('\n  Available Generators:\n'));
  console.log(pc.white('  sfs make:auth          - Generate authentication system'));
  console.log(pc.white('  sfs make:login         - Generate login page'));
  console.log(pc.white('  sfs make:dashboard     - Generate dashboard page'));
  console.log(pc.white('  sfs make:page <name>   - Generate a new page'));
  console.log();
}
