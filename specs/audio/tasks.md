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
- [ ] T011 [US4] CITY-AUDIO-R002 Implement and bind the test for The audio module renders its patches into a buffer pool at start.
- [ ] T012 [US4] CITY-AUDIO-R003 Implement and bind the test for The default city bed starts within two seconds at half volume.
- [ ] T013 [US4] CITY-AUDIO-R004 Implement and bind the test for Hostile actions sound at the camera position.
- [ ] T014 [US4] CITY-AUDIO-R005 Implement and bind the test for The player's vehicle engine starts on entry and follows speed.
- [ ] T015 [US3] CITY-AUDIO-R006 Implement and bind the test for Mute silences everything within one frame and shows an indicator.
- [ ] T016 [US3] CITY-AUDIO-R007 Implement and bind the test for Pause and resume hold the audio state.
- [ ] T017 [US3] CITY-AUDIO-R008 Implement and bind the test for Audio groups route voices and set priority.
- [ ] T018 [US3] CITY-AUDIO-R009 Implement and bind the test for The mixer ducks, prioritizes and fades groups.
- [ ] T019 [US5] CITY-AUDIO-R010 Implement and bind the test for Reverb by space type, zone and transition.
- [ ] T020 [US5] CITY-AUDIO-R011 Implement and bind the test for Echo is a bounded delay with feedback.
- [ ] T021 [US5] CITY-AUDIO-R012 Implement and bind the test for Walls block and muffle sound.
- [ ] T022 [US2] CITY-AUDIO-R013 Implement and bind the test for Doppler shift and voice lifetime for every moving source.
- [ ] T023 [US1] CITY-AUDIO-R014 Implement and bind the test for Random ambient events and clean stops.
- [ ] T024 [US1] CITY-AUDIO-R015 Implement and bind the test for Footsteps follow the surface and the pace.
- [ ] T025 [US2] CITY-AUDIO-R016 Implement and bind the test for Hit sounds confirm hits, headshots and kills.
- [ ] T026 [US2] CITY-AUDIO-R017 Implement and bind the test for Impacts sound by material and force.
- [ ] T027 [US1] CITY-AUDIO-R018 Implement and bind the test for Music is synthesized, layered and follows the situation.
- [ ] T028 [US2] CITY-AUDIO-R019 Implement and bind the test for Vehicle engines have gears, tyre squeal and interiors.
- [ ] T029 [US6] CITY-AUDIO-R020.1 Implement and bind the test for A biome bed follows place, wind and season.
- [ ] T030 [US6] CITY-AUDIO-R020.2 Implement and bind the test for Water sounds come from where the water is.
- [ ] T031 [US6] CITY-AUDIO-R020.3 Implement and bind the test for Caves and valleys return the sound.
- [ ] T032 [US6] CITY-AUDIO-R020.4 Implement and bind the test for Animals, storms and fire are heard at their place.
- [ ] T033 [US6] CITY-AUDIO-R020.5 Implement and bind the test for Wiring: one listener step drives the land sound.
- [ ] T034 [US6] CITY-AUDIO-R020.6 Implement and bind the test for Hot-path proof: from the forest to the cave.
- [ ] T035 [US6] CITY-AUDIO-R020 Prove the rollup through its child rows: The land has its own sound (rollup).
- [ ] T036 [US6] CITY-AUDIO-R021 Implement and bind the test for The ship is heard from the silence of space to the wind over a city.
