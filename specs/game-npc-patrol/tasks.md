# GAME-NPC-PATROL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-PATROL-R001 Implement and bind the test for Define a patrol route.
- [ ] T002 [US1] GAME-NPC-PATROL-R002 Implement and bind the test for Navigate patrol points.
- [ ] T003 [US1] GAME-NPC-PATROL-R003 Implement and bind the test for Pause at patrol point.
- [ ] T004 [US1] GAME-NPC-PATROL-R004 Implement and bind the test for Loop patrol route.
- [ ] T005 [US1] GAME-NPC-PATROL-R005 Implement and bind the test for Interrupt patrol.
