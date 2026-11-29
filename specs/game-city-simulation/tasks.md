# GAME-SIMULATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-SIMULATION-R001 Create `src/game/simulation/city-map.ts` and `src/game/types/tile.ts`.
- [ ] T002 [P] [US1] GAME-SIMULATION-R002 Create `src/game/simulation/terrain.ts` with noise generation.
- [ ] T003 [P] [US1] GAME-SIMULATION-R003 Create `src/game/simulation/roads.ts` with grid placement logic.
- [ ] T004 [P] [US1] GAME-SIMULATION-R004 Create `src/game/simulation/zones.ts` with zone assignment.
- [ ] T005 [P] [US1] GAME-SIMULATION-R005 Create `src/game/simulation/citizens.ts` with citizen pool and struct.
- [ ] T006 GAME-SIMULATION-R001.1 Add load time measurement to `city-map.ts`.
- [ ] T007 GAME-SIMULATION-R005.1 Add citizen validity validation to `citizens.ts`.
- [ ] T008 GAME-SIMULATION-R006 Create citizen movement logic in `citizens.ts`.
- [ ] T009 GAME-SIMULATION-R006.1 Add path-following verification to `citizens.ts`.
