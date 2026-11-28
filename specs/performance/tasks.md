# CITY-PERF — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-PERF-R001 Implement and bind the test for Batched meshes per material set.
- [ ] T002 [US1] CITY-PERF-R002 Implement and bind the test for Instancing for repeated pieces.
- [ ] T003 [US1] CITY-PERF-R003 Implement and bind the test for Chunks stream the kit on demand.
- [ ] T004 [US1] CITY-PERF-R004 Implement and bind the test for Distance levels of detail.
- [ ] T005 [US1] CITY-PERF-R005 Implement and bind the test for World generation runs in a worker.
- [ ] T006 [US2] CITY-PERF-R006 Implement and bind the test for Baked lighting and quality tiers.
- [ ] T007 [US2] CITY-PERF-R007 Implement and bind the test for The performance HUD.
- [ ] T008 [US2] CITY-PERF-R009 Implement and bind the test for Leak monitoring.
- [ ] T009 [US1] CITY-PERF-R008 Implement and bind the test for Deterministic CI budgets.
