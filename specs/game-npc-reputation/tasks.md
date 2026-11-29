# GAME-NPC-REPUTATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-REPUTATION-R001 Implement and bind the test for Define a trust level.
- [ ] T002 [US1] GAME-NPC-REPUTATION-R002 Implement and bind the test for Increase trust.
- [ ] T003 [US1] GAME-NPC-REPUTATION-R003 Implement and bind the test for Decrease trust.
- [ ] T004 [US1] GAME-NPC-REPUTATION-R004 Implement and bind the test for Query trust level.
- [ ] T005 [US1] GAME-NPC-REPUTATION-R005 Implement and bind the test for Apply reputation effect.
