# CITY-TRAFFIC — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-TRAFFIC-R001 Implement and bind the test for A closed set of road classes.
- [ ] T002 [US1] CITY-TRAFFIC-R002 Implement and bind the test for Road class follows the traffic need.
- [ ] T003 [US1] CITY-TRAFFIC-R003 Implement and bind the test for Lane-matched junctions between classes.
- [ ] T004 [US1] CITY-TRAFFIC-R004 Implement and bind the test for Bridges, stacked roads and interchanges.
- [ ] T005 [US2] CITY-TRAFFIC-R005 Implement and bind the test for Junction control follows the road classes.
- [ ] T006 [US2] CITY-TRAFFIC-R006 Implement and bind the test for Vehicles follow lanes and congestion is real.
- [ ] T007 [US3] CITY-TRAFFIC-R007 Implement and bind the test for People route over walking, buses, trains and planes.
- [ ] T018 [US3] CITY-TRAFFIC-R008.7 Implement and bind the test for Model: one navigation configuration holds every Recast and Detour knob.
- [ ] T008 [US3] CITY-TRAFFIC-R008.1 Implement and bind the test for A Recast navmesh tile per chunk.
- [ ] T009 [US3] CITY-TRAFFIC-R008.2 Implement and bind the test for Hierarchical routing across walking and transit, refined by Detour.
- [ ] T010 [US3] CITY-TRAFFIC-R008.3 Implement and bind the test for Crowds avoid each other through the Detour crowd.
- [ ] T011 [US3] CITY-TRAFFIC-R008.4 Implement and bind the test for Citizen schedules are an explicit machine driven by events.
- [ ] T012 [US3] CITY-TRAFFIC-R008.5 Implement and bind the test for Wiring: schedules plan trips and crowds walk them.
- [ ] T013 [US3] CITY-TRAFFIC-R008.6 Implement and bind the test for Hot-path proof: citizens commute and avoid each other.
- [ ] T019 [US3] CITY-TRAFFIC-R008.8 Implement and bind the test for Refusal: a failed tile leaves its chunk unwalkable and routes refuse.
- [ ] T014 [US1] CITY-TRAFFIC-R008 Prove the rollup through its child rows: Pedestrians walk a navmesh, avoid each other and keep schedules (rollup).
- [ ] T015 [US1] CITY-TRAFFIC-R003.1 Implement and bind the test for Junction surfaces close against each arm's real end edge.
- [ ] T016 [US4] CITY-TRAFFIC-R009 Implement and bind the test for Traffic generation is seeded and capped.
- [ ] T017 [US4] CITY-TRAFFIC-R010 Implement and bind the test for Vehicles reroute around congestion.
- [ ] T020 [US5] CITY-TRAFFIC-R011.1 Implement and bind the test for Planet tiles take their floor from the field.
- [ ] T021 [US5] CITY-TRAFFIC-R011.2 Implement and bind the test for A dig opens a path and a collapse closes it.
- [ ] T022 [US5] CITY-TRAFFIC-R011.3 Implement and bind the test for Wiring: every walker uses the field tiles on a planet.
- [ ] T023 [US5] CITY-TRAFFIC-R011.4 Implement and bind the test for Hot-path proof: a citizen walks through a dug tunnel.
- [ ] T024 [US5] CITY-TRAFFIC-R011 Prove the rollup through its child rows: People walk on, in and under the ground (rollup).
