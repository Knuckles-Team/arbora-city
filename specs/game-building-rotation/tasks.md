# GAME-BUILDING-ROTATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-BUILDING-ROTATION-R001 Implement and bind the test for Rotate piece 90 degrees.
- [ ] T002 [US1] GAME-BUILDING-ROTATION-R002 Implement and bind the test for Flip piece horizontally.
- [ ] T003 [US1] GAME-BUILDING-ROTATION-R003 Implement and bind the test for Flip piece vertically.
- [ ] T004 [US1] GAME-BUILDING-ROTATION-R004 Implement and bind the test for Resize piece.
- [ ] T005 [US1] GAME-BUILDING-ROTATION-R005 Implement and bind the test for Rotate free-form.
