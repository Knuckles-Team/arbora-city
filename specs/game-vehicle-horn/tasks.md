# GAME-VEHICLE-HORN — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-VEHICLE-HORN-R001 Implement and bind the test for Activate vehicle horn.
- [ ] T002 [US1] GAME-VEHICLE-HORN-R002 Implement and bind the test for Deactivate vehicle horn.
- [ ] T003 [US1] GAME-VEHICLE-HORN-R003 Implement and bind the test for Set horn duration.
