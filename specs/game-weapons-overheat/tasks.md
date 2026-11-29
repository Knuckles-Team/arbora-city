# GAME-WEAPONS-OVERHEAT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEAPONS-OVERHEAT-R001 Implement and bind the test for Increase weapon heat.
- [ ] T002 [US1] GAME-WEAPONS-OVERHEAT-R002 Implement and bind the test for Decrease weapon heat.
- [ ] T003 [US1] GAME-WEAPONS-OVERHEAT-R003 Implement and bind the test for Display heat gauge.
- [ ] T004 [US1] GAME-WEAPONS-OVERHEAT-R004 Implement and bind the test for Overheat weapon.
- [ ] T005 [US1] GAME-WEAPONS-OVERHEAT-R005 Implement and bind the test for Prevent firing when hot.
