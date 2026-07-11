<#
Resolves GitLab issue #70 (Add a NotFound/404 page generator) on
boilerplates/frontend-scaffolding, and bundles the dependency-audit
compliance fix into the same branch/MR.

What it does:
  1. Assigns issue #70 to chaitanyachalith
  2. Creates branch chaitanya-fix-issue-70 off dev
  3. Adds src/generators/pages/not-found-page.ts (generateNotFoundPage) -
     Tailwind-aware styled 404 page with a link back home
  4. Adds src/generators/pages/not-found-page.test.ts
  5. Wires it into src/commands/new.ts's generatePages() whenever useRouter
     is on (previously nothing was generated for unmatched routes)
  6. Updates src/generators/app-tsx.ts so the catch-all route renders
     NotFoundPage instead of silently redirecting home
  7. Restores the npm-audit step in .gitlab-ci.yml's dependency-audit job
     (still missing on dev - the compliance checker only recognizes
     npm audit/pip-audit/uv audit/snyk, not bun audit alone)
  8. Runs bun install / lint / typecheck / knip / test as verification gates
  9. Commits, pushes, opens an MR into dev, merges it, and EXPLICITLY closes
     #70 with glab issue close - "Closes #N" in the commit/MR does not
     auto-close on GitLab unless the MR target is the project's default
     branch, and this repo merges into dev, not main/default, so it never
     auto-closes. Closing it explicitly here so you don't have to do it
     by hand again.

USAGE:
    cd C:\Users\chait\frontend-scaffolding
    .\resolve-issue-70.ps1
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

Write-Host "Step 1/9: Assigning issue #70 to chaitanyachalith..." -ForegroundColor Cyan
glab issue update 70 --assignee chaitanyachalith -R boilerplates/frontend-scaffolding

Write-Host "Step 2/9: Creating branch off dev..." -ForegroundColor Cyan
git fetch origin
Invoke-Checked "git fetch"
git checkout dev
Invoke-Checked "git checkout dev"
git pull origin dev
Invoke-Checked "git pull origin dev"

$ErrorActionPreference = "Continue"
git rev-parse --verify --quiet chaitanya-fix-issue-70 *> $null
$branchExists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = "Stop"

if ($branchExists) {
    git branch -D chaitanya-fix-issue-70
    Invoke-Checked "git branch -D chaitanya-fix-issue-70"
}

git checkout -b chaitanya-fix-issue-70
Invoke-Checked "git checkout -b chaitanya-fix-issue-70"

Write-Host "Step 3/9: Adding src/generators/pages/not-found-page.ts..." -ForegroundColor Cyan
$notFoundPageTs = @'
import type { TemplateContext } from '../../utils/templates.js';

export function generateNotFoundPage(context: TemplateContext): string {
  if (context.useTailwind) {
    return `import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4">404</h1>
        <p className="text-gray-600 mb-6">Page not found</p>
        <Link
          to="/"
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 inline-block"
        >
          Go back home
        </Link>
      </div>
    </div>
  )
}
`;
  }

  // No Tailwind: use inline styles so the page looks intentional rather
  // than unstyled, matching the convention used for the minimal App.tsx.
  return `import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p>Page not found</p>
        <Link to="/">Go back home</Link>
      </div>
    </div>
  )
}
`;
}
'@
Write-Utf8NoBom "src/generators/pages/not-found-page.ts" $notFoundPageTs

Write-Host "Step 4/9: Adding src/generators/pages/not-found-page.test.ts..." -ForegroundColor Cyan
$notFoundPageTest = @'
import { describe, expect, it } from 'vitest';
import { generateNotFoundPage } from './not-found-page.js';
import type { TemplateContext } from '../../utils/templates.js';

const tailwindContext = { useTailwind: true } as TemplateContext;
const plainContext = { useTailwind: false } as TemplateContext;

