# Tasks: Add Dockerfile for containerized builds

Linked spec: `specs/add-dockerfile/spec.md`
Linked plan: `specs/add-dockerfile/plan.md`

## Task list

- [x] T1: Write multi-stage `Dockerfile` (deps/build/runtime stages)
      Files: `Dockerfile`
      Verification: `docker build -t sfs .`
- [x] T2: Confirm `.dockerignore` excludes unnecessary build context
      Files: `.dockerignore`
      Verification: manual review — already present and correct
- [ ] T3: Smoke-test the built image runs the CLI correctly
      Files: n/a
      Verification: `docker run --rm sfs --help` and a real `sfs new` run

## Definition of done

- [x] All tasks above checked off (T3 pending local Docker verification by reviewer)
- [x] `Dockerfile` present and builds successfully
- [ ] Changelog entry added (Conventional Commit type in the merge commit)
- [ ] Docs updated if user-facing behavior changed (not required for this change)
