# GAME-SETTINGS-INPUT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-SETTINGS-INPUT-R001 Implement and bind the test for Configure a key binding.
- [ ] T002 [US1] GAME-SETTINGS-INPUT-R002 Implement and bind the test for Set mouse sensitivity.
- [ ] T003 [US1] GAME-SETTINGS-INPUT-R003 Implement and bind the test for Set dead zone.
- [ ] T004 [US2] GAME-SETTINGS-INPUT-R004 Implement and bind the test for Reset input settings.
- [ ] T005 [US2] GAME-SETTINGS-INPUT-R005 Implement and bind the test for Save input settings.
- [ ] T006 [US2] GAME-SETTINGS-INPUT-R006 Implement and bind the test for Load input settings.
