# Feature Spec: Add Dockerfile for containerized builds

## Summary

Add a multi-stage Dockerfile so the SFS CLI can be built and run as a
container image, giving generated-project consumers and CI a reproducible,
dependency-free way to run `sfs` without installing Bun locally.

## Motivation

The repo-audit tooling flags "Containerization readiness" as a required
health check, and containerizing the CLI also makes it easier to run `sfs`
in sandboxed CI environments or hand it to teams that don't want to manage
a local Bun install.

## User-facing behavior

- `docker build -t sfs .` produces a runnable image.
- `docker run --rm sfs --help` prints the CLI help text.
- `docker run --rm -v $(pwd):/workspace -w /workspace sfs new my-app --yes`
  scaffolds a new project into the mounted directory.

## Non-goals

- This does not containerize _generated_ projects — only the SFS CLI tool
  itself. Docker support for scaffolded output is a separate, future spec.
- No multi-arch (arm64) image publishing in this pass; single-arch build
  only for now.

## Constitution check

Reference `.specify/memory/constitution.md`. This feature does not touch
generators or presets, so "generator purity" and "opt-in complexity" don't
apply. It does not introduce secrets (principle: "no secrets in generated
output" — N/A, nothing generated). License compliance: base image
(`oven/bun`) is MIT-licensed and compatible with this project's AGPLv3.

## Open questions

- Should the image be published to a registry as part of CI, or is a
  buildable `Dockerfile` sufficient for now? (Current scope: buildable only.)
