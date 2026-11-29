# GAME-AI-WEAPON-SELECT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AI-WEAPON-SELECT-R001 Implement and bind the test for Select best weapon.
- [ ] T002 [US1] GAME-AI-WEAPON-SELECT-R002 Implement and bind the test for Prefer weapon by range.
- [ ] T003 [US1] GAME-AI-WEAPON-SELECT-R003 Implement and bind the test for Switch weapons.
- [ ] T004 [US1] GAME-AI-WEAPON-SELECT-R004 Implement and bind the test for Pick up available weapon.
