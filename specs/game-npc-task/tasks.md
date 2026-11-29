# GAME-NPC-TASKS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-TASKS-R001 Implement and bind the test for Assign a task.
- [ ] T002 [US1] GAME-NPC-TASKS-R002 Implement and bind the test for Execute a task.
- [ ] T003 [US1] GAME-NPC-TASKS-R003 Implement and bind the test for Complete a task.
- [ ] T004 [US2] GAME-NPC-TASKS-R004 Implement and bind the test for Fail a task.
- [ ] T005 [US2] GAME-NPC-TASKS-R005 Implement and bind the test for Prioritize tasks.
- [ ] T006 [US2] GAME-NPC-TASKS-R006 Implement and bind the test for Interrupt a task.
