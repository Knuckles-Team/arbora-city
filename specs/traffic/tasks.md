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
