# CITY-CONTROL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-CONTROL-R001.1 Implement and bind the test for One control action machine.
- [ ] T002 [US1] CITY-CONTROL-R001.2 Implement and bind the test for One confirm dialog shows the plan and waits for the person.
- [ ] T003 [US1] CITY-CONTROL-R001.3 Implement and bind the test for Arbora authorizes every action; the city decides nothing.
- [ ] T004 [US1] CITY-CONTROL-R001.4 Implement and bind the test for Wiring: the runtime builds one controller over the source.
- [ ] T005 [US1] CITY-CONTROL-R001.5 Implement and bind the test for Hot-path proof: a tool run previews, confirms and runs once.
- [ ] T006 [US1] CITY-CONTROL-R001 Prove the rollup through its child rows: Every city write previews, confirms and runs through Arbora (rollup).
- [ ] T007 [US1] CITY-CONTROL-R002.1 Implement and bind the test for A connector building lists and runs its tools.
- [ ] T008 [US2] CITY-CONTROL-R002.2 Implement and bind the test for Approvals wait at a building's door and are decided in place.
- [ ] T009 [US3] CITY-CONTROL-R002.3 Implement and bind the test for The planning office decides evolution proposals.
- [ ] T010 [US2] CITY-CONTROL-R002.4 Implement and bind the test for Wiring: triggers and selection open the control panels.
- [ ] T011 [US2] CITY-CONTROL-R002.5 Implement and bind the test for Hot-path proof: approve, veto and decide in place.
- [ ] T012 [US1] CITY-CONTROL-R002 Prove the rollup through its child rows: Buildings are control points: tools, approvals and proposals (rollup).
- [ ] T013 [US4] CITY-CONTROL-R003.1 Implement and bind the test for A mission follows a run or a work item as an explicit machine.
- [ ] T014 [US4] CITY-CONTROL-R003.2 Implement and bind the test for A person rides along with a run.
- [ ] T015 [US5] CITY-CONTROL-R003.3 Implement and bind the test for The city-wide alert level shows the security stream.
- [ ] T016 [US4] CITY-CONTROL-R003.4 Implement and bind the test for Wiring: events reach the mission and the alert level.
- [ ] T017 [US4] CITY-CONTROL-R003.5 Implement and bind the test for Hot-path proof: follow a run, ride along and see the alert level rise.
- [ ] T018 [US1] CITY-CONTROL-R003 Prove the rollup through its child rows: Missions follow real work, and the alert level shows the system's threat (rollup).
