# GAME-SAVE-LOAD — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SAVE-LOAD-R001 Implement and bind the test for Create a save slot.
- [ ] T002 [US1] GAME-SAVE-LOAD-R002 Implement and bind the test for Save game.
- [ ] T003 [US1] GAME-SAVE-LOAD-R003 Implement and bind the test for Load game.
- [ ] T004 [US1] GAME-SAVE-LOAD-R004 Implement and bind the test for Delete a save.
- [ ] T005 [US2] GAME-SAVE-LOAD-R005 Implement and bind the test for List save slots.
- [ ] T006 [US2] GAME-SAVE-LOAD-R006 Implement and bind the test for Verify save data.
- [ ] T007 [US2] GAME-SAVE-LOAD-R007 Implement and bind the test for Version save data.
- [ ] T008 [US2] GAME-SAVE-LOAD-R008 Implement and bind the test for Encrypt save data.
