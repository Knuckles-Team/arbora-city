# GAME-ENVIRONMENT-LIGHTING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ENVIRONMENT-LIGHTING-R001 Implement and bind the test for Set global lighting.
- [ ] T002 [US1] GAME-ENVIRONMENT-LIGHTING-R002 Implement and bind the test for Set ambient lighting.
- [ ] T003 [US1] GAME-ENVIRONMENT-LIGHTING-R003 Implement and bind the test for Add a point light.
- [ ] T004 [US1] GAME-ENVIRONMENT-LIGHTING-R004 Implement and bind the test for Remove a point light.
- [ ] T005 [US2] GAME-ENVIRONMENT-LIGHTING-R005 Implement and bind the test for Set light color.
- [ ] T006 [US2] GAME-ENVIRONMENT-LIGHTING-R006 Implement and bind the test for Set light intensity.
- [ ] T007 [US2] GAME-ENVIRONMENT-LIGHTING-R007 Implement and bind the test for Toggle all lights.
