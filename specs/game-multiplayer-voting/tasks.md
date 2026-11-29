# GAME-MULTIPLAYER-VOTING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MULTIPLAYER-VOTING-R001 Implement and bind the test for Create a vote.
- [ ] T002 [US1] GAME-MULTIPLAYER-VOTING-R002 Implement and bind the test for Cast a vote.
- [ ] T003 [US1] GAME-MULTIPLAYER-VOTING-R003 Implement and bind the test for Count votes.
- [ ] T004 [US2] GAME-MULTIPLAYER-VOTING-R004 Implement and bind the test for Check vote threshold.
- [ ] T005 [US2] GAME-MULTIPLAYER-VOTING-R005 Implement and bind the test for Execute vote result.
- [ ] T006 [US2] GAME-MULTIPLAYER-VOTING-R006 Implement and bind the test for Show vote progress.
