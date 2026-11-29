# GAME-MECHANICS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-MECHANICS-R001 Create `src/game/mechanics/wanted.ts` with level counter and decay timer.
- [ ] T002 [P] [US1] GAME-MECHANICS-R002 Create `src/game/mechanics/hostile.ts` with civilian hit detection.
- [ ] T003 [P] [US1] GAME-MECHANICS-R003 Create `src/game/mechanics/npcs.ts` with police spawn function.
- [ ] T004 [P] [US1] GAME-MECHANICS-R004 Create `src/game/mechanics/flee.ts` with civilian flee state.
- [ ] T005 [P] [US1] GAME-MECHANICS-R005 Create `src/game/mechanics/vehicle.ts` with vehicle entry check.
- [ ] T006 [P] [US1] GAME-MECHANICS-R006 Create `src/game/mechanics/vehicle-drive.ts` with acceleration and turn rate.
- [ ] T007 [P] [US1] GAME-MECHANICS-R007 Create `src/game/mechanics/missions.ts` with mission and objective structs.
- [ ] T008 GAME-MECHANICS-R001.1 Add five-minute decay timer to `wanted.ts`.
- [ ] T009 GAME-MECHANICS-R004.1 Verify immediate flee state on hostile action in `flee.ts`.
- [ ] T010 GAME-MECHANICS-R005.1 Add e key exit handler to `vehicle.ts`.
