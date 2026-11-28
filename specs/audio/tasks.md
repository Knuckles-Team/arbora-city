# CITY-AUDIO — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US3] CITY-AUDIO-R001.1 Implement and bind the test for One audio engine with buses, volume and mute.
- [ ] T002 [US1] CITY-AUDIO-R001.2 Implement and bind the test for Spatial voices follow the camera.
- [ ] T003 [US1] CITY-AUDIO-R001.3 Implement and bind the test for Ambient beds follow the district, the time of day and the camera height.
- [ ] T004 [US2] CITY-AUDIO-R001.4 Implement and bind the test for Vehicle engines are synthesized from speed.
- [ ] T005 [US2] CITY-AUDIO-R001.5 Implement and bind the test for Sirens and event cues follow the platform events.
- [ ] T006 [US2] CITY-AUDIO-R001.6 Implement and bind the test for Interface sounds mark control steps.
- [ ] T007 [US1] CITY-AUDIO-R001.7 Implement and bind the test for Every sound is synthesized; no audio file ships.
- [ ] T008 [US1] CITY-AUDIO-R001.8 Implement and bind the test for Wiring: the runtime starts audio and feeds it each frame.
- [ ] T009 [US1] CITY-AUDIO-R001.9 Implement and bind the test for Hot-path proof: the mix follows place, time and events.
- [ ] T010 [US1] CITY-AUDIO-R001 Prove the rollup through its child rows: The city sounds like its districts, its traffic and its alerts (rollup).
