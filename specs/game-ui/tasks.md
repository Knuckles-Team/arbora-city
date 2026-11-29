# GAME-UI — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-UI-R001 Prove the rollup through its child rows: Main menu.
- [ ] T002 [US1] GAME-UI-R001.1 Implement and bind the test for Menu render time.
- [ ] T003 [US1] GAME-UI-R002 Prove the rollup through its child rows: Wanted stars.
- [ ] T004 [US1] GAME-UI-R002.1 Implement and bind the test for Star update timing.
- [ ] T005 [US2] GAME-UI-R003 Implement and bind the test for Minimap.
- [ ] T006 [US2] GAME-UI-R004 Implement and bind the test for Mission text.
- [ ] T007 [US2] GAME-UI-R005 Prove the rollup through its child rows: Settings panel.
- [ ] T008 [US2] GAME-UI-R005.1 Implement and bind the test for Settings applies volume.
