# GAME-WEATHER-TIME — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEATHER-TIME-R001 Implement and bind the test for Progress day-night cycle.
- [ ] T002 [US1] GAME-WEATHER-TIME-R002 Implement and bind the test for Render sunrise.
- [ ] T003 [US1] GAME-WEATHER-TIME-R003 Implement and bind the test for Render sunset.
- [ ] T004 [US1] GAME-WEATHER-TIME-R004 Implement and bind the test for Adjust ambient light.
- [ ] T005 [US2] GAME-WEATHER-TIME-R005 Implement and bind the test for Adjust sun position.
- [ ] T006 [US2] GAME-WEATHER-TIME-R006 Implement and bind the test for Enable night vision.
- [ ] T007 [US2] GAME-WEATHER-TIME-R007 Implement and bind the test for Moon phase tracking.
- [ ] T008 [US2] GAME-WEATHER-TIME-R008 Implement and bind the test for Time-based NPC behavior.
