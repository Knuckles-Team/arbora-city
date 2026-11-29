# GAME-PIPELINE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-PIPELINE-R001 Create `build.config.mjs` with TypeScript compiler options.
- [ ] T002 [P] [US1] GAME-PIPELINE-R002 Create `build.config.mjs` with bundler configuration.
- [ ] T003 [P] [US1] GAME-PIPELINE-R003 Create `build.config.mjs` with asset copy step.
- [ ] T004 [P] [US1] GAME-PIPELINE-R004 Create `build.config.mjs` with HTML template.
- [ ] T005 [P] [US1] GAME-PIPELINE-R005 Create `build.config.mjs` with configurable output path.
- [ ] T006 GAME-PIPELINE-R001.1 Add strict type checking verification to `build.config.mjs`.
- [ ] T007 GAME-PIPELINE-R002.1 Add single-bundle verification to `build.config.mjs`.
- [ ] T008 GAME-PIPELINE-R003.1 Add asset file verification to `build.config.mjs`.
- [ ] T009 GAME-PIPELINE-R004.1 Add HTML bundle reference verification to `build.config.mjs`.
- [ ] T010 GAME-PIPELINE-R005.1 Add output directory path verification to `build.config.mjs`.
