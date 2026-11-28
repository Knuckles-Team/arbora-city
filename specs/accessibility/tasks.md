# CITY-ACCESS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-ACCESS-R001.1 Implement and bind the test for Reduced motion calms every moving presentation.
- [ ] T002 [US2] CITY-ACCESS-R001.2 Implement and bind the test for No status is shown by colour alone.
- [ ] T003 [US3] CITY-ACCESS-R001.3 Implement and bind the test for Every audio cue has a caption.
- [ ] T004 [US4] CITY-ACCESS-R001.4 Implement and bind the test for Every panel has screen-reader text.
- [ ] T005 [US4] CITY-ACCESS-R001.5 Implement and bind the test for Every control is reachable by keyboard.
- [ ] T006 [US1] CITY-ACCESS-R001.6 Implement and bind the test for Accessibility settings persist.
- [ ] T007 [US1] CITY-ACCESS-R001.7 Implement and bind the test for Wiring: the runtime applies the settings to every consumer.
- [ ] T008 [US4] CITY-ACCESS-R001.8 Implement and bind the test for Hot-path proof: the city is operable without motion, colour or sound.
- [ ] T009 [US1] CITY-ACCESS-R001 Prove the rollup through its child rows: Everyone can read and operate the city (rollup).
