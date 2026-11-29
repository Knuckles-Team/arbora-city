# GAME-PLAYER-INVENTORY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PLAYER-INVENTORY-R001 Implement and bind the test for Load player inventory.
- [ ] T002 [US1] GAME-PLAYER-INVENTORY-R002 Implement and bind the test for Add an item.
- [ ] T003 [US1] GAME-PLAYER-INVENTORY-R003 Implement and bind the test for Remove an item.
- [ ] T004 [US1] GAME-PLAYER-INVENTORY-R004 Implement and bind the test for Equip an item.
- [ ] T005 [US2] GAME-PLAYER-INVENTORY-R005 Implement and bind the test for Unequip an item.
- [ ] T006 [US2] GAME-PLAYER-INVENTORY-R006 Implement and bind the test for Display inventory.
- [ ] T007 [US2] GAME-PLAYER-INVENTORY-R007 Implement and bind the test for Search inventory.
- [ ] T008 [US2] GAME-PLAYER-INVENTORY-R008 Implement and bind the test for Move items between slots.
