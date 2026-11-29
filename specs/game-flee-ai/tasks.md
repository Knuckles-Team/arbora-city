# GAME-FLEE-AI — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-FLEE-AI-R001 Implement and bind the test for Detect a threat.
- [ ] T002 [US1] GAME-FLEE-AI-R002 Implement and bind the test for Enter flee state.
- [ ] T003 [US1] GAME-FLEE-AI-R003 Implement and bind the test for Calculate escape path.
- [ ] T004 [US1] GAME-FLEE-AI-R004 Implement and bind the test for Execute flee movement.
- [ ] T005 [US2] GAME-FLEE-AI-R005 Implement and bind the test for Exit flee state.
- [ ] T006 [US2] GAME-FLEE-AI-R006 Implement and bind the test for React to violence.
- [ ] T007 [US2] GAME-FLEE-AI-R007 Implement and bind the test for React to law enforcement.
- [ ] T008 [US2] GAME-FLEE-AI-R008 Implement and bind the test for Recover from panic.
