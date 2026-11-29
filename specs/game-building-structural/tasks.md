# GAME-BUILDING-STRUCTURAL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-BUILDING-STRUCTURAL-R001 Implement and bind the test for Calculate load chain.
- [ ] T002 [US1] GAME-BUILDING-STRUCTURAL-R002 Implement and bind the test for Validate structural support.
- [ ] T003 [US1] GAME-BUILDING-STRUCTURAL-R003 Implement and bind the test for Detect weak points.
- [ ] T004 [US1] GAME-BUILDING-STRUCTURAL-R004 Implement and bind the test for Prevent unsupported placement.
- [ ] T005 [US1] GAME-BUILDING-STRUCTURAL-R005 Implement and bind the test for Cascade collapse on support removal.
