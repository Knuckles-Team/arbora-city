# GAME-TROPHIES — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-TROPHIES-R001 Implement and bind the test for Unlock a trophy.
- [ ] T002 [US1] GAME-TROPHIES-R002 Implement and bind the test for Display unlocked trophies.
- [ ] T003 [US1] GAME-TROPHIES-R003 Implement and bind the test for Sync trophies across platforms.
- [ ] T004 [US2] GAME-TROPHIES-R004 Implement and bind the test for Check trophy status.
- [ ] T005 [US2] GAME-TROPHIES-R005 Implement and bind the test for Earn a trophy.
- [ ] T006 [US2] GAME-TROPHIES-R006 Implement and bind the test for Show trophy rarity.
