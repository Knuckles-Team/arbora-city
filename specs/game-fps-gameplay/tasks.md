# GAME-FPS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-FPS-R001 Prove the rollup through its child rows: Mouse capture.
- [ ] T002 [US1] GAME-FPS-R001.1 Implement and bind the test for Mouse lock activation.
- [ ] T003 [US1] GAME-FPS-R002 Prove the rollup through its child rows: Keyboard movement.
- [ ] T004 [US1] GAME-FPS-R002.1 Implement and bind the test for Configurable speed.
- [ ] T005 [US1] GAME-FPS-R003 Prove the rollup through its child rows: Camera rotation.
- [ ] T006 [US2] GAME-FPS-R003.1 Implement and bind the test for Pitch clamp.
- [ ] T007 [US2] GAME-FPS-R004 Implement and bind the test for Sprint toggle.
- [ ] T008 [US2] GAME-FPS-R005 Implement and bind the test for Raycast shoot.
- [ ] T009 [US2] GAME-FPS-R006 Implement and bind the test for Jump physics.
