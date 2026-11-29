# GAME-NPC-SLEEP — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-SLEEP-R001 Implement and bind the test for Assign a bedroom.
- [ ] T002 [US1] GAME-NPC-SLEEP-R002 Implement and bind the test for Initiate sleep.
- [ ] T003 [US1] GAME-NPC-SLEEP-R003 Implement and bind the test for Sleep animation.
- [ ] T004 [US2] GAME-NPC-SLEEP-R004 Implement and bind the test for Wake NPC.
- [ ] T005 [US2] GAME-NPC-SLEEP-R005 Implement and bind the test for Interrupt sleep.
- [ ] T006 [US2] GAME-NPC-SLEEP-R006 Implement and bind the test for Navigate to bed.