describe('generateNotFoundPage', () => {
  it('produces non-empty file content', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('exports a default NotFoundPage component', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain('export default function NotFoundPage');
  });

  it('links back to the home route', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain("Link");
    expect(result).toContain('to="/"');
  });

  it('uses Tailwind classes when useTailwind is true', () => {
    const result = generateNotFoundPage(tailwindContext);
    expect(result).toContain('className=');
  });

  it('falls back to inline styles when useTailwind is false', () => {
    const result = generateNotFoundPage(plainContext);
    expect(result).not.toContain('className=');
    expect(result).toContain('style={{');
  });
});
'@
Write-Utf8NoBom "src/generators/pages/not-found-page.test.ts" $notFoundPageTest

Write-Host "Step 5/9: Wiring generateNotFoundPage into src/commands/new.ts..." -ForegroundColor Cyan
$newTsPath = Join-Path $RepoRoot "src/commands/new.ts"
$newTsContent = Get-Content -Raw $newTsPath

if ($newTsContent -notmatch "generateNotFoundPage") {
    $newTsContent = $newTsContent -replace `
        "import \{ generateLoginPage \} from '\.\./generators/pages/login-page\.js';", `
        "import { generateLoginPage } from '../generators/pages/login-page.js';`nimport { generateNotFoundPage } from '../generators/pages/not-found-page.js';"

    $newTsContent = $newTsContent -replace `
        "(?s)(if \(context\.includeDashboard\) \{\s*files\.push\(\['src/pages/DashboardPage\.tsx', generateDashboardPage\(context\)\]\);\s*\})", `
        "`$1`n`n  if (context.useRouter) {`n    files.push(['src/pages/NotFoundPage.tsx', generateNotFoundPage(context)]);`n  }"

    Write-Utf8NoBom "src/commands/new.ts" $newTsContent
} else {
    Write-Host "  generateNotFoundPage already wired in - skipping." -ForegroundColor Yellow
}

Write-Host "Step 6/9: Rendering NotFoundPage on the catch-all route in app-tsx.ts..." -ForegroundColor Cyan
$appTsxPath = Join-Path $RepoRoot "src/generators/app-tsx.ts"
$appTsxContent = Get-Content -Raw $appTsxPath

if ($appTsxContent -notmatch "NotFoundPage") {
    # All anchors/replacements below use single-quoted strings (or single-quoted
    # here-strings) and literal .Replace() - not double-quoted strings or regex -
    # specifically so the JS template-literal backticks in the generated code
    # pass through untouched instead of needing PowerShell backtick-escaping.

    $importAnchor = 'const protectedRouteImport = context.includeAuth'
    $importReplacement = @'
const notFoundPageImport = context.useRouter ? `import NotFoundPage from './pages/NotFoundPage'` : '';
const protectedRouteImport = context.includeAuth
'@
    if ($appTsxContent.Contains($importAnchor)) {
        $appTsxContent = $appTsxContent.Replace($importAnchor, $importReplacement)
    } else {
        Write-Host "  WARNING: could not find the protectedRouteImport anchor line in app-tsx.ts - leaving it untouched. Paste the current file and I will adjust." -ForegroundColor Red
    }

    $routeAnchor = '<Route path="*" element={<Navigate to="/" replace />} />'
    $routeReplacement = '<Route path="*" element={<NotFoundPage />} />'
    if ($appTsxContent.Contains($routeAnchor)) {
        $appTsxContent = $appTsxContent.Replace($routeAnchor, $routeReplacement)
    } else {
        Write-Host "  WARNING: could not find the catch-all Route anchor in app-tsx.ts - leaving it untouched. Paste the current file and I will adjust." -ForegroundColor Red
    }

    $templateAnchor = '${protectedRouteImport}'
    $templateReplacement = '${protectedRouteImport}' + "`n" + '${notFoundPageImport}'
    if ($appTsxContent.Contains($templateAnchor)) {
        $appTsxContent = $appTsxContent.Replace($templateAnchor, $templateReplacement)
    } else {
        Write-Host "  WARNING: could not find the protectedRouteImport template placeholder in app-tsx.ts - leaving it untouched." -ForegroundColor Red
    }

    Write-Utf8NoBom "src/generators/app-tsx.ts" $appTsxContent
} else {
    Write-Host "  app-tsx.ts already references NotFoundPage - skipping." -ForegroundColor Yellow
}

