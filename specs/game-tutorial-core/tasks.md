# GAME-TUTORIAL-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-TUTORIAL-CORE-R001 Implement and bind the test for Start the tutorial.
- [ ] T002 [US1] GAME-TUTORIAL-CORE-R002 Implement and bind the test for Show tutorial step.
- [ ] T003 [US1] GAME-TUTORIAL-CORE-R003 Implement and bind the test for Advance tutorial step.
- [ ] T004 [US1] GAME-TUTORIAL-CORE-R004 Implement and bind the test for Skip tutorial.
- [ ] T005 [US2] GAME-TUTORIAL-CORE-R005 Implement and bind the test for Complete tutorial.
- [ ] T006 [US2] GAME-TUTORIAL-CORE-R006 Implement and bind the test for Track tutorial progress.
- [ ] T007 [US2] GAME-TUTORIAL-CORE-R007 Implement and bind the test for Repeat a tutorial step.
- [ ] T008 [US2] GAME-TUTORIAL-CORE-R008 Implement and bind the test for Trigger tutorial by action.
