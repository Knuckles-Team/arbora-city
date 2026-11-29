# GAME-NPC-GOSSIPS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-GOSSIPS-R001 Implement and bind the test for Generate gossip.
- [ ] T002 [US1] GAME-NPC-GOSSIPS-R002 Implement and bind the test for Distribute gossip.
- [ ] T003 [US1] GAME-NPC-GOSSIPS-R003 Implement and bind the test for Modify reputation on gossip.
- [ ] T004 [US1] GAME-NPC-GOSSIPS-R004 Implement and bind the test for Decay gossip.
