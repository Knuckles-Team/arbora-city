# GAME-NPC-SCHEDULE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-SCHEDULE-R001 Implement and bind the test for Define an NPC schedule.
- [ ] T002 [US1] GAME-NPC-SCHEDULE-R002 Implement and bind the test for Assign work location.
- [ ] T003 [US1] GAME-NPC-SCHEDULE-R003 Implement and bind the test for Navigate to schedule.
- [ ] T004 [US2] GAME-NPC-SCHEDULE-R004 Implement and bind the test for Follow schedule time.
- [ ] T005 [US2] GAME-NPC-SCHEDULE-R005 Implement and bind the test for Skip broken schedule.
- [ ] T006 [US2] GAME-NPC-SCHEDULE-R006 Implement and bind the test for Randomize schedule.
