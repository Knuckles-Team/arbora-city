# GAME-WEAPONS-BALLISTICS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-BALLISTICS-R001 Implement and bind the test for Calculate bullet trajectory.
- [ ] T002 [US1] GAME-WEAPONS-BALLISTICS-R002 Implement and bind the test for Apply bullet drop.
- [ ] T003 [US1] GAME-WEAPONS-BALLISTICS-R003 Implement and bind the test for Calculate damage falloff.
- [ ] T004 [US1] GAME-WEAPONS-BALLISTICS-R004 Implement and bind the test for Apply armor penetration.
- [ ] T005 [US2] GAME-WEAPONS-BALLISTICS-R005 Implement and bind the test for Handle ricochet.
- [ ] T006 [US2] GAME-WEAPONS-BALLISTICS-R006 Implement and bind the test for Calculate muzzle velocity.
- [ ] T007 [US2] GAME-WEAPONS-BALLISTICS-R007 Implement and bind the test for Calculate wind drift.
- [ ] T008 [US2] GAME-WEAPONS-BALLISTICS-R008 Implement and bind the test for Calculate bullet spread.
