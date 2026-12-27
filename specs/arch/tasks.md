# CITY-ARCH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-ARCH-R001 Implement and bind the test for Identifiers and records follow the state contracts.
- [ ] T002 [US1] CITY-ARCH-R002 Implement and bind the test for Large positions are addresses, never float32 vertex data.
- [ ] T003 [US1] CITY-ARCH-R003 Implement and bind the test for Local frames rebase at tick boundaries and attach to moving vessels.
- [ ] T004 [US1] CITY-ARCH-R004 Implement and bind the test for Physical travel hands one actor between frames through one machine.
- [ ] T005 [US2] CITY-ARCH-R005 Implement and bind the test for Streaming work is prioritised, bounded and discardable.
- [ ] T006 [US2] CITY-ARCH-R006 Implement and bind the test for Simulation runs at fixed rates and demotes remote areas to summaries.
- [ ] T007 [US2] CITY-ARCH-R007 Implement and bind the test for The renderer, persistence service and session host follow stated limits.
- [ ] T008 [US3] CITY-ARCH-R008 Implement and bind the test for Acceptance scenario: globe to settlement and orbit to doorstep.
- [ ] T009 [US3] CITY-ARCH-R009 Implement and bind the test for Acceptance scenario: moving interior and interrupted approach.
- [ ] T010 [US3] CITY-ARCH-R010 Implement and bind the test for Acceptance scenario: city aggregation and the device and server soak.
- [ ] T011 [US4] CITY-ARCH-R011 Implement and bind the test for The toolchain and the languages are closed.
- [ ] T012 [US4] CITY-ARCH-R012 Implement and bind the test for Every kind of work has one fixed place to run.
- [ ] T013 [US4] CITY-ARCH-R013 Implement and bind the test for Module boundaries are lint errors.
- [ ] T014 [US4] CITY-ARCH-R014 Implement and bind the test for Game systems join the worker's fixed tick and the player command union through the step host.
- [ ] T015 [US4] CITY-ARCH-R015 Implement and bind the test for Simulation math gives the same bits on every engine.
- [ ] T016 [US4] CITY-ARCH-R016 Implement and bind the test for Three device profiles carry every budget.
- [ ] T017 [US4] CITY-ARCH-R017 Implement and bind the test for Hot paths allocate nothing per tick or per frame.
- [ ] T018 [US4] CITY-ARCH-R018 Implement and bind the test for Numeric kernels run as WebAssembly behind one loader.
- [ ] T019 [US4] CITY-ARCH-R019 Implement and bind the test for The session server is one Node process with its own minimal WebSocket endpoint.
- [ ] T020 [US4] CITY-ARCH-R020.1 Implement and bind the test for Model: one table names every upstream WebAssembly module.
- [ ] T021 [US4] CITY-ARCH-R020.2 Implement and bind the test for Behavior: one loader fetches, checks and instantiates each module once.
- [ ] T022 [US4] CITY-ARCH-R020.3 Implement and bind the test for Behavior: upstream code stays behind one adapter folder per engine.
- [ ] T023 [US4] CITY-ARCH-R020.4 Implement and bind the test for Behavior: upstream engines step deterministically in Node and in every browser.
- [ ] T024 [US4] CITY-ARCH-R020.5 Implement and bind the test for Refusal: a missing or altered module refuses and nothing substitutes for it.
- [ ] T025 [US4] CITY-ARCH-R020.6 Implement and bind the test for Wiring: the simulation worker and the generation pool load both engines before they report ready.
- [ ] T026 [US4] CITY-ARCH-R020.7 Implement and bind the test for Evidence: one benchmark records size, start, step and memory of each engine.
- [ ] T027 [US4] CITY-ARCH-R020.8 Implement and bind the test for Hot-path proof: walk, drive and a crowd run on the upstream engines in every browser.
- [ ] T029 [US4] CITY-ARCH-R020.9 Bind the variant choice and the single-thread fallback of the threaded Jolt build.
- [ ] T030 [US4] CITY-ARCH-R020.10 Bind the isolation headers and the unisolated fallback.
- [ ] T028 [US4] CITY-ARCH-R020 Prove the rollup through its child rows: Upstream runtime engines load as pinned WebAssembly behind one seam (rollup).
- [ ] T031 CITY-ARCH-R021 A player travels from space to a street and back and everything stays where it belongs.
