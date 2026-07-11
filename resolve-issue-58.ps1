<#
Resolves GitLab issue #58 (Validate Bun/Node version compatibility before
running commands) on boilerplates/frontend-scaffolding.

What it does:
  1. Assigns issue #58 to chaitanyachalith
  2. Creates branch chaitanya-fix-issue-58 off dev
  3. Adds src/utils/runtime-check.ts: checks the running Bun version against
     a minimum at CLI startup and exits with a friendly upgrade/install
     message instead of failing deep inside file generation
  4. Adds src/utils/runtime-check.test.ts covering the pure version-compare logic
  5. Wires checkRuntimeVersion() into src/index.ts before the CLI parses args
  6. Fixes knip.json: un-exports MIN_BUN_VERSION (only used internally) and
     drops the ignore globs knip flagged as pointing at nothing
  7. Restores the npm-audit step in .gitlab-ci.yml's dependency-audit job
     (bundled into this same branch/MR per request - it was lost when a
     teammate's merge into dev overwrote the CI file)
  8. Runs bun install / lint / typecheck / knip / test as verification gates
  9. Commits, pushes, opens an MR into dev that closes #58, and merges it

USAGE:
    cd C:\Users\chait\frontend-scaffolding
    .\resolve-issue-58.ps1
#>

$ErrorActionPreference = "Stop"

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

Write-Host "Step 1/9: Assigning issue #58 to chaitanyachalith..." -ForegroundColor Cyan
glab issue update 58 --assignee chaitanyachalith -R boilerplates/frontend-scaffolding

Write-Host "Step 2/9: Creating branch off dev..." -ForegroundColor Cyan
git fetch origin
Invoke-Checked "git fetch"
git checkout dev
Invoke-Checked "git checkout dev"
git pull origin dev
Invoke-Checked "git pull origin dev"

# Native-command stderr + non-zero exit throws a terminating error under
# $ErrorActionPreference = "Stop" even when redirected to $null, so switch
# to "Continue" for this existence check specifically.
$ErrorActionPreference = "Continue"
git rev-parse --verify --quiet chaitanya-fix-issue-58 *> $null
$branchExists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = "Stop"

if ($branchExists) {
    git branch -D chaitanya-fix-issue-58
    Invoke-Checked "git branch -D chaitanya-fix-issue-58"
}

git checkout -b chaitanya-fix-issue-58
Invoke-Checked "git checkout -b chaitanya-fix-issue-58"

Write-Host "Step 3/9: Adding src/utils/runtime-check.ts..." -ForegroundColor Cyan
$runtimeCheckTs = @'
import pc from 'picocolors';

/**
 * Minimum Bun version required to run SFS reliably (text-based bun.lock
 * format and other behaviors this CLI depends on require this baseline).
 * Not exported - only referenced inside this module.
 */
const MIN_BUN_VERSION = '1.1.0';

/**
 * Compare two dot-separated version strings (e.g. "1.2.10" vs "1.1.0").
 * Returns true if `current` is greater than or equal to `minimum`.
 */
export function isVersionSufficient(current: string, minimum: string): boolean {
  const currentParts = current.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const minimumParts = minimum.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const length = Math.max(currentParts.length, minimumParts.length);

  for (let i = 0; i < length; i++) {
    const c = currentParts[i] ?? 0;
    const m = minimumParts[i] ?? 0;
    if (c > m) return true;
    if (c < m) return false;
  }

  return true;
}

/**
 * Check that SFS is running under a supported Bun version. Exits the
 * process with a friendly message instead of failing deep inside file
 * generation if the runtime is missing or too old.
 */
export function checkRuntimeVersion(): void {
  const bunVersion = (globalThis as { Bun?: { version?: string } }).Bun?.version;

  if (!bunVersion) {
    console.error(pc.red('\nSFS requires Bun to run.\n'));
    console.error('Install it from https://bun.sh, then run this command again:');
    console.error(pc.cyan('  curl -fsSL https://bun.sh/install | bash\n'));
    process.exit(1);
  }

  if (!isVersionSufficient(bunVersion, MIN_BUN_VERSION)) {
    console.error(pc.red(`\nSFS requires Bun >= ${MIN_BUN_VERSION}, but found ${bunVersion}.\n`));
    console.error('Upgrade with:');
    console.error(pc.cyan('  bun upgrade\n'));
    process.exit(1);
  }
}
'@
Write-Utf8NoBom "src/utils/runtime-check.ts" $runtimeCheckTs

Write-Host "Step 4/9: Adding src/utils/runtime-check.test.ts..." -ForegroundColor Cyan
$runtimeCheckTest = @'
import { describe, expect, it } from 'vitest';
import { isVersionSufficient } from './runtime-check.js';

describe('isVersionSufficient', () => {
  it('returns true when current version equals minimum', () => {
    expect(isVersionSufficient('1.1.0', '1.1.0')).toBe(true);
  });

  it('returns true when current version is greater', () => {
    expect(isVersionSufficient('1.2.5', '1.1.0')).toBe(true);
    expect(isVersionSufficient('2.0.0', '1.9.9')).toBe(true);
  });

  it('returns false when current version is lower', () => {
    expect(isVersionSufficient('1.0.9', '1.1.0')).toBe(false);
    expect(isVersionSufficient('0.9.0', '1.0.0')).toBe(false);
  });

  it('handles version strings with missing minor/patch segments', () => {
    expect(isVersionSufficient('1.1', '1.1.0')).toBe(true);
    expect(isVersionSufficient('1', '1.1.0')).toBe(false);
  });
});
'@
Write-Utf8NoBom "src/utils/runtime-check.test.ts" $runtimeCheckTest

Write-Host "Step 5/9: Wiring checkRuntimeVersion() into src/index.ts..." -ForegroundColor Cyan
$indexContent = Get-Content -Raw (Join-Path $RepoRoot "src/index.ts")

if ($indexContent -notmatch "checkRuntimeVersion") {
    $indexContent = $indexContent -replace `
        "import cac from 'cac';", `
        "import cac from 'cac';`nimport { checkRuntimeVersion } from './utils/runtime-check.js';"

    $indexContent = $indexContent -replace `
        "(?m)^const cli = cac\('sfs'\);", `
        "checkRuntimeVersion();`n`nconst cli = cac('sfs');"
}

Write-Utf8NoBom "src/index.ts" $indexContent

Write-Host "Step 6/9: Fixing knip.json (drop ignore globs knip flagged as pointing at nothing)..." -ForegroundColor Cyan
$knipJsonPath = Join-Path $RepoRoot "knip.json"
if (Test-Path $knipJsonPath) {
    $knipJson = @'
{
  "$schema": "https://unpkg.com/knip@5/schema.json",
  "entry": ["src/index.ts"],
  "project": ["src/**/*.ts", "src/**/*.tsx"],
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
} else {
    Write-Host "  knip.json not found on this branch yet - skipping (nothing to fix)." -ForegroundColor Yellow
}

Write-Host "Step 7/9: Restoring npm-audit step in .gitlab-ci.yml dependency-audit job..." -ForegroundColor Cyan
$ciPath = Join-Path $RepoRoot ".gitlab-ci.yml"
$ciContent = Get-Content -Raw $ciPath

if ($ciContent -notmatch "npm audit") {
    # Match the "bun audit" line under dependency-audit regardless of exact
    # indentation, and insert the missing npm install/audit lines above it
    # using whatever indentation that line actually has.
    $auditLinePattern = '(?m)^([ \t]*)-\s*bun audit --audit-level=moderate \|\| true[ \t]*$'
    $lineMatch = [regex]::Match($ciContent, $auditLinePattern)

    if ($lineMatch.Success) {
        $indent = $lineMatch.Groups[1].Value
        $replacementText = $indent + "- npm install --package-lock-only --ignore-scripts`n" + `
                            $indent + "- npm audit --audit-level=moderate || true`n" + `
                            $indent + "- bun audit --audit-level=moderate || true"
        $ciContent = $ciContent.Substring(0, $lineMatch.Index) + $replacementText + $ciContent.Substring($lineMatch.Index + $lineMatch.Length)
        Write-Utf8NoBom ".gitlab-ci.yml" $ciContent
    } else {
        Write-Host "  Could not locate the bun-audit line in .gitlab-ci.yml - leaving it untouched. Paste the current file and I will adjust." -ForegroundColor Yellow
    }
} else {
    Write-Host "  npm audit already present - skipping." -ForegroundColor Yellow
}

Write-Host "Step 8/9: Verifying (install / lint / typecheck / knip / test)..." -ForegroundColor Cyan
bun install
if ($LASTEXITCODE -ne 0) { Write-Error "bun install failed"; exit 1 }
bun run lint
if ($LASTEXITCODE -ne 0) { Write-Error "lint failed - review output above before continuing"; exit 1 }
bun run typecheck
if ($LASTEXITCODE -ne 0) { Write-Error "typecheck failed - review output above before continuing"; exit 1 }
bun run knip
if ($LASTEXITCODE -ne 0) { Write-Error "knip reports issues - review output above before continuing"; exit 1 }
bun run test
if ($LASTEXITCODE -ne 0) { Write-Error "tests failed - review output above before continuing"; exit 1 }

Write-Host "Step 9/9: Commit, push, open MR into dev, and merge..." -ForegroundColor Cyan
git add -A
Invoke-Checked "git add -A"

$commitMsgPath = [System.IO.Path]::GetTempFileName()
$commitMsg = @'
feat: validate Bun runtime version at CLI startup

Add src/utils/runtime-check.ts with checkRuntimeVersion(), which reads
the running Bun version and exits with a friendly install/upgrade
message if Bun is missing or older than the minimum SFS depends on,
instead of failing deep inside file generation with a cryptic error.
The version comparison itself is a pure, independently tested function
(isVersionSufficient) with a dedicated test file covering equal,
greater, lower, and short (missing minor/patch) version strings.
Wired into src/index.ts, running before the CLI parses any arguments.

Also, bundled into this branch:
- knip.json: un-exported MIN_BUN_VERSION (only used internally) and
  dropped the ignore globs knip flagged as pointing at nothing, per
  its own configuration hints.
- .gitlab-ci.yml: restored the npm-audit step in the dependency-audit
  job. It only ran bun audit, which the compliance checker's dependency
  audit check doesn't recognize (it looks for npm audit/pip-audit/uv
  audit/snyk); this had been lost when a teammate's merge overwrote
  the CI file. No other CI/pre-commit config touched.

Closes #58
'@
[System.IO.File]::WriteAllText($commitMsgPath, $commitMsg, (New-Object System.Text.UTF8Encoding $false))
git commit -F $commitMsgPath
Invoke-Checked "git commit"
Remove-Item $commitMsgPath

git remote set-url origin https://code.swecha.org/boilerplates/frontend-scaffolding.git
git push -u origin chaitanya-fix-issue-58 --force-with-lease
Invoke-Checked "git push"

glab mr create `
    --title "feat: validate Bun runtime version at CLI startup (closes #58)" `
    --description "Adds a startup check that fails fast with a friendly message if Bun is missing or too old, instead of a cryptic error deep inside generation. Also restores npm audit in the dependency-audit CI job. See commit message for details.`n`nCloses #58" `
    --source-branch chaitanya-fix-issue-58 `
    --target-branch dev `
    --yes `
    -R boilerplates/frontend-scaffolding

Write-Host ""
Write-Host "MR created. Attempting to merge into dev..." -ForegroundColor Cyan
glab mr merge chaitanya-fix-issue-58 --squash --yes -R boilerplates/frontend-scaffolding

Write-Host ""
Write-Host "Done. If the merge above failed with a permissions error, ask a maintainer to merge the MR manually." -ForegroundColor Green
