# GAME-CAMERA — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-CAMERA-R001 Implement and bind the test for Set first-person view.
- [ ] T002 [US1] GAME-CAMERA-R002 Implement and bind the test for Set third-person view.
- [ ] T003 [US1] GAME-CAMERA-R003 Implement and bind the test for Adjust field of view.
- [ ] T004 [US1] GAME-CAMERA-R004 Implement and bind the test for Apply camera shake.
- [ ] T005 [US2] GAME-CAMERA-R005 Implement and bind the test for Smooth camera rotation.
- [ ] T006 [US2] GAME-CAMERA-R006 Implement and bind the test for Set camera target.
- [ ] T007 [US2] GAME-CAMERA-R007 Implement and bind the test for Clamp camera angles.
- [ ] T008 [US2] GAME-CAMERA-R008 Implement and bind the test for Transition view modes.
