# SFS User Manual

SFS (Swecha Frontend Scaffolding) is a Laravel-inspired CLI for bootstrapping React + Vite frontend projects with opinionated, best-practice tooling.

## Installation

```bash
git clone https://code.swecha.org/boilerplates/frontend-scaffolding.git
cd frontend-scaffolding
bun install
bun run build
bun install -g   # install the sfs binary globally
```

For local development without a global install, use `bun link` (see [CONTRIBUTING.md](./CONTRIBUTING.md)).

## Quick start

```bash
# Interactive mode — you'll be prompted for every option
sfs new my-app

# Use a named preset
sfs new my-app --preset standard

# Accept all defaults, no prompts
sfs new my-app --yes

cd my-app
bun install
bun dev
```

## Presets

| Preset     | What you get                                                          |
|------------|------------------------------------------------------------------------|
| `minimal`  | Basic React + Vite setup                                              |
| `standard` | React + TypeScript + Tailwind + ESLint + Testing (default)            |
| `full`     | Everything: auth, router, TanStack Query, Radix UI components, i18n   |

## Interactive prompts

When you run `sfs new <name>` without `--yes`, you'll be asked to choose:

| Option        | Description                                   |
|---------------|------------------------------------------------|
| Project name  | Name of the application                        |
| Description   | Short project description                      |
| TypeScript    | Enable TypeScript (recommended)                 |
| TailwindCSS   | Include TailwindCSS for styling                 |
| Router        | Include React Router v7                         |
| Query         | Include TanStack Query for data fetching         |
| UI Components | Include Radix UI primitives + Lucide icons      |
| i18n          | Include i18next internationalization            |
| Auth          | Include a starter authentication system         |
| Testing       | Include Vitest + React Testing Library          |
| Commitlint    | Enforce Conventional Commits                    |
| Husky         | Install git hooks                               |
| lint-staged   | Run linters on staged files pre-commit          |
| Git-cliff     | Auto-generate CHANGELOG.md from commits         |
| Knip          | Detect unused files/exports/dependencies        |

## Generator commands

Run these inside a project that was created with `sfs new`:

```bash
sfs make:auth                       # scaffold an authentication system
sfs make:login                      # scaffold a login page
sfs make:dashboard                  # scaffold a dashboard page
sfs make:dashboard --roles admin,user   # role-gated dashboard variants
sfs make:page about                 # scaffold a new route/page named "about"
sfs list                            # list all available generators
sfs templates:init                  # copy default templates into the project for customization
```

## Scripts inside a generated project

| Command                  | Purpose                            |
|---------------------------|-------------------------------------|
| `bun dev`                 | Start the Vite dev server           |
| `bun run build`           | Production build                    |
| `bun run preview`         | Preview the production build        |
| `bun run typecheck`       | TypeScript type checking            |
| `bun run test`            | Run tests in watch mode             |
| `bun run test:run`        | Run tests once (CI mode)            |
| `bun run test:coverage`   | Run tests with coverage report      |
| `bun run lint`            | Run ESLint                          |
| `bun run knip`            | Find unused code/dependencies       |
| `bun run changelog`       | Regenerate CHANGELOG.md via git-cliff |

## Troubleshooting

- **`sfs: command not found`** — make sure `bun install -g` completed, or that you ran `bun link` from the SFS repo and `bun link sfs` from your project directory.
- **Templates not applying custom edits** — run `sfs templates:init` to copy the default Handlebars templates locally, then edit them; SFS prefers project-local templates over its bundled ones.
- **Build fails on Node < 18** — SFS requires Node.js 18+ (see `engines` in `package.json`).

## Getting help

Open an issue at https://code.swecha.org/boilerplates/frontend-scaffolding/-/issues.
