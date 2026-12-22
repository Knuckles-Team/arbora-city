# CITY-MULTISCALE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-MULTISCALE-R001.1 Implement and bind the test for S0 Galaxy frame.
- [ ] T002 [US1] CITY-MULTISCALE-R001.2 Implement and bind the test for S1 Solar system frame.
- [ ] T003 [US1] CITY-MULTISCALE-R001.3 Implement and bind the test for S2 Planet approach frame.
- [ ] T004 [US1] CITY-MULTISCALE-R001.4 Implement and bind the test for S3 Planet surface frame.
- [ ] T005 [US1] CITY-MULTISCALE-R001.5 Implement and bind the test for S4 City and colony frame.
- [ ] T006 [US1] CITY-MULTISCALE-R001.6 Implement and bind the test for S5 Building interior frame.
- [ ] T007 [US1] CITY-MULTISCALE-R001.7 Implement and bind the test for S6 Room detail frame.
- [ ] T008 [US1] CITY-MULTISCALE-R001 Prove the rollup through its child rows: The scale ladder (rollup).
- [ ] T009 [US1] CITY-MULTISCALE-R002.1 Implement and bind the test for A ship is a moving frame.
- [ ] T010 [US1] CITY-MULTISCALE-R002.2 Implement and bind the test for Boarding hands the avatar to the ship frame.
- [ ] T011 [US1] CITY-MULTISCALE-R002.3 Implement and bind the test for Doors and hatches attach real frames.
- [ ] T012 [US1] CITY-MULTISCALE-R002.4 Implement and bind the test for Ship class sets the travel envelope.
- [ ] T013 [US1] CITY-MULTISCALE-R002.5 Implement and bind the test for Ship state persists in its frame.
- [ ] T014 [US1] CITY-MULTISCALE-R002 Prove the rollup through its child rows: Ships are moving frames (rollup).
- [ ] T015 [US2] CITY-MULTISCALE-R003.1 Implement and bind the test for Continuous space navigation.
- [ ] T016 [US2] CITY-MULTISCALE-R003.2 Implement and bind the test for Time compression modes.
- [ ] T017 [US2] CITY-MULTISCALE-R003.3 Implement and bind the test for Journey management.
- [ ] T018 [US2] CITY-MULTISCALE-R003.4 Implement and bind the test for Routes between planets.
- [ ] T019 [US2] CITY-MULTISCALE-R003 Prove the rollup through its child rows: Interplanetary travel (rollup).
- [ ] T020 [US3] CITY-MULTISCALE-R004.1 Implement and bind the test for Any scale to any scale.
- [ ] T021 [US3] CITY-MULTISCALE-R004.2 Implement and bind the test for Same-body zoom is camera navigation.
- [ ] T022 [US3] CITY-MULTISCALE-R004.3 Implement and bind the test for Geometry streams without a load.
- [ ] T023 [US3] CITY-MULTISCALE-R004.4 Implement and bind the test for Procedural textures stay offline.
- [ ] T024 [US3] CITY-MULTISCALE-R004 Prove the rollup through its child rows: Seamless scale transitions (rollup).
- [ ] T025 [US4] CITY-MULTISCALE-R005.1 Implement and bind the test for Galaxy map budget.
- [ ] T026 [US4] CITY-MULTISCALE-R005.2 Implement and bind the test for Street level budget.
- [ ] T027 [US4] CITY-MULTISCALE-R005.3 Implement and bind the test for Room close-up detail.
- [ ] T028 [US4] CITY-MULTISCALE-R005 Prove the rollup through its child rows: Multi-scale rendering (rollup).
- [ ] T029 [US3] CITY-MULTISCALE-R006.1 Implement and bind the test for Gravity from 0.62 to 24.79 m/s2.
- [ ] T030 [US3] CITY-MULTISCALE-R006.2 Implement and bind the test for Vehicle acceleration and terminal speed follow gravity and air.
- [ ] T031 [US3] CITY-MULTISCALE-R006.3 Implement and bind the test for Collision per scale.
- [ ] T032 [US3] CITY-MULTISCALE-R006 Prove the rollup through its child rows: Multi-scale physics and collision (rollup).
- [ ] T033 [US1] CITY-MULTISCALE-R007.1 Implement and bind the test for Ships are read through ship stats.
- [ ] T034 [US1] CITY-MULTISCALE-R007.2 Implement and bind the test for Scale class labels show in the atlas.
- [ ] T035 [US1] CITY-MULTISCALE-R007.3 Implement and bind the test for A ship build edit refreshes its travel envelope.
- [ ] T036 [US1] CITY-MULTISCALE-R007 Prove the rollup through its child rows: Ship interface for travel (rollup).
- [ ] T037 [US2] CITY-MULTISCALE-R008.1 Implement and bind the test for Surface to orbit launch.
- [ ] T038 [US2] CITY-MULTISCALE-R008.2 Implement and bind the test for Orbit insertion and circularisation.
- [ ] T039 [US2] CITY-MULTISCALE-R008.3 Implement and bind the test for Hohmann transfer.
- [ ] T040 [US2] CITY-MULTISCALE-R008.4 Implement and bind the test for Gravity assist.
- [ ] T041 [US2] CITY-MULTISCALE-R008.5 Implement and bind the test for Atmospheric entry.
- [ ] T042 [US2] CITY-MULTISCALE-R008.6 Implement and bind the test for Precision landing.
- [ ] T043 [US2] CITY-MULTISCALE-R008 Prove the rollup through its child rows: Launch, orbit, transfer and landing (rollup).
- [ ] T044 [US1] CITY-MULTISCALE-R009.1 Implement and bind the test for Wiring: the simulation step updates frames, journeys and ships.
- [ ] T045 [US1] CITY-MULTISCALE-R009.2 Implement and bind the test for Hot-path proof: launch, fly, land and zoom without a load.
- [ ] T046 [US1] CITY-MULTISCALE-R009 Prove the rollup through its child rows: Travel wiring and browser proof (rollup).
- [ ] T047 [US1] CITY-MULTISCALE-R004.5 Implement and bind the test for Hot-path proof: a descent from space to a street has no cut.
- [ ] T048 [US1] CITY-MULTISCALE-R010 Implement and bind the test for A pilot flies the ship by hand low over the land.
