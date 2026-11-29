# GAME-WEAPONS-PICKUP — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-PICKUP-R001 Implement and bind the test for Detect weapon proximity.
- [ ] T002 [US1] GAME-WEAPONS-PICKUP-R002 Implement and bind the test for Show pickup prompt.
- [ ] T003 [US1] GAME-WEAPONS-PICKUP-R003 Implement and bind the test for Transfer weapon to inventory.
- [ ] T004 [US1] GAME-WEAPONS-PICKUP-R004 Implement and bind the test for Play pickup animation.
