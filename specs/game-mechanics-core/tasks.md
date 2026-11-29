# GAME-MECHANICS-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MECHANICS-CORE-R001 Implement and bind the test for Create a game state.
- [ ] T002 [US1] GAME-MECHANICS-CORE-R002 Implement and bind the test for Update game state.
- [ ] T003 [US1] GAME-MECHANICS-CORE-R003 Implement and bind the test for Pause the game.
- [ ] T004 [US1] GAME-MECHANICS-CORE-R004 Implement and bind the test for Resume the game.
- [ ] T005 [US2] GAME-MECHANICS-CORE-R005 Implement and bind the test for End a game session.
- [ ] T006 [US2] GAME-MECHANICS-CORE-R006 Implement and bind the test for Reset a game session.
- [ ] T007 [US2] GAME-MECHANICS-CORE-R007 Implement and bind the test for Track game time.
- [ ] T008 [US2] GAME-MECHANICS-CORE-R008 Implement and bind the test for Save game state.
