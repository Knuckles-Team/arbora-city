# GAME-NPC-ESCORT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-ESCORT-R001 Implement and bind the test for Assign escort task.
- [ ] T002 [US1] GAME-NPC-ESCORT-R002 Implement and bind the test for Follow player.
- [ ] T003 [US1] GAME-NPC-ESCORT-R003 Implement and bind the test for Pathfind escort path.
- [ ] T004 [US1] GAME-NPC-ESCORT-R004 Implement and bind the test for Protect player.
- [ ] T005 [US1] GAME-NPC-ESCORT-R005 Implement and bind the test for Cancel escort.
