# Contributing to Frontend Scaffolding

Thank you for your interest in contributing to Frontend Scaffolding! 🎉

We welcome bug reports, feature requests, documentation improvements, and code contributions from everyone.

---

## Getting Started

### 1. Fork the Repository

Fork the project and clone it locally.

```bash
git clone https://code.swecha.org/<your-username>/frontend-scaffolding.git
cd frontend-scaffolding
```

---

### 2. Install Dependencies

```bash
bun install
```

---

### 3. Run Development Mode

```bash
bun run dev
```

---

### 4. Try the Generator Locally

To scaffold a throwaway project and test your changes, generate it inside the
git-ignored `sandbox/` directory so it is never committed or scanned by tooling
such as knip:

```bash
mkdir -p sandbox && cd sandbox
bun ../src/index.ts new my-test-app --yes --preset full
```

Both `sandbox/` and `demo-app/` are listed in `.gitignore`. Do not commit
generated projects.

---

## Development Workflow

Create a new branch before making changes.

```bash
git checkout -b feature/my-feature
```

or

```bash
git checkout -b fix/my-bug
```

---

## Code Quality

Before submitting a Merge Request, ensure the following commands pass successfully.

### Format

```bash
bun run format:check
```

### Lint

```bash
bun run lint
```

### Type Check

```bash
bun run typecheck
```

### Dependency Analysis

```bash
bun run knip
```

### Tests

```bash
bun run test
```

### Coverage

```bash
bun run test:coverage
```

### Build

```bash
bun run build
```

---

## Commit Guidelines

Write clear and meaningful commit messages.

Examples:

```
feat: add shadcn template
fix: resolve CLI validation issue
docs: update README
refactor: simplify generator logic
test: add env example tests
ci: improve GitLab pipeline
```

---

## Pull Request Checklist

Before opening a Merge Request:

- [ ] Code builds successfully
- [ ] Lint passes
- [ ] Type checking passes
- [ ] Tests pass
- [ ] Documentation updated (if needed)
- [ ] Commit messages follow conventions

---

## Reporting Issues

When opening an issue, include:

- Description
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)
- Environment information

---

## Code Style

- Use TypeScript
- Keep functions focused and reusable
- Prefer descriptive variable names
- Avoid unnecessary dependencies
- Write documentation for public APIs

---

## Community

Please be respectful and constructive when interacting with other contributors.

We appreciate every contribution.