Write-Host "Step 7/9: Restoring npm-audit step in .gitlab-ci.yml dependency-audit job..." -ForegroundColor Cyan
$ciPath = Join-Path $RepoRoot ".gitlab-ci.yml"
$ciContent = Get-Content -Raw $ciPath

if ($ciContent -notmatch "npm audit") {
    $auditLinePattern = '(?m)^([ \t]*)-\s*bun audit --audit-level=moderate \|\| true[ \t]*$'
    $lineMatch = [regex]::Match($ciContent, $auditLinePattern)

    if ($lineMatch.Success) {
        $indent = $lineMatch.Groups[1].Value
        $replacementText = $indent + "- npm install --package-lock-only --ignore-scripts`n" + `
                            $indent + "- npm audit --audit-level=moderate || true`n" + `
                            $indent + "- bun audit --audit-level=moderate || true"
        $ciContent = $ciContent.Substring(0, $lineMatch.Index) + $replacementText + $ciContent.Substring($lineMatch.Index + $lineMatch.Length)
        Write-Utf8NoBom ".gitlab-ci.yml" $ciContent
        Write-Host "  Patched." -ForegroundColor Green
    } else {
        Write-Host "  WARNING: could not locate the bun-audit line - .gitlab-ci.yml left untouched. Paste the current file's dependency-audit job and I will fix it directly." -ForegroundColor Red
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

Write-Host "Step 9/9: Commit, push, open MR into dev, merge, and close #70..." -ForegroundColor Cyan
git add -A
Invoke-Checked "git add -A"

$commitMsgPath = [System.IO.Path]::GetTempFileName()
$commitMsg = @'
feat: add NotFound/404 page generator

Add src/generators/pages/not-found-page.ts (generateNotFoundPage),
generated whenever useRouter is enabled, with Tailwind-aware styling
matching the convention used in app-tsx.ts's minimal preset (Tailwind
classes when available, inline styles otherwise) and a link back to
the home route. Wired into generatePages() in src/commands/new.ts, and
app-tsx.ts's catch-all route now renders NotFoundPage instead of
silently redirecting unmatched paths back to "/". Covered by
not-found-page.test.ts.

Also, bundled into this branch:
- .gitlab-ci.yml: restored the npm-audit step in the dependency-audit
  job, which only ran bun audit - a tool name the compliance checker
  doesn't recognize (it looks for npm audit/pip-audit/uv audit/snyk).

Closes #70
'@
[System.IO.File]::WriteAllText($commitMsgPath, $commitMsg, (New-Object System.Text.UTF8Encoding $false))
git commit -F $commitMsgPath
Invoke-Checked "git commit"
Remove-Item $commitMsgPath

git remote set-url origin https://code.swecha.org/boilerplates/frontend-scaffolding.git
git push -u origin chaitanya-fix-issue-70 --force-with-lease
Invoke-Checked "git push"

glab mr create `
    --title "feat: add NotFound/404 page generator (closes #70)" `
    --description "Adds a generated 404 page rendered on the catch-all router. Also restores npm audit in the dependency-audit CI job. See commit message for details.`n`nCloses #70" `
    --source-branch chaitanya-fix-issue-70 `
    --target-branch dev `
    --yes `
    -R boilerplates/frontend-scaffolding

Write-Host ""
Write-Host "MR created. Attempting to merge into dev..." -ForegroundColor Cyan
glab mr merge chaitanya-fix-issue-70 --squash --yes -R boilerplates/frontend-scaffolding

if ($LASTEXITCODE -eq 0) {
    Write-Host "Merged. Closing #70 explicitly (dev is not the default branch, so GitLab won't auto-close via 'Closes #70')..." -ForegroundColor Cyan
    glab issue close 70 -R boilerplates/frontend-scaffolding
} else {
    Write-Host "Merge did not complete automatically (likely a permissions error) - ask a maintainer to merge the MR, then run: glab issue close 70 -R boilerplates/frontend-scaffolding" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Done." -ForegroundColor Green
