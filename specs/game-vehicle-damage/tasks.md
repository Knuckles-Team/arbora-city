# GAME-VEHICLE-DAMAGE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-VEHICLE-DAMAGE-R001 Implement and bind the test for Apply vehicle damage.
- [ ] T002 [US1] GAME-VEHICLE-DAMAGE-R002 Implement and bind the test for Visualize damage.
- [ ] T003 [US1] GAME-VEHICLE-DAMAGE-R003 Implement and bind the test for Affect handling with damage.
- [ ] T004 [US1] GAME-VEHICLE-DAMAGE-R004 Implement and bind the test for Smoke from damage.
- [ ] T005 [US1] GAME-VEHICLE-DAMAGE-R005 Implement and bind the test for Destroy vehicle.
