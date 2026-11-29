# GAME-BUILDING-UNDO-REDO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-BUILDING-UNDO-REDO-R001 Implement and bind the test for Record build actions.
- [ ] T002 [US1] GAME-BUILDING-UNDO-REDO-R002 Implement and bind the test for Undo last action.
- [ ] T003 [US1] GAME-BUILDING-UNDO-REDO-R003 Implement and bind the test for Redo previously undone action.
- [ ] T004 [US1] GAME-BUILDING-UNDO-REDO-R004 Implement and bind the test for Maintain unlimited history.
