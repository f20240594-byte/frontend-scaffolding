# Tasks: <name>

Linked spec: `specs/<feature-slug>/spec.md`
Linked plan: `specs/<feature-slug>/plan.md`

Break the plan into discrete, independently-completable tasks. Each task
should be small enough to finish and verify in one sitting.

## Task list

- [ ] T1: <short description>
      Files: `src/...`
      Verification: `bun run test:run` / manual command
- [ ] T2: <short description>
      Files: `src/...`
      Verification: ...
- [ ] T3: <short description>
      Files: `src/...`
      Verification: ...

## Definition of done

- [ ] All tasks above checked off
- [ ] `bun run lint && bun run typecheck && bun run test:run` pass
- [ ] Changelog entry added (Conventional Commit type in the merge commit)
- [ ] Docs updated if user-facing behavior changed
