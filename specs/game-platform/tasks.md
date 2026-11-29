# GAME-PLATFORM — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-PLATFORM-R001 Create `src/engine/bootstrap.ts` and `src/engine/module-loader.ts`.
- [ ] T002 [P] [US1] GAME-PLATFORM-R002 Create `src/engine/threads.ts` and `src/engine/simulation.worker.ts`.
- [ ] T003 [P] [US1] GAME-PLATFORM-R003 Create `src/game/renderer/create.ts` and `src/game/renderer/canvas.ts`.
- [ ] T004 GAME-PLATFORM-R001.1 Add timeout handling to `bootstrap.ts`.
- [ ] T005 GAME-PLATFORM-R002.1 Add typed message schema in `src/game/types/message.ts`.
- [ ] T006 GAME-PLATFORM-R003.1 Add frame pacing to `renderer/create.ts`.
- [ ] T007 [P] [US2] GAME-PLATFORM-R004 Create `config/engine.json` with default values.
- [ ] T008 GAME-PLATFORM-R004.1 Add config defaults in `src/game/config/defaults.ts` and error handling.
- [ ] T009 [P] [US3] GAME-PLATFORM-R005 Create `build.config.mjs` with input, bundler, and output.
- [ ] T010 GAME-PLATFORM-R005.1 Add asset copy step to `build.config.mjs` in `src/game/config/defaults.ts`.
