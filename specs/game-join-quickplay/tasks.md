# GAME-JOIN-QUICKPLAY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-JOIN-QUICKPLAY-R001 Implement and bind the test for Start quick play.
- [ ] T002 [US1] GAME-JOIN-QUICKPLAY-R002 Implement and bind the test for Select best server.
- [ ] T003 [US1] GAME-JOIN-QUICKPLAY-R003 Implement and bind the test for Connect to best server.
- [ ] T004 [US2] GAME-JOIN-QUICKPLAY-R004 Implement and bind the test for Fallback if no server.
- [ ] T005 [US2] GAME-JOIN-QUICKPLAY-R005 Implement and bind the test for Show server info.
- [ ] T006 [US2] GAME-JOIN-QUICKPLAY-R006 Implement and bind the test for Cancel quick play.
