# GAME-NETWORKING-LATENCY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-NETWORKING-LATENCY-R001 Implement and bind the test for Predict client actions locally.
- [ ] T002 [US1] GAME-NETWORKING-LATENCY-R002 Implement and bind the test for Receive server state.
- [ ] T003 [US1] GAME-NETWORKING-LATENCY-R003 Implement and bind the test for Reconcile client with server.
- [ ] T004 [US1] GAME-NETWORKING-LATENCY-R004 Implement and bind the test for Rollback client state.
- [ ] T005 [US2] GAME-NETWORKING-LATENCY-R005 Implement and bind the test for Replay client actions.
- [ ] T006 [US2] GAME-NETWORKING-LATENCY-R006 Implement and bind the test for Smooth interpolation.
- [ ] T007 [US2] GAME-NETWORKING-LATENCY-R007 Implement and bind the test for Measure latency continuously.
- [ ] T008 [US2] GAME-NETWORKING-LATENCY-R008 Implement and bind the test for Adjust prediction window.
