# GAME-RENDERING-SHADOWS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-RENDERING-SHADOWS-R001 Implement and bind the test for Generate shadow map.
- [ ] T002 [US1] GAME-RENDERING-SHADOWS-R002 Implement and bind the test for Apply shadow cascades.
- [ ] T003 [US1] GAME-RENDERING-SHADOWS-R003 Implement and bind the test for Filter shadow edges.
- [ ] T004 [US1] GAME-RENDERING-SHADOWS-R004 Implement and bind the test for Update shadow position.
- [ ] T005 [US2] GAME-RENDERING-SHADOWS-R005 Implement and bind the test for Cast shadows.
- [ ] T006 [US2] GAME-RENDERING-SHADOWS-R006 Implement and bind the test for Receive shadows.
- [ ] T007 [US2] GAME-RENDERING-SHADOWS-R007 Implement and bind the test for Cull invisible shadows.
- [ ] T008 [US2] GAME-RENDERING-SHADOWS-R008 Implement and bind the test for Toggle shadows.
