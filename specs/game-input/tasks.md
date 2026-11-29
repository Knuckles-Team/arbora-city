# GAME-INPUT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-INPUT-R001 Implement and bind the test for Map keyboard keys to actions.
- [ ] T002 [US1] GAME-INPUT-R002 Implement and bind the test for Map mouse buttons to actions.
- [ ] T003 [US1] GAME-INPUT-R003 Implement and bind the test for Read key state.
- [ ] T004 [US1] GAME-INPUT-R004 Implement and bind the test for Read mouse state.
- [ ] T005 [US2] GAME-INPUT-R005 Implement and bind the test for Configure input bindings.
- [ ] T006 [US2] GAME-INPUT-R006 Implement and bind the test for Detect key press.
- [ ] T007 [US2] GAME-INPUT-R007 Implement and bind the test for Handle input events.
- [ ] T008 [US2] GAME-INPUT-R008 Implement and bind the test for Reset input bindings.
