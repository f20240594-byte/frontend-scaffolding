<#
PowerShell version — no Git Bash needed. Uses the same glab CLI you already
authenticated in this PowerShell session.

Creates ONE GitLab issue per file, then a SINGLE branch + SINGLE commit +
SINGLE MR containing ALL the files, whose description closes every issue
at once. Pauses before merging so you can review.

USAGE (from inside your local clone, e.g. C:\Users\chait\frontend-scaffolding):
    $env:BUNDLE_DIR = "C:\path\to\frontend-scaffolding-audit-fix"
    .\upload-all.ps1

Set $env:AUTO_MERGE = "1" to skip the review pause.
#>

$ErrorActionPreference = "Stop"

if (-not $env:BUNDLE_DIR) {
    Write-Error "Set `$env:BUNDLE_DIR to the path of the unpacked audit-fix bundle first."
    exit 1
}
$BundleDir = $env:BUNDLE_DIR
$AutoMerge = $env:AUTO_MERGE -eq "1"
$BaseBranch = if ($env:BASE_BRANCH) { $env:BASE_BRANCH } else { "main" }

if (-not (Get-Command glab -ErrorAction SilentlyContinue)) {
    Write-Error "glab CLI not found on PATH."
    exit 1
}
if (-not (Test-Path ".git")) {
    Write-Error "Run this from inside your local clone of frontend-scaffolding."
    exit 1
}

# Each entry: RelPath, Title, Body
$Files = @(
    @{ Path = "LICENSE"; Title = "Add AGPLv3 LICENSE file"; Body = "Audit requires the project to be licensed under AGPLv3. Adds the full AGPL-3.0 license text." },
    @{ Path = "CONTRIBUTING.md"; Title = "Add CONTRIBUTING.md"; Body = "Required team repository doc: contribution workflow, code style, commit conventions." },
    @{ Path = "USER_MANUAL.md"; Title = "Add USER_MANUAL.md"; Body = "Required team repository doc: end-user guide to the sfs CLI." },
    @{ Path = "AGENTS.md"; Title = "Add AGENTS.md"; Body = "Required team repository doc: instructions for AI coding agents working in this repo." },
    @{ Path = ".editorconfig"; Title = "Add .editorconfig"; Body = "Enforces consistent code style across editors." },
    @{ Path = "CHANGELOG.md"; Title = "Add CHANGELOG.md"; Body = "Documents release history; paired with git-cliff automation." },
    @{ Path = "SECURITY.md"; Title = "Add SECURITY.md"; Body = "Responsible disclosure / vulnerability reporting policy." },
    @{ Path = "CODE_OF_CONDUCT.md"; Title = "Add CODE_OF_CONDUCT.md"; Body = "Community standards (Contributor Covenant)." },
    @{ Path = ".env.example"; Title = "Add .env.example"; Body = "Documents required env vars without exposing real values." },
    @{ Path = "Dockerfile"; Title = "Add Dockerfile"; Body = "Containerization readiness for the sfs CLI." },
    @{ Path = ".dockerignore"; Title = "Add .dockerignore"; Body = "Keeps Docker build context/images lean and safe." },
    @{ Path = "eslint.config.js"; Title = "Add ESLint config"; Body = "JS/TS linting, flat config with typescript-eslint + prettier compat." },
    @{ Path = ".prettierrc.json"; Title = "Add Prettier config"; Body = "Code formatting rules." },
    @{ Path = ".prettierignore"; Title = "Add .prettierignore"; Body = "Excludes generated/vendored files from formatting." },
    @{ Path = "knip.json"; Title = "Add Knip config"; Body = "Detects unused files/exports/dependencies." },
    @{ Path = "commitlint.config.js"; Title = "Add commitlint config"; Body = "Enforces Conventional Commits." },
    @{ Path = "cliff.toml"; Title = "Add git-cliff config"; Body = "Automated changelog generation from Conventional Commits." },
    @{ Path = "tsconfig.json"; Title = "Add tsconfig.json"; Body = "Required for typecheck script; strict TypeScript config." },
    @{ Path = "vitest.config.ts"; Title = "Add Vitest config"; Body = "Test framework + coverage thresholds/reporting." },
    @{ Path = "src/generators/env-example.test.ts"; Title = "Add sample test for generateEnvExample"; Body = "Seeds the test suite; first real unit test against src/generators/env-example.ts." },
    @{ Path = ".husky/pre-commit"; Title = "Add Husky pre-commit hook"; Body = "Runs lint-staged before each commit." },
    @{ Path = ".husky/commit-msg"; Title = "Add Husky commit-msg hook"; Body = "Runs commitlint on every commit message." },
    @{ Path = ".gitlab-ci.yml"; Title = "Add GitLab CI pipeline"; Body = "Lint, typecheck, knip, secret scan, dependency audit, test+coverage, build, changelog jobs." },
    @{ Path = ".gitleaks.toml"; Title = "Add gitleaks config"; Body = "Secret scanning rules/allowlist used by the CI secret-scan job." },
    @{ Path = ".pre-commit-config.yaml"; Title = "Add pre-commit framework config"; Body = "Optional pre-commit (Python) hook framework alongside Husky." },
    @{ Path = ".specify/constitution.md"; Title = "Add Spec-Kit constitution"; Body = "Governing principles for Spec-Driven Development in this repo." },
    @{ Path = ".specify/templates/spec-template.md"; Title = "Add Spec-Kit spec template"; Body = "Template for new feature specs under specs/." },
    @{ Path = ".specify/templates/plan-template.md"; Title = "Add Spec-Kit plan template"; Body = "Template for implementation plans under specs/." },
    @{ Path = "specs/README.md"; Title = "Add specs/ directory README"; Body = "Explains the specs/ layout for Spec-Driven Development." },
    @{ Path = "specs/.gitkeep"; Title = "Add specs/ directory placeholder"; Body = "Ensures the specs/ directory exists and is tracked by git." },
    @{ Path = "package.json"; Title = "Add lint/test/build tooling scripts and deps to package.json"; Body = "Adds lint, format, typecheck, test, test:coverage, knip, changelog, and prepare (husky) scripts; AGPL-3.0-or-later license field; repository field; and the devDependencies those scripts need. This is a MERGE of package.json.updated into your existing package.json, reviewed via diff before inclusion." }
)

