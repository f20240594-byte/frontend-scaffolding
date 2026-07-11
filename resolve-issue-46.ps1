<#
Resolves GitLab issue #46 (dead code & cleanup, reported by knip) on
boilerplates/frontend-scaffolding.

What it does:
  1. Assigns issue #46 to chaitanyachalith
  2. Creates branch chaitanya-fix-issue-46 off dev
  3. Removes confirmed-dead exports from src/utils/files.ts,
     src/utils/templates.ts, src/utils/prompts.ts
  4. Deletes the dead src/presets/index.ts re-export shim
  5. Removes the 3 unused testing-library devDependencies from package.json
  6. Adds knip.json with ignoreDependencies for tools knip can't see through
  7. Runs bun install / lint / typecheck / knip / test as verification gates
  8. Commits, pushes, opens an MR into dev that closes #46, and merges it

USAGE:
    cd C:\Users\chait\frontend-scaffolding
    .\resolve-issue-46.ps1
#>

$ErrorActionPreference = "Stop"

# Anchor all file writes to the repo root regardless of what .NET's
# CurrentDirectory happens to be (a known PowerShell/[System.IO.File] mismatch).
$RepoRoot = (Get-Location).Path
if (-not (Test-Path (Join-Path $RepoRoot "package.json"))) {
    Write-Error "package.json not found in $RepoRoot - run this from the frontend-scaffolding repo root."
    exit 1
}

function Write-Utf8NoBom($RelativePath, $Content) {
    $FullPath = Join-Path $RepoRoot $RelativePath
    [System.IO.File]::WriteAllText($FullPath, $Content, (New-Object System.Text.UTF8Encoding $false))
}

function Invoke-Checked($Description) {
    if ($LASTEXITCODE -ne 0) { Write-Error "$Description failed (exit code $LASTEXITCODE)"; exit 1 }
}

if (-not (Get-Command glab -ErrorAction SilentlyContinue)) { Write-Error "glab CLI not found on PATH."; exit 1 }
if (-not (Get-Command bun -ErrorAction SilentlyContinue)) { Write-Error "bun not found on PATH."; exit 1 }

Write-Host "Step 1/8: Assigning issue #46 to chaitanyachalith..." -ForegroundColor Cyan
glab issue update 46 --assignee chaitanyachalith -R boilerplates/frontend-scaffolding

Write-Host "Step 2/8: Creating branch off dev..." -ForegroundColor Cyan
git fetch origin
Invoke-Checked "git fetch"
git checkout dev
Invoke-Checked "git checkout dev"
git pull origin dev
Invoke-Checked "git pull origin dev"

# Wipe any stale local branch from a previous attempt so we start clean off latest dev.
git branch -D chaitanya-fix-issue-46 2>$null
git checkout -b chaitanya-fix-issue-46
Invoke-Checked "git checkout -b chaitanya-fix-issue-46"

Write-Host "Step 3/8: Rewriting src/utils/files.ts..." -ForegroundColor Cyan
$filesTs = @'
import fs from 'fs-extra';
import path from 'node:path';

/**
 * Ensure directory exists, create if it doesn't
 */
export async function ensureDir(dirPath: string): Promise<void> {
  await fs.ensureDir(dirPath);
}

/**
 * Write file to disk, creating parent directories if needed
 */
export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.ensureFile(filePath);
  await fs.writeFile(filePath, content, 'utf-8');
}

/**
 * Format project name for npm package
 */
export function formatPackageName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

/**
 * Get project directory path
 */
export function getProjectPath(name: string, basePath: string = process.cwd()): string {
  return path.join(basePath, name);
}
'@
Write-Utf8NoBom "src/utils/files.ts" $filesTs

Write-Host "Step 4/8: Rewriting src/utils/templates.ts..." -ForegroundColor Cyan
$templatesTs = @'
import Handlebars from 'handlebars';
import type { ProjectConfig } from './config.js';

/**
 * Template context variables available in all templates
 */
export interface TemplateContext extends ProjectConfig {
  projectName: string;
  packageName: string;
  description: string;
  author: string;
  useTypescript: boolean;
  useTailwind: boolean;
  useI18n: boolean;
  includeAuth: boolean;
  includeLogin: boolean;
  includeDashboard: boolean;
  dashboardRoles: string[];
  useRouter: boolean;
  useQuery: boolean;
  useUI: boolean;
  includeTesting: boolean;
  useHusky: boolean;
  useCommitlint: boolean;
  useLintStaged: boolean;
  useGitCliff: boolean;
  useKnip: boolean;
  timestamp: string;
  year: string;
  // Additional variables for specific templates
  componentName?: string;
  pageName?: string;
  fileName?: string;
}

/**
 * Render a Handlebars template with the given context
 */
export function renderTemplate(template: string, context: TemplateContext): string {
  const compiledTemplate = Handlebars.compile(template, {
    strict: true,
    noEscape: true,
  });
  return compiledTemplate(context);
}

/**
 * Register custom Handlebars helpers
 */
