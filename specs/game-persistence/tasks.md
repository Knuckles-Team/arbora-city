# GAME-PERSISTENCE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PERSISTENCE-R001 Implement and bind the test for Save game data locally.
- [ ] T002 [US1] GAME-PERSISTENCE-R002 Implement and bind the test for Load game data locally.
- [ ] T003 [US1] GAME-PERSISTENCE-R003 Implement and bind the test for Version game data.
- [ ] T004 [US1] GAME-PERSISTENCE-R004 Implement and bind the test for Backup save data.
- [ ] T005 [US2] GAME-PERSISTENCE-R005 Implement and bind the test for Restore save data.
- [ ] T006 [US2] GAME-PERSISTENCE-R006 Implement and bind the test for Delete save data.
- [ ] T007 [US2] GAME-PERSISTENCE-R007 Implement and bind the test for List save files.
- [ ] T008 [US2] GAME-PERSISTENCE-R008 Implement and bind the test for Validate save data.
