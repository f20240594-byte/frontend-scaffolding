# SFS - Swecha Frontend Scaffolding

A Laravel-inspired project scaffolding CLI for JavaScript/Vite applications. SFS helps you quickly bootstrap new frontend projects with best-in-class tooling and conventions.

## Features

SFS generates projects with:

- **Build Tool**: Vite
- **Framework**: React 19 with TypeScript
- **Styling**: TailwindCSS with PostCSS & Autoprefixer
- **Code Quality**:
  - ESLint with TypeScript support
  - Prettier for code formatting
  - Knip for detecting unused code/dependencies
- **Git Workflow**:
  - Husky for git hooks
  - Commitlint for conventional commits
  - lint-staged for pre-commit checks
  - Git-cliff for changelog generation
- **Testing**: Vitest with React Testing Library and coverage
- **Routing**: React Router v7
- **Data Fetching**: TanStack Query
- **UI Components**: Radix UI primitives with Lucide icons
- **Developer Tooling**:
  - ESLint
  - Prettier
  - Husky
  - Commitlint
  - lint-staged
  - Git-cliff
  - Knip

## Installation

### Global Installation

```bash
# Clone the repository
git clone <repository-url>
cd sfs

# Install dependencies
bun install

# Build the CLI
bun run build

# Install globally
bun install -g
```

### Local Development (Recommended)

Use `bun link` to symlink the package for local development:

```bash
# In the sfs directory
cd /path/to/sfs
bun install
bun run build
bun link

# In any other directory where you want to use sfs
bun link sfs
```

Now you can run `sfs` from anywhere!

## Usage

### Create a New Project

```bash
# Interactive mode (prompts for all options)
sfs new my-app

# Use a preset
sfs new my-app --preset standard

# Accept all defaults
sfs new my-app --yes
```

### Available Presets

- **minimal**: Basic React + Vite setup
- **standard** (default): React + TypeScript + Tailwind + ESLint + Testing
- **full**: Everything including authentication, routing, TanStack Query, UI components, testing, and developer tooling.

> Presets include only features currently implemented in the scaffolding. Future enhancements will be tracked in the project roadmap.

### Interactive Options

When creating a new project, you'll be prompted for:

- **Project name**: Name of your application
- **Description**: Project description
- **TypeScript**: Enable TypeScript (recommended)
- **TailwindCSS**: Include TailwindCSS for styling
- **Router**: Include React Router for routing
- **Query**: Include TanStack Query for data fetching
- **UI Components**: Include Radix UI components
- **i18n**: Include internationalization support
- **Auth**: Include authentication system
- **Testing**: Include Vitest and React Testing Library
- **Commitlint**: Include commitlint for commit conventions
- **Husky**: Include git hooks
- **lint-staged**: Include pre-commit linting
- **Git-cliff**: Include changelog generation
- **Knip**: Include unused code detection

## Generator Commands

After creating a project, you can generate additional components:

```bash
# Generate authentication system
sfs make:auth

# Generate login page
sfs make:login

# Generate dashboard page (with optional roles)
sfs make:dashboard
sfs make:dashboard --roles admin,user

# Generate a new page
sfs make:page about

> **Note:** `make:page` is currently the available page generator. Additional generators will be introduced in future releases.

# List all available generators
sfs list

# Initialize custom templates
sfs templates:init
```

## Development

### Building

```bash
bun run build
```

### Watch Mode

```bash
bun run watch
```

### Running Directly

```bash
bun run dev
```

## Project Structure

```
sfs/
├── src/
│   ├── commands/       # CLI command handlers
│   ├── generators/     # Code generators for project files
│   ├── presets/        # Project preset configurations
│   ├── templates/      # Handlebars templates
│   ├── utils/          # Utility functions
│   └── index.ts        # CLI entry point
├── templates/          # Base project templates
├── package.json
├── tsconfig.json
└── bun.lock
```

## Generated Project Scripts

Projects created with SFS include the following npm scripts:

- `bun dev` - Start development server
- `bun run build` - Build for production
- `bun run preview` - Preview production build
- `bun run typecheck` - Run TypeScript type checking
- `bun run test` - Run tests in watch mode
- `bun run test:run` - Run tests once
- `bun run test:coverage` - Run tests with coverage
- `bun run lint` - Run ESLint
- `bun run knip` - Check for unused code/dependencies
- `bun run changelog` - Generate changelog with git-cliff

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
