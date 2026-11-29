# GAME-NPC-FOLLOW — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-FOLLOW-R001 Implement and bind the test for Command follow.
- [ ] T002 [US1] GAME-NPC-FOLLOW-R002 Implement and bind the test for Set follow distance.
- [ ] T003 [US1] GAME-NPC-FOLLOW-R003 Implement and bind the test for Stop following.
- [ ] T004 [US1] GAME-NPC-FOLLOW-R004 Implement and bind the test for Wait command.
- [ ] T005 [US1] GAME-NPC-FOLLOW-R005 Implement and bind the test for Stay at location.
