# GAME-LOBBY-CREATE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-LOBBY-CREATE-R001 Implement and bind the test for Create a lobby.
- [ ] T002 [US1] GAME-LOBBY-CREATE-R002 Implement and bind the test for Set lobby name.
- [ ] T003 [US1] GAME-LOBBY-CREATE-R003 Implement and bind the test for Set player limit.
- [ ] T004 [US2] GAME-LOBBY-CREATE-R004 Implement and bind the test for Set game mode.
- [ ] T005 [US2] GAME-LOBBY-CREATE-R005 Implement and bind the test for Generate lobby code.
- [ ] T006 [US2] GAME-LOBBY-CREATE-R006 Implement and bind the test for Generate lobby link.