function registerHelpers(): void {
  // Conditional helper for checking if value equals another
  Handlebars.registerHelper('eq', function (a: unknown, b: unknown): boolean {
    return a === b;
  });

  // Conditional helper for checking if value does not equal another
  Handlebars.registerHelper('ne', function (a: unknown, b: unknown): boolean {
    return a !== b;
  });

  // Conditional helper for AND
  Handlebars.registerHelper('and', function (...args: unknown[]): boolean {
    // Last argument is the options object
    const values = args.slice(0, -1);
    return values.every((v) => Boolean(v));
  });

  // Conditional helper for OR
  Handlebars.registerHelper('or', function (...args: unknown[]): boolean {
    // Last argument is the options object
    const values = args.slice(0, -1);
    return values.some((v) => Boolean(v));
  });

  // Join array helper
  Handlebars.registerHelper('join', function (array: unknown[], separator: string = ', '): string {
    return Array.isArray(array) ? array.join(separator) : '';
  });

  // Uppercase helper
  Handlebars.registerHelper('upper', function (str: string): string {
    return typeof str === 'string' ? str.toUpperCase() : '';
  });

  // Lowercase helper
  Handlebars.registerHelper('lower', function (str: string): string {
    return typeof str === 'string' ? str.toLowerCase() : '';
  });

  // Capitalize helper
  Handlebars.registerHelper('capitalize', function (str: string): string {
    return typeof str === 'string' ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  });

  // JSON stringify helper
  Handlebars.registerHelper('json', function (obj: unknown): string {
    return JSON.stringify(obj, null, 2);
  });

  // Pluralize helper
  Handlebars.registerHelper(
    'pluralize',
    function (count: number, singular: string, plural: string): string {
      return count === 1 ? singular : plural;
    },
  );
}

// Initialize helpers on import
registerHelpers();
'@
Write-Utf8NoBom "src/utils/templates.ts" $templatesTs

Write-Host "Step 5/8: Un-exporting isValidProjectName in src/utils/prompts.ts..." -ForegroundColor Cyan
$promptsContent = Get-Content -Raw (Join-Path $RepoRoot "src/utils/prompts.ts")
$promptsContent = $promptsContent -replace "export function isValidProjectName", "function isValidProjectName"
Write-Utf8NoBom "src/utils/prompts.ts" $promptsContent

Write-Host "Step 6/8: Removing dead src/presets/index.ts and unused test-lib deps..." -ForegroundColor Cyan
git rm -f (Join-Path $RepoRoot "src/presets/index.ts")

$pkgContent = Get-Content -Raw (Join-Path $RepoRoot "package.json")
$pkgContent = $pkgContent -replace '(?m)^\s*"@testing-library/jest-dom":\s*"[^"]*",\r?\n', ''
$pkgContent = $pkgContent -replace '(?m)^\s*"@testing-library/react":\s*"[^"]*",\r?\n', ''
$pkgContent = $pkgContent -replace '(?m)^\s*"@testing-library/user-event":\s*"[^"]*",\r?\n', ''
Write-Utf8NoBom "package.json" $pkgContent

$knipJson = @'
{
  "$schema": "https://unpkg.com/knip@5/schema.json",
  "entry": ["src/index.ts"],
  "project": ["src/**/*.ts", "src/**/*.tsx"],
  "ignore": ["templates/**", "dist/**"],
  "ignoreDependencies": [
    "eslint-plugin-react",
    "globals",
    "lint-staged",
    "@biomejs/biome",
    "oxlint"
  ]
}
'@
Write-Utf8NoBom "knip.json" $knipJson

Write-Host "Step 7/8: Verifying (install / lint / typecheck / knip / test)..." -ForegroundColor Cyan
bun install
if ($LASTEXITCODE -ne 0) { Write-Error "bun install failed"; exit 1 }
bun run lint
if ($LASTEXITCODE -ne 0) { Write-Error "lint failed - review output above before continuing"; exit 1 }
bun run typecheck
if ($LASTEXITCODE -ne 0) { Write-Error "typecheck failed - review output above before continuing"; exit 1 }
bun run knip
if ($LASTEXITCODE -ne 0) { Write-Error "knip still reports issues - review output above before continuing"; exit 1 }
bun run test
if ($LASTEXITCODE -ne 0) { Write-Error "tests failed - review output above before continuing"; exit 1 }

Write-Host "Step 8/8: Commit, push, open MR into dev, and merge..." -ForegroundColor Cyan
git add -A
Invoke-Checked "git add -A"
$commitMsgPath = [System.IO.Path]::GetTempFileName()
$commitMsg = @'
fix: remove dead code and unused test-lib deps flagged by knip

Removed unused exports copyFile, copyDir, fileExists, dirExists, and
createProjectStructure from src/utils/files.ts, un-exported
isValidProjectName in src/utils/prompts.ts, removed the dead
loadAndRenderTemplate helper (and its readFile import) plus un-exported
registerHelpers in src/utils/templates.ts, deleted the unused
src/presets/index.ts re-export shim, and removed the three
testing-library devDependencies that are only referenced as version
strings inside generated-project templates, not imported by SFS itself.
Added knip.json with documented ignores for tools knip can't see
through (eslint-plugin-react, globals, lint-staged, biome, oxlint).

bun run knip is now clean.

Closes #46
'@
[System.IO.File]::WriteAllText($commitMsgPath, $commitMsg, (New-Object System.Text.UTF8Encoding $false))
git commit -F $commitMsgPath
Invoke-Checked "git commit"
Remove-Item $commitMsgPath

git remote set-url origin https://code.swecha.org/boilerplates/frontend-scaffolding.git
git push -u origin chaitanya-fix-issue-46 --force-with-lease
Invoke-Checked "git push"

glab mr create `
    --title "fix: remove dead code and unused test-lib deps (closes #46)" `
    --description "Removes all exports/deps flagged as unused by knip. See commit message for details.`n`nCloses #46" `
    --source-branch chaitanya-fix-issue-46 `
    --target-branch dev `
    --yes `
    -R boilerplates/frontend-scaffolding

Write-Host ""
Write-Host "MR created. Attempting to merge into dev..." -ForegroundColor Cyan
glab mr merge chaitanya-fix-issue-46 --squash --yes -R boilerplates/frontend-scaffolding

Write-Host ""
Write-Host "Done. If the merge above failed with a permissions error, ask a maintainer to merge the MR manually." -ForegroundColor Green
