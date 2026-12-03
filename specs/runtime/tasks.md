# CITY-RUNTIME — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-RUNTIME-R001.1 Implement and bind the test for The simulation worker steps on a fixed 20 Hz tick.
- [ ] T002 [US1] CITY-RUNTIME-R001.2 Implement and bind the test for One snapshot layout carries every moving entity.
- [ ] T003 [US1] CITY-RUNTIME-R001.3 Implement and bind the test for Snapshots cross by transfer, or by shared memory when the page is isolated.
- [ ] T004 [US1] CITY-RUNTIME-R001.4 Implement and bind the test for The render interpolates between the two newest snapshots.
- [ ] T005 [US1] CITY-RUNTIME-R001.5 Implement and bind the test for The render runs in a worker on an offscreen canvas where it can.
- [ ] T006 [US1] CITY-RUNTIME-R001.6 Implement and bind the test for Wiring: the runtime starts the sim worker and the render host.
- [ ] T007 [US1] CITY-RUNTIME-R001.7 Implement and bind the test for Hot-path proof: a mounted city ticks in the worker and draws interpolated frames.
- [ ] T008 [US1] CITY-RUNTIME-R001 Prove the rollup through its child rows: The simulation runs in a worker on a fixed tick, and the render interpolates (rollup).
- [ ] T009 [US2] CITY-RUNTIME-R002.1 Implement and bind the test for Simulation steps read no clock and no unseeded random value.
- [ ] T010 [US2] CITY-RUNTIME-R002.2 Implement and bind the test for A seed and a tick-stamped input log reproduce the city.
- [ ] T011 [US3] CITY-RUNTIME-R002.3 Implement and bind the test for One clock machine owns pause, speed and time of day.
- [ ] T012 [US2] CITY-RUNTIME-R002.4 Implement and bind the test for A bug report bundle replays offline.
- [ ] T013 [US2] CITY-RUNTIME-R002.5 Implement and bind the test for Wiring: the worker logs and digests every tick it runs.
- [ ] T014 [US2] CITY-RUNTIME-R002.6 Implement and bind the test for Hot-path proof: a browser run replays to the same digests in Node.
- [ ] T015 [US1] CITY-RUNTIME-R002 Prove the rollup through its child rows: The simulation is deterministic, replayable and keeps one clock (rollup).
- [ ] T016 [US4] CITY-RUNTIME-R003.1 Implement and bind the test for One versioned save schema.
- [ ] T017 [US4] CITY-RUNTIME-R003.2 Implement and bind the test for A demo city saves to local storage and to a file.
- [ ] T018 [US4] CITY-RUNTIME-R003.3 Implement and bind the test for A live city loads from platform facts and resumes the viewer's avatar.
- [ ] T019 [US4] CITY-RUNTIME-R003.4 Implement and bind the test for Wiring: the handle actions reach the save module.
- [ ] T020 [US4] CITY-RUNTIME-R003.5 Implement and bind the test for Hot-path proof: a saved demo city and a reloaded live city come back whole.
- [ ] T021 [US1] CITY-RUNTIME-R003 Prove the rollup through its child rows: The whole city state saves and loads (rollup).
- [ ] T022 [US2] CITY-RUNTIME-R002.7 Implement and bind the test for The page records a long run and replays a bundle.
- [ ] T023 [US5] CITY-RUNTIME-R004.1 Implement and bind the test for Save slots list, create, overwrite and delete in browser storage.
- [ ] T024 [US5] CITY-RUNTIME-R004.2 Implement and bind the test for A save is verified, version-checked and upgraded on load.
- [ ] T025 [US5] CITY-RUNTIME-R004.3 Implement and bind the test for Backups roll automatically and restore on request.
- [ ] T026 [US5] CITY-RUNTIME-R004.4 Implement and bind the test for Checkpoints mark safe returns at fixed moments.
- [ ] T027 [US5] CITY-RUNTIME-R004.5 Implement and bind the test for Save text is compressed and may be encrypted with a player passphrase.
- [ ] T028 [US5] CITY-RUNTIME-R004.6 Implement and bind the test for Wiring: the handle actions reach the slot, backup and checkpoint modules.
- [ ] T029 [US5] CITY-RUNTIME-R004.7 Implement and bind the test for Hot-path proof: slots, backups and checkpoints restore the city.
- [ ] T030 [US5] CITY-RUNTIME-R004 Prove the rollup through its child rows: Players keep save slots, backups and checkpoints (rollup).
- [ ] T031 [US3] CITY-RUNTIME-R005.1 Implement and bind the test for The game session is one explicit machine.
- [ ] T032 [US3] CITY-RUNTIME-R005.2 Implement and bind the test for The player sets the time speed.
- [ ] T033 [US3] CITY-RUNTIME-R005.3 Implement and bind the test for Day length and accelerated time are set from the same interface.
- [ ] T034 [US3] CITY-RUNTIME-R005.4 Implement and bind the test for Time events fire at game-minute boundaries.
- [ ] T035 [US3] CITY-RUNTIME-R006 Implement and bind the test for Player settings persist and fall back to defaults.
- [ ] T036 [US3] CITY-RUNTIME-R005.5 Implement and bind the test for The clock shows on the screen in 12 or 24 hour format.
- [ ] T037 [US3] CITY-RUNTIME-R005.6 Implement and bind the test for Wiring: session and time controls reach their machines.
- [ ] T038 [US3] CITY-RUNTIME-R005.7 Implement and bind the test for Hot-path proof: pause, speed and the clock work in the mounted city.
- [ ] T039 [US3] CITY-RUNTIME-R005 Prove the rollup through its child rows: One session machine and one clock interface serve the player (rollup).
- [ ] T040 [US1] CITY-RUNTIME-R007 Implement and bind the test for Boot stops with a named error when a module does not load in 5 seconds.
