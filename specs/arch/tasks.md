# CITY-ARCH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-ARCH-R001 Implement and bind the test for Identifiers and records follow the state contracts.
- [ ] T002 [US1] CITY-ARCH-R002 Implement and bind the test for Large positions are addresses, never float32 vertex data.
- [ ] T003 [US1] CITY-ARCH-R003 Implement and bind the test for Local frames rebase at tick boundaries and attach to moving vessels.
- [ ] T004 [US1] CITY-ARCH-R004 Implement and bind the test for Physical travel hands one actor between frames through one machine.
- [ ] T005 [US2] CITY-ARCH-R005 Implement and bind the test for Streaming work is prioritised, bounded and discardable.
- [ ] T006 [US2] CITY-ARCH-R006 Implement and bind the test for Simulation runs at fixed rates and demotes remote areas to summaries.
- [ ] T007 [US2] CITY-ARCH-R007 Implement and bind the test for The renderer, persistence service and session host follow stated limits.
- [ ] T008 [US3] CITY-ARCH-R008 Implement and bind the test for Acceptance scenario: globe to settlement and orbit to doorstep.
- [ ] T009 [US3] CITY-ARCH-R009 Implement and bind the test for Acceptance scenario: moving interior and interrupted approach.
- [ ] T010 [US3] CITY-ARCH-R010 Implement and bind the test for Acceptance scenario: city aggregation and the device and server soak.
