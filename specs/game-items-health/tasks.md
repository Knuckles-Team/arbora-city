# GAME-ITEMS-HEALTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ITEMS-HEALTH-R001 Implement and bind the test for Define a health item.
- [ ] T002 [US1] GAME-ITEMS-HEALTH-R002 Implement and bind the test for Use health item.
- [ ] T003 [US1] GAME-ITEMS-HEALTH-R003 Implement and bind the test for Regenerate health.
- [ ] T004 [US1] GAME-ITEMS-HEALTH-R004 Implement and bind the test for Show health on HUD.
- [ ] T005 [US1] GAME-ITEMS-HEALTH-R005 Implement and bind the test for Block health above max.
