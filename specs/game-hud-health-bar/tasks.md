# GAME-HUD-HEALTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-HUD-HEALTH-R001 Implement and bind the test for Render health bar.
- [ ] T002 [US1] GAME-HUD-HEALTH-R002 Implement and bind the test for Update health bar value.
- [ ] T003 [US1] GAME-HUD-HEALTH-R003 Implement and bind the test for Change health bar color.
- [ ] T004 [US2] GAME-HUD-HEALTH-R004 Implement and bind the test for Animate health bar decrease.
- [ ] T005 [US2] GAME-HUD-HEALTH-R005 Implement and bind the test for Pulse health bar.
- [ ] T006 [US2] GAME-HUD-HEALTH-R006 Implement and bind the test for Toggle health bar visibility.