git checkout $BaseBranch
git pull --ff-only origin $BaseBranch

Write-Host "=== Step 1: creating one issue per file ===" -ForegroundColor Cyan
$issueNums = @()
$includedFiles = @()

foreach ($f in $Files) {
    $relPath = $f.Path
    $srcFile = Join-Path $BundleDir $relPath

    if ($relPath -eq "package.json") {
        $updatedPath = Join-Path $BundleDir "package.json.updated"
        if (-not (Test-Path $updatedPath)) {
            Write-Warning "SKIP (package.json.updated not found in bundle)"
            continue
        }
    } elseif (-not (Test-Path $srcFile)) {
        Write-Warning "SKIP (not found in bundle): $relPath"
        continue
    }

    $issueOutput = glab issue create --title $f.Title --description $f.Body --yes
    $issueUrl = ($issueOutput | Select-Object -Last 1).Trim()
    $issueNum = Split-Path $issueUrl -Leaf
    Write-Host "  #$issueNum  $relPath"
    $issueNums += $issueNum
    $includedFiles += $f
}

Write-Host ""
Write-Host "=== Step 2: one branch, all files, one commit ===" -ForegroundColor Cyan
$branch = "add-repo-audit-fixes"
git checkout -b $branch

foreach ($f in $includedFiles) {
    $relPath = $f.Path

    if ($relPath -eq "package.json") {
        $updatedPath = Join-Path $BundleDir "package.json.updated"
        Write-Host "--- package.json diff ---"
        git --no-pager diff --no-index -- package.json $updatedPath
        Read-Host "Press Enter to accept this package.json (Ctrl+C to abort and edit it first)"
        Copy-Item $updatedPath "package.json" -Force
        git add "package.json"
        continue
    }

    $srcFile = Join-Path $BundleDir $relPath
    $destDir = Split-Path $relPath -Parent
    if ($destDir -and -not (Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }
    Copy-Item $srcFile $relPath -Force
    git add $relPath
}

$closesTrailer = ($issueNums | ForEach-Object { "Closes #$_" }) -join "`n"

$commitMsg = @"
chore: add repository audit compliance files

Adds LICENSE, CONTRIBUTING.md, USER_MANUAL.md, AGENTS.md, health files,
lint/format/test/CI tooling, Docker, and Spec-Kit scaffolding.

$closesTrailer
"@
git commit -m $commitMsg

git push -u origin $branch

Write-Host ""
Write-Host "=== Step 3: one MR closing all issues ===" -ForegroundColor Cyan
$closesList = ($issueNums | ForEach-Object { "#$_" }) -join " "
$mrBody = @"
This MR adds every file from the repo-audit remediation bundle in one pass.

Closes: $closesList

$closesTrailer
"@

$mrOutput = glab mr create `
    --title "Add repo-audit compliance files (docs, health files, tooling, CI, spec-kit)" `
    --description $mrBody `
    --source-branch $branch `
    --target-branch $BaseBranch `
    --yes
$mrUrl = ($mrOutput | Select-Object -Last 1).Trim()
$mrNum = Split-Path $mrUrl -Leaf
Write-Host "MR !$mrNum created: $mrUrl"

if (-not $AutoMerge) {
    Read-Host "Review $mrUrl then press Enter to merge (or Ctrl+C to stop here)"
}
glab mr merge $mrNum --squash --remove-source-branch --yes

git checkout $BaseBranch
git pull --ff-only origin $BaseBranch

Write-Host ""
Write-Host "Done. All $($issueNums.Count) issues were closed by MR !$mrNum." -ForegroundColor Green
Write-Host "Next: bun install; bun run prepare, then bun run lint / typecheck / test:run / knip / build."
