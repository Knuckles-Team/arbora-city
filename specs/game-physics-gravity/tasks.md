# GAME-PHYSICS-GRAVITY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PHYSICS-GRAVITY-R001 Implement and bind the test for Apply gravity.
- [ ] T002 [US1] GAME-PHYSICS-GRAVITY-R002 Implement and bind the test for Integrate velocity.
- [ ] T003 [US1] GAME-PHYSICS-GRAVITY-R003 Implement and bind the test for Apply drag.
- [ ] T004 [US1] GAME-PHYSICS-GRAVITY-R004 Implement and bind the test for Move kinematic body.
- [ ] T005 [US2] GAME-PHYSICS-GRAVITY-R005 Implement and bind the test for Bounce a body.
- [ ] T006 [US2] GAME-PHYSICS-GRAVITY-R006 Implement and bind the test for Zero gravity.
- [ ] T007 [US2] GAME-PHYSICS-GRAVITY-R007 Implement and bind the test for Simulate weight.
- [ ] T008 [US2] GAME-PHYSICS-GRAVITY-R008 Implement and bind the test for Apply force.
