# GAME-CRAFTING-ENGINE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-CRAFTING-ENGINE-R001 Implement and bind the test for Start crafting.
- [ ] T002 [US1] GAME-CRAFTING-ENGINE-R002 Implement and bind the test for Track craft progress.
- [ ] T003 [US1] GAME-CRAFTING-ENGINE-R003 Implement and bind the test for Complete crafting.
- [ ] T004 [US1] GAME-CRAFTING-ENGINE-R004 Implement and bind the test for Cancel crafting.
- [ ] T005 [US2] GAME-CRAFTING-ENGINE-R005 Implement and bind the test for Batch craft.
- [ ] T006 [US2] GAME-CRAFTING-ENGINE-R006 Implement and bind the test for Consume ingredients.
- [ ] T007 [US2] GAME-CRAFTING-ENGINE-R007 Implement and bind the test for Craft at station.
- [ ] T008 [US2] GAME-CRAFTING-ENGINE-R008 Implement and bind the test for Accelerate craft.
