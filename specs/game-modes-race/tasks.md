# GAME-MODES-RACE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MODES-RACE-R001 Implement and bind the test for Start race mode.
- [ ] T002 [US1] GAME-MODES-RACE-R002 Implement and bind the test for Define checkpoints.
- [ ] T003 [US1] GAME-MODES-RACE-R003 Implement and bind the test for Track lap times.
- [ ] T004 [US2] GAME-MODES-RACE-R004 Implement and bind the test for Complete a lap.
- [ ] T005 [US2] GAME-MODES-RACE-R005 Implement and bind the test for Show race position.
- [ ] T006 [US2] GAME-MODES-RACE-R006 Implement and bind the test for End race.
