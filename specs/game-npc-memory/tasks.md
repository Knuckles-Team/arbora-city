# GAME-NPC-MEMORY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-MEMORY-R001 Implement and bind the test for Store a memory.
- [ ] T002 [US1] GAME-NPC-MEMORY-R002 Implement and bind the test for Retrieve a memory.
- [ ] T003 [US1] GAME-NPC-MEMORY-R003 Implement and bind the test for Decay a memory.
- [ ] T004 [US2] GAME-NPC-MEMORY-R004 Implement and bind the test for Associate memories.
- [ ] T005 [US2] GAME-NPC-MEMORY-R005 Implement and bind the test for Modify behavior from memory.
- [ ] T006 [US2] GAME-NPC-MEMORY-R006 Implement and bind the test for Delete old memories.
