<#
Creates 50 new, unassigned, non-recurring issues on boilerplates/frontend-scaffolding
covering CLI UX, generators/templates, i18n, testing, docs, robustness, performance,
architecture, release process, security, and accessibility.

USAGE:
    cd C:\Users\chait\frontend-scaffolding
    .\create-50-issues.ps1
#>

$ErrorActionPreference = "Stop"

if (-not (Get-Command glab -ErrorAction SilentlyContinue)) {
    Write-Error "glab CLI not found on PATH."
    exit 1
}

$Issues = @(
    @{ Title = "Add 'sfs doctor' command to diagnose common project issues"; Body = "Add a diagnostic command that checks a generated project for missing dependencies, misconfigured tsconfig paths, missing env vars referenced in code, and mismatched lockfile state. Should print actionable fixes, not just errors." },
    @{ Title = "Add --dry-run flag to 'sfs new'"; Body = "Let users preview the full list of files that would be generated (and their target paths) without writing anything to disk, so they can sanity-check preset/flag combinations before committing." },
    @{ Title = "Add a pre-scaffold configuration summary/confirmation screen"; Body = "Before writing any files, show a summary of all selected options (preset, TypeScript, Tailwind, Router, Query, Auth, etc.) and ask for final confirmation. Reduces accidental wrong-preset scaffolds." },
    @{ Title = "Add 'sfs upgrade' command to refresh an existing project's config files"; Body = "Allow re-running specific generators (eslint config, tsconfig, CI pipeline, etc.) against an already-scaffolded project to pull in template improvements without full re-scaffolding." },
    @{ Title = "Support scaffolding into the current directory (sfs new .)"; Body = "Currently sfs new requires creating a new directory. Support running inside an existing empty directory using '.' as the project name/target, common for CI templates or pre-created repos." },
    @{ Title = "Add shell completion scripts for bash/zsh/fish"; Body = "Generate and ship completion scripts for the sfs CLI's commands and flags to improve discoverability and reduce typos in interactive use." },
    @{ Title = "Add --verbose flag for detailed generation logging"; Body = "Add a --verbose flag to 'sfs new' that prints every file being written and every command being executed, useful for debugging scaffold failures." },
    @{ Title = "Validate Bun/Node version compatibility before running commands"; Body = "Check the installed Bun/Node version against the 'engines' requirement at CLI startup and fail with a clear upgrade message instead of a cryptic runtime error deeper in generation." },
    @{ Title = "Add 'sfs config' command for persistent default preferences"; Body = "Let users set personal defaults (e.g. always include Testing, preferred author name) in a config file (~/.sfsrc or similar) so 'sfs new' pre-fills prompts." },
    @{ Title = "Add scaffolding progress percentage indicator"; Body = "Replace the current per-step spinner text with an overall progress percentage (e.g. 'Step 4/9') so users can gauge how much longer generation will take." },
    @{ Title = "Add file-based routing generator as an alternative to React Router"; Body = "Offer a Next.js-style file-based routing option for the router preset choice, as an alternative to the current React Router v7 setup, for users who prefer convention-over-configuration routing." },
    @{ Title = "Add Zustand as a lightweight state-management preset option"; Body = "Offer Zustand as an alternative to Context-API-only state management for projects that don't need TanStack Query's server-state features but still want simple global client state." },
    @{ Title = "Add 'make:api' generator for typed API client modules"; Body = "Scaffold a typed API client module (axios-based, matching existing api-ts.ts conventions) for a named resource, e.g. 'sfs make:api products' generates src/lib/products-api.ts with CRUD methods." },
    @{ Title = "Add Storybook scaffolding option for UI components preset"; Body = "When useUI is selected, offer an option to also scaffold Storybook config and .stories.tsx files for the generated Radix/shadcn-style components." },
    @{ Title = "Add dark-mode toggle component wired into ThemeContext"; Body = "ThemeContext already exists in generated projects; add a generated ThemeToggle UI component that consumes it, since currently nothing in the generated output actually surfaces theme switching to the user." },
    @{ Title = "Add a settings/profile page generator"; Body = "Add 'sfs make:page settings' or a dedicated generator for a common settings/profile page pattern, since dashboard/login are covered but this common page type isn't." },
    @{ Title = "Add Playwright e2e test scaffold option"; Body = "Alongside the existing Vitest unit-test scaffolding, offer an option to generate a minimal Playwright e2e test suite with a smoke test for the home route." },
    @{ Title = "Add 'make:hook' generator for custom React hooks"; Body = "Add a generator command that scaffolds a new custom hook file (src/hooks/useX.ts) plus a matching test stub, following the project's existing generator conventions." },
    @{ Title = "Add react-hook-form + zod scaffolding option"; Body = "For projects with forms (login, dashboard), offer a generator option that wires up react-hook-form with zod schema validation instead of uncontrolled/manual form handling." },
    @{ Title = "Add a NotFound/404 page generator"; Body = "Generated router setups reference a catch-all route but don't ship a dedicated styled 404 page component; add one as part of the router-enabled generation path." },
    @{ Title = "Scaffold default locale JSON files when i18n is selected"; Body = "When useI18n is true, generate a src/locales/en.json (and optionally a second locale) with a handful of example keys, rather than leaving locale files entirely to the user." },
    @{ Title = "Wire i18next initialization into main.tsx when useI18n is true"; Body = "main-tsx.ts generator should import and initialize i18next when the i18n option is selected, rather than only installing the dependencies with no wiring (distinct from the general i18n completeness tracked elsewhere; this is specifically about main.tsx wiring)." },
    @{ Title = "Add a language switcher UI component for i18n-enabled projects"; Body = "Generate a small LanguageSwitcher component that calls i18next's changeLanguage, so i18n-enabled projects have a working example of language switching out of the box." },
    @{ Title = "Add generator test coverage for make:auth command output"; Body = "src/commands/make/auth.ts has no test verifying the files it writes or their content; add tests asserting expected output structure for a representative context." },
    @{ Title = "Add generator test coverage for make:dashboard command output"; Body = "src/commands/make/dashboard.ts (including --roles handling) has no test coverage; add tests for both default and role-based invocations." },
    @{ Title = "Add an end-to-end test that runs 'sfs new' into a temp directory"; Body = "Add an integration test that actually invokes the new-project command against a temp directory with --yes and asserts that key files (package.json, src/main.tsx, etc.) exist and are syntactically valid." },
    @{ Title = "Add snapshot tests for generated file contents"; Body = "Add snapshot testing for a representative set of generators to catch unintended template output drift in future refactors, complementing the smoke tests tracked elsewhere." },
    @{ Title = "Document how to write a new generator in CONTRIBUTING.md"; Body = "CONTRIBUTING.md currently describes generator location conventions generically; add a concrete walkthrough (step by step) of adding a new generator + wiring it into a command, using an existing generator as a worked example." },
    @{ Title = "Add JSDoc comments to all exported generator functions"; Body = "Most generator functions lack JSDoc describing their parameters/return value/purpose, hurting IDE hover-docs and onboarding. Add consistent JSDoc across src/generators/**." },
    @{ Title = "Add docs/GENERATORS.md cataloging every available generator"; Body = "Create a reference doc listing every generator function, what file(s) it produces, and which preset/flag combination triggers it - currently this mapping only exists implicitly in src/commands/new.ts." },
    @{ Title = "Add a terminal-recording demo GIF to README.md"; Body = "Record a short asciinema/vhs terminal recording of 'sfs new' running end to end and embed it in README.md so new visitors can see the tool in action without installing it first." },
    @{ Title = "Reject reserved/conflicting project names during validation"; Body = "isValidProjectName only checks npm-package-name validity; add a check against reserved names (e.g. 'node_modules', 'sfs' itself, existing global commands) to avoid confusing collisions." },
    @{ Title = "Add confirmation prompt before overwriting an existing directory"; Body = "sfs new currently exits with an error if the target directory exists. Consider offering an explicit --force flag or interactive overwrite confirmation instead of a hard failure, for iterative local testing workflows." },
    @{ Title = "Give a friendlier error when Bun isn't installed"; Body = "If a user without Bun installed runs a globally-installed sfs, failures happen deep in execSync calls with unclear messages. Add an upfront check with a friendly install-Bun message." },
    @{ Title = "Improve error handling when 'bun install' fails during scaffolding"; Body = "Currently a failed dependency install just prints a warning and continues, leaving a broken project. Consider surfacing the actual error output and suggesting next steps rather than silently continuing." },
    @{ Title = "Validate --preset flag value strictly in non-interactive mode"; Body = "A typo like '--preset standrd' currently falls through to the default-case error deep in getDefaultConfig with a generic message; validate against the known preset list earlier and suggest the closest match." },
    @{ Title = "Parallelize independent file-generation steps in commandNew"; Body = "generateConfigFiles, generateSourceFiles, etc. currently run sequentially with awaited spinners; independent steps (e.g. config files and source files, which don't depend on each other) could run in parallel to speed up scaffolding." },
    @{ Title = "Single-source dependency version strings between SFS and generated projects"; Body = "Dependency/devDependency version strings are hardcoded in src/utils/config.ts independent of SFS's own package.json; consider a single source of truth (or a documented update process) to avoid the two drifting silently." },
    @{ Title = "Extract preset definitions into a dedicated presets registry"; Body = "minimal/standard/full preset logic is currently embedded as inline switch-case branches in getDefaultConfig; extracting this into a declarative registry object would make adding a new preset easier and more testable." },
    @{ Title = "Add a plugin/extension system for custom generators"; Body = "Allow third parties to register additional 'make:*' generators via a config file or npm package convention, so SFS can be extended without forking the CLI." },
    @{ Title = "Add TemplateContext validation to catch missing required fields early"; Body = "Generators currently trust that TemplateContext is fully populated; add a validation step in commandNew that checks required fields are present before generation starts, to fail fast with a clear message instead of emitting broken template output." },
    @{ Title = "Reduce repeated unused-'context'-parameter pattern across generators"; Body = "Many generator functions accept a 'context' parameter they don't use (per the current knip/lint warnings), because of a shared function signature convention. Consider a documented convention (leading underscore, or splitting used/unused generator signatures) rather than leaving ~30 lint warnings as permanent noise." },
    @{ Title = "Set up automated version bumping tied to Conventional Commits"; Body = "Wire up semantic-release (or an equivalent lightweight approach) so merges to main automatically bump package.json version and create a tagged release based on Conventional Commit types, rather than manual tagging." },
    @{ Title = "Publish the CLI to a public npm registry or document the GitLab-only install path clearly"; Body = "Currently 'bun install -g' requires cloning from GitLab first. Either publish to npm for `npx sfs` style usage, or clearly document in USER_MANUAL.md why that's intentionally not done." },
    @{ Title = "Auto-populate GitLab release notes from CHANGELOG.md on tag push"; Body = "Add a CI job that creates a GitLab Release with notes pulled from the relevant CHANGELOG.md section whenever a version tag is pushed, rather than tags existing with no associated release notes." },
    @{ Title = "Add scheduled dependency-freshness check for generated-project versions"; Body = "The hardcoded dependency versions in config.ts will go stale over time. Add a scheduled CI job (e.g. monthly) that checks these against latest published versions and opens an issue/MR when they drift significantly." },
    @{ Title = "Sanitize --roles flag input for make:dashboard"; Body = "Role names passed via --roles are interpolated into generated TypeScript/JSX; add validation/sanitization to ensure arbitrary input can't produce malformed or unexpected generated code." },
    @{ Title = "Audit generated UI components for basic accessibility (ARIA, keyboard nav)"; Body = "Review button.tsx, input.tsx, label.tsx, tabs.tsx generators for missing ARIA attributes, focus management, and keyboard navigation support, and bring them up to baseline accessibility expectations." },
    @{ Title = "Add skip-to-content link and landmark roles to generated AppLayout"; Body = "The generated AppLayout component has no skip-navigation link or semantic landmark roles (main/nav/header), both baseline accessibility expectations for a scaffolded app layout." },
    @{ Title = "Add issue and merge request templates for the repository"; Body = "Add .gitlab/issue_templates and .gitlab/merge_request_templates to standardize future bug reports and contribution descriptions, reducing back-and-forth on incomplete reports." }
)

Write-Host "Creating $($Issues.Count) issues (unassigned) on boilerplates/frontend-scaffolding..." -ForegroundColor Cyan

$count = 0
foreach ($issue in $Issues) {
    glab issue create --title $issue.Title --description $issue.Body -R boilerplates/frontend-scaffolding --yes | Out-Null
    $count++
    Write-Host "[$count/$($Issues.Count)] $($issue.Title)"
}

Write-Host ""
Write-Host "Done. Created $count issues, all unassigned." -ForegroundColor Green
