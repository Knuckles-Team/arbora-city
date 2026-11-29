# GAME-WEAPONS-RELOAD — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-RELOAD-R001 Implement and bind the test for Start a weapon reload.
- [ ] T002 [US1] GAME-WEAPONS-RELOAD-R002 Implement and bind the test for Interrupt a reload.
- [ ] T003 [US1] GAME-WEAPONS-RELOAD-R003 Implement and bind the test for Quick reload.
- [ ] T004 [US1] GAME-WEAPONS-RELOAD-R004 Implement and bind the test for Track reload progress.
- [ ] T005 [US2] GAME-WEAPONS-RELOAD-R005 Implement and bind the test for Complete a reload.
- [ ] T006 [US2] GAME-WEAPONS-RELOAD-R006 Implement and bind the test for Reload with no ammo.
- [ ] T007 [US2] GAME-WEAPONS-RELOAD-R007 Implement and bind the test for Reload animation state.
- [ ] T008 [US2] GAME-WEAPONS-RELOAD-R008 Implement and bind the test for Reload sound.
