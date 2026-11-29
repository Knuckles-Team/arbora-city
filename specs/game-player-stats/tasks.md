# GAME-PLAYER-STATS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PLAYER-STATS-R001 Implement and bind the test for Record a game statistic.
- [ ] T002 [US1] GAME-PLAYER-STATS-R002 Implement and bind the test for Query player statistics.
- [ ] T003 [US1] GAME-PLAYER-STATS-R003 Implement and bind the test for Calculate win rate.
- [ ] T004 [US1] GAME-PLAYER-STATS-R004 Implement and bind the test for Show stat breakdown.
- [ ] T005 [US2] GAME-PLAYER-STATS-R005 Implement and bind the test for Track play time.
- [ ] T006 [US2] GAME-PLAYER-STATS-R006 Implement and bind the test for Rank player statistics.
- [ ] T007 [US2] GAME-PLAYER-STATS-R007 Implement and bind the test for Generate career summary.
- [ ] T008 [US2] GAME-PLAYER-STATS-R008 Implement and bind the test for Reset statistics.
