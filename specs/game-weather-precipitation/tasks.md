# GAME-WEATHER-PRECIPITATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEATHER-PRECIPITATION-R001 Implement and bind the test for Generate rain particles.
- [ ] T002 [US1] GAME-WEATHER-PRECIPITATION-R002 Implement and bind the test for Generate snow particles.
- [ ] T003 [US1] GAME-WEATHER-PRECIPITATION-R003 Implement and bind the test for Apply particle physics.
- [ ] T004 [US1] GAME-WEATHER-PRECIPITATION-R004 Implement and bind the test for Render particles.
- [ ] T005 [US2] GAME-WEATHER-PRECIPITATION-R005 Implement and bind the test for Wet surface effect.
- [ ] T006 [US2] GAME-WEATHER-PRECIPITATION-R006 Implement and bind the test for Form puddles.
- [ ] T007 [US2] GAME-WEATHER-PRECIPITATION-R007 Implement and bind the test for Snow accumulation.
- [ ] T008 [US2] GAME-WEATHER-PRECIPITATION-R008 Implement and bind the test for Particle collision.
