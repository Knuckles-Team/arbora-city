# GAME-PHYSICS-EXPLOSION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-PHYSICS-EXPLOSION-R001 Implement and bind the test for Calculate blast radius.
- [ ] T002 [US1] GAME-PHYSICS-EXPLOSION-R002 Implement and bind the test for Apply explosion force.
- [ ] T003 [US1] GAME-PHYSICS-EXPLOSION-R003 Implement and bind the test for Calculate damage.
- [ ] T004 [US1] GAME-PHYSICS-EXPLOSION-R004 Implement and bind the test for Propagate shockwave.
- [ ] T005 [US1] GAME-PHYSICS-EXPLOSION-R005 Implement and bind the test for Destroy objects in blast.
