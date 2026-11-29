# GAME-WEAPONS-DAMAGE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-DAMAGE-R001 Implement and bind the test for Apply damage to a target.
- [ ] T002 [US1] GAME-WEAPONS-DAMAGE-R002 Implement and bind the test for Reduce health by damage.
- [ ] T003 [US1] GAME-WEAPONS-DAMAGE-R003 Implement and bind the test for Mitigate damage with armor.
- [ ] T004 [US1] GAME-WEAPONS-DAMAGE-R004 Implement and bind the test for Reduce armor by damage.
- [ ] T005 [US2] GAME-WEAPONS-DAMAGE-R005 Implement and bind the test for Calculate hit zone multiplier.
- [ ] T006 [US2] GAME-WEAPONS-DAMAGE-R006 Implement and bind the test for Trigger death.
- [ ] T007 [US2] GAME-WEAPONS-DAMAGE-R007 Implement and bind the test for Track damage source.
- [ ] T008 [US2] GAME-WEAPONS-DAMAGE-R008 Implement and bind the test for Damage type handling.
