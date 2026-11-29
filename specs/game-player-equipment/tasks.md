# GAME-PLAYER-EQUIPMENT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PLAYER-EQUIPMENT-R001 Implement and bind the test for Define equipment slots.
- [ ] T002 [US1] GAME-PLAYER-EQUIPMENT-R002 Implement and bind the test for Assign an item to a slot.
- [ ] T003 [US1] GAME-PLAYER-EQUIPMENT-R003 Implement and bind the test for Create a loadout preset.
- [ ] T004 [US1] GAME-PLAYER-EQUIPMENT-R004 Implement and bind the test for Switch a loadout preset.
- [ ] T005 [US2] GAME-PLAYER-EQUIPMENT-R005 Implement and bind the test for Rename a loadout preset.
- [ ] T006 [US2] GAME-PLAYER-EQUIPMENT-R006 Implement and bind the test for Delete a loadout preset.
- [ ] T007 [US2] GAME-PLAYER-EQUIPMENT-R007 Implement and bind the test for Validate equipment compatibility.
- [ ] T008 [US2] GAME-PLAYER-EQUIPMENT-R008 Implement and bind the test for Copy equipment to new slot.
