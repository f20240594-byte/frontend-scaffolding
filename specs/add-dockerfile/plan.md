# Implementation Plan: Add Dockerfile for containerized builds

Linked spec: `specs/add-dockerfile/spec.md`

## Affected files

- `Dockerfile` (new)
- `.dockerignore` (already exists)

## Steps

1. Add a multi-stage `Dockerfile`:
   - `deps` stage: install dependencies with `bun install --frozen-lockfile`.
   - `build` stage: run `bun run build` to produce `dist/`.
   - `runtime` stage: copy only `dist/`, `node_modules`, and `package.json`
     into a slim final image; run as a non-root user.
2. Verify `.dockerignore` already excludes `node_modules`, `.git`, `coverage`,
   and other build artifacts from the build context (already present).
3. Build locally and smoke-test: `docker build -t sfs . && docker run --rm sfs --help`.

## Testing

- Manual verification: `docker build -t sfs .` succeeds with no errors.
- Manual verification: `docker run --rm sfs --help` prints CLI help.
- Manual verification: `docker run --rm -v $(pwd)/tmp-out:/workspace -w /workspace sfs new demo --yes` scaffolds a project.

## Rollout

- Changelog entry: `feat: add Dockerfile for containerized CLI builds`
- Docs to update: none required (internal tooling addition); could mention
  in USER_MANUAL.md as an alternative install method in a future pass.
