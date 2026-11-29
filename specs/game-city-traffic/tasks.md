# GAME-CITY-TRAFFIC — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-CITY-TRAFFIC-R001 Implement and bind the test for Generate traffic.
- [ ] T002 [US1] GAME-CITY-TRAFFIC-R002 Implement and bind the test for Simulate vehicle flow.
- [ ] T003 [US1] GAME-CITY-TRAFFIC-R003 Implement and bind the test for Handle intersections.
- [ ] T004 [US2] GAME-CITY-TRAFFIC-R004 Implement and bind the test for Simulate traffic lights.
- [ ] T005 [US2] GAME-CITY-TRAFFIC-R005 Implement and bind the test for Detect congestion.
- [ ] T006 [US2] GAME-CITY-TRAFFIC-R006 Implement and bind the test for Reroute traffic.
