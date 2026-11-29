# GAME-WEAPONS-RECOIL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-RECOIL-R001 Implement and bind the test for Apply recoil force.
- [ ] T002 [US1] GAME-WEAPONS-RECOIL-R002 Implement and bind the test for Define recoil pattern.
- [ ] T003 [US1] GAME-WEAPONS-RECOIL-R003 Implement and bind the test for Recover from recoil.
- [ ] T004 [US1] GAME-WEAPONS-RECOIL-R004 Implement and bind the test for Reduce recoil with attachment.
