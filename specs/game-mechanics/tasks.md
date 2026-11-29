# GAME-MECHANICS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MECHANICS-R001 Prove the rollup through its child rows: Wanted level state.
- [ ] T002 [US1] GAME-MECHANICS-R001.1 Implement and bind the test for Wanted decay.
- [ ] T003 [US1] GAME-MECHANICS-R002 Implement and bind the test for Hostile detection.
- [ ] T004 [US1] GAME-MECHANICS-R003 Implement and bind the test for Police spawn.
- [ ] T005 [US1] GAME-MECHANICS-R004 Prove the rollup through its child rows: Civilian flee.
- [ ] T006 [US2] GAME-MECHANICS-R004.1 Implement and bind the test for Flee timing.
- [ ] T007 [US2] GAME-MECHANICS-R005 Prove the rollup through its child rows: Vehicle entry.
- [ ] T008 [US2] GAME-MECHANICS-R005.1 Implement and bind the test for Vehicle exit.
- [ ] T009 [US2] GAME-MECHANICS-R006 Implement and bind the test for Vehicle driving.
- [ ] T010 [US2] GAME-MECHANICS-R007 Implement and bind the test for Mission structure.
