# SFS Project Constitution

This document defines the non-negotiable principles Spec-Driven Development
(Spec-Kit) features in this repository must follow. Every spec under `specs/`
should be checked against this constitution before implementation begins.

Canonical location: `.specify/memory/constitution.md` (this file).

## Principles

1. **CLI-first.** SFS is a command-line tool. Every feature must be usable
   non-interactively (flags/`--yes`) as well as interactively (prompts).
2. **Generator purity.** Generators (`src/generators/**`) are pure functions:
   given a `TemplateContext`, they return file contents. They must not
   perform file I/O, network calls, or process spawning themselves.
3. **Opt-in complexity.** New scaffolding options must be selectable per
   preset (`minimal` / `standard` / `full`) and default to off unless the
   feature is broadly useful to nearly all generated projects.
4. **No secrets in generated output.** Any generator touching env vars,
   auth, or API keys must emit placeholder values only, and must be
   reflected in `.env.example`.
5. **Backwards compatibility.** Changes to existing generators must not
   silently change the output shape for existing presets without a
   documented migration note in `CHANGELOG.md`.
6. **Tested.** Every new or modified generator/command ships with a
   corresponding `*.test.ts`.
7. **License compliance.** This project and everything it generates by
   default must remain compatible with AGPLv3 (see `LICENSE`).

## Governance

- Specs are proposed as Markdown files under `specs/<feature-slug>/spec.md`
  using `.specify/templates/spec-template.md`.
- A spec must be reviewed against this constitution before a `plan.md` is
  written (`.specify/templates/plan-template.md`), and before work is
  broken into tasks (`.specify/templates/tasks-template.md`).
- Amendments to this constitution require maintainer consensus and a
  `docs:` commit explaining the rationale.
