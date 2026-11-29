# GAME-FPS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and the row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-FPS-R001 Create `src/game/input/fps.ts` with pointer lock event listener.
- [ ] T002 [P] [US1] GAME-FPS-R002 Create `src/game/input/movement.ts` with WASD delta-time movement.
- [ ] T003 [P] [US1] GAME-FPS-R003 Create `src/game/input/rotation.ts` with mouse delta rotation and pitch clamp.
- [ ] T004 [P] [US1] GAME-FPS-R004 Create `src/game/input/sprint.ts` with shift key toggle.
- [ ] T005 [P] [US1] GAME-FPS-R005 Create `src/game/input/raycast.ts` with terrain raycasting.
- [ ] T006 [P] [US1] GAME-FPS-R006 Create `src/game/input/jump.ts` with vertical velocity and gravity.
- [ ] T007 GAME-FPS-R001.1 Add escape key handler to `fps.ts` to release the pointer lock.
- [ ] T008 GAME-FPS-R002.1 Add config reading to `movement.ts` for walk and sprint speeds.
- [ ] T009 GAME-FPS-R003.1 Add pitch clamp validation to `rotation.ts`.
