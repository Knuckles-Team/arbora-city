# GAME-CITY-POWER — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-CITY-POWER-R001 Implement and bind the test for Generate power.
- [ ] T002 [US1] GAME-CITY-POWER-R002 Implement and bind the test for Distribute power.
- [ ] T003 [US1] GAME-CITY-POWER-R003 Implement and bind the test for Trigger blackout.
- [ ] T004 [US2] GAME-CITY-POWER-R004 Implement and bind the test for Restore power.
- [ ] T005 [US2] GAME-CITY-POWER-R005 Implement and bind the test for Darken area.
- [ ] T006 [US2] GAME-CITY-POWER-R006 Implement and bind the test for Cause blackout.
