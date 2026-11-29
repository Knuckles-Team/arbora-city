# GAME-RANK-TIERS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-RANK-TIERS-R001 Implement and bind the test for Define a rank tier.
- [ ] T002 [US1] GAME-RANK-TIERS-R002 Implement and bind the test for Place a player in a rank.
- [ ] T003 [US1] GAME-RANK-TIERS-R003 Implement and bind the test for Advance a rank tier.
- [ ] T004 [US1] GAME-RANK-TIERS-R004 Implement and bind the test for Decay a rank tier.
- [ ] T005 [US2] GAME-RANK-TIERS-R005 Implement and bind the test for Display current rank.
- [ ] T006 [US2] GAME-RANK-TIERS-R006 Implement and bind the test for Calculate MMR change.
- [ ] T007 [US2] GAME-RANK-TIERS-R007 Implement and bind the test for Show rank progress.
- [ ] T008 [US2] GAME-RANK-TIERS-R008 Implement and bind the test for Reset ranked standings.
