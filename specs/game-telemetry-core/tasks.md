# GAME-TELEMETRY-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-TELEMETRY-CORE-R001 Implement and bind the test for Collect frame rate.
- [ ] T002 [US1] GAME-TELEMETRY-CORE-R002 Implement and bind the test for Collect memory usage.
- [ ] T003 [US1] GAME-TELEMETRY-CORE-R003 Implement and bind the test for Collect network latency.
- [ ] T004 [US1] GAME-TELEMETRY-CORE-R004 Implement and bind the test for Collect session duration.
- [ ] T005 [US2] GAME-TELEMETRY-CORE-R005 Implement and bind the test for Report metrics.
- [ ] T006 [US2] GAME-TELEMETRY-CORE-R006 Implement and bind the test for Collect player actions.
- [ ] T007 [US2] GAME-TELEMETRY-CORE-R007 Implement and bind the test for Generate report.
- [ ] T008 [US2] GAME-TELEMETRY-CORE-R008 Implement and bind the test for Export telemetry data.
