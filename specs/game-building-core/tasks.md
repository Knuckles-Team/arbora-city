# GAME-BUILDING-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-BUILDING-CORE-R001 Implement and bind the test for Place piece on grid.
- [ ] T002 [US1] GAME-BUILDING-CORE-R002 Implement and bind the test for Snap to connection points.
- [ ] T003 [US1] GAME-BUILDING-CORE-R003 Implement and bind the test for Validate structural support.
- [ ] T004 [US1] GAME-BUILDING-CORE-R004 Implement and bind the test for Prevent piece clipping.
- [ ] T005 [US1] GAME-BUILDING-CORE-R005 Implement and bind the test for Preview placement before placing.
