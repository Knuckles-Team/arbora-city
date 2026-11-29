# GAME-ITEMS-COOLDOWN — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ITEMS-COOLDOWN-R001 Implement and bind the test for Set item cooldown.
- [ ] T002 [US1] GAME-ITEMS-COOLDOWN-R002 Implement and bind the test for Display cooldown timer.
- [ ] T003 [US1] GAME-ITEMS-COOLDOWN-R003 Implement and bind the test for Interrupt cooldown on damage.
