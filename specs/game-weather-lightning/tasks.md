# GAME-WEATHER-LIGHTNING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-WEATHER-LIGHTNING-R001 Implement and bind the test for Generate a lightning strike.
- [ ] T002 [US1] GAME-WEATHER-LIGHTNING-R002 Implement and bind the test for Play thunder sound.
- [ ] T003 [US1] GAME-WEATHER-LIGHTNING-R003 Implement and bind the test for Flash the sky.
- [ ] T004 [US2] GAME-WEATHER-LIGHTNING-R004 Implement and bind the test for Ignite fire.
- [ ] T005 [US2] GAME-WEATHER-LIGHTNING-R005 Implement and bind the test for Damage living entities.
- [ ] T006 [US2] GAME-WEATHER-LIGHTNING-R006 Implement and bind the test for Lightning chain.
