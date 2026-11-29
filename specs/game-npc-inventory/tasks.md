# GAME-NPC-INVENTORY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NPC-INVENTORY-R001 Implement and bind the test for Equip NPC items.
- [ ] T002 [US1] GAME-NPC-INVENTORY-R002 Implement and bind the test for Drop NPC items.
- [ ] T003 [US1] GAME-NPC-INVENTORY-R003 Implement and bind the test for Loot an NPC.
- [ ] T004 [US1] GAME-NPC-INVENTORY-R004 Implement and bind the test for Search NPC.
- [ ] T005 [US1] GAME-NPC-INVENTORY-R005 Implement and bind the test for NPC item variety.
