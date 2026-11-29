# GAME-ITEMS-AMMO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ITEMS-AMMO-R001 Implement and bind the test for Define an ammo type.
- [ ] T002 [US1] GAME-ITEMS-AMMO-R002 Implement and bind the test for Pick up ammo.
- [ ] T003 [US1] GAME-ITEMS-AMMO-R003 Implement and bind the test for Consume ammo.
- [ ] T004 [US1] GAME-ITEMS-AMMO-R004 Implement and bind the test for Check ammo count.
- [ ] T005 [US1] GAME-ITEMS-AMMO-R005 Implement and bind the test for Show ammo on HUD.
