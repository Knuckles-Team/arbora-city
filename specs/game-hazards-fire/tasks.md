# GAME-HAZARDS-FIRE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-HAZARDS-FIRE-R001 Implement and bind the test for Place fire.
- [ ] T002 [US1] GAME-HAZARDS-FIRE-R002 Implement and bind the test for Spread fire.
- [ ] T003 [US1] GAME-HAZARDS-FIRE-R003 Implement and bind the test for Damage entities by fire.
- [ ] T004 [US2] GAME-HAZARDS-FIRE-R004 Implement and bind the test for Burn objects.
- [ ] T005 [US2] GAME-HAZARDS-FIRE-R005 Implement and bind the test for Extinguish fire.
- [ ] T006 [US2] GAME-HAZARDS-FIRE-R006 Implement and bind the test for Render fire effect.
