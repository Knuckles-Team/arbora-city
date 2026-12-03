# CITY-WATER — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-WATER-R001.1 Implement and bind the test for Wind drives a Gerstner wave set.
- [ ] T002 [US1] CITY-WATER-R001.2 Implement and bind the test for Wave detail fades with distance and tier.
- [ ] T003 [US1] CITY-WATER-R001.3 Implement and bind the test for Wiring: the frame loop updates the wave uniforms.
- [ ] T004 [US1] CITY-WATER-R001.4 Implement and bind the test for Hot-path proof: waves grow with the wind at the coast.
- [ ] T005 [US1] CITY-WATER-R001 Prove the rollup through its child rows: GPU wave simulation (rollup).
- [ ] T006 [US1] CITY-WATER-R002.1 Implement and bind the test for Ocean colour follows depth and sun glint.
- [ ] T007 [US1] CITY-WATER-R002.2 Implement and bind the test for The ocean meets the horizon with the planet atmosphere.
- [ ] T008 [US1] CITY-WATER-R002.3 Implement and bind the test for Wiring: surface tiles use the ocean material.
- [ ] T009 [US1] CITY-WATER-R002.4 Implement and bind the test for Hot-path proof: an ocean world reads from orbit to the waterline.
- [ ] T010 [US1] CITY-WATER-R002 Prove the rollup through its child rows: Ocean rendering at planet scale (rollup).
- [ ] T011 [US2] CITY-WATER-R003.1 Implement and bind the test for Rivers follow the drainage and widen with flow.
- [ ] T012 [US2] CITY-WATER-R003.2 Implement and bind the test for Rivers show current and speed up in canyons.
- [ ] T013 [US2] CITY-WATER-R003.3 Implement and bind the test for River mouths form deltas.
- [ ] T014 [US2] CITY-WATER-R003.4 Implement and bind the test for Lakes are calm and change with the climate.
- [ ] T015 [US2] CITY-WATER-R003.5 Implement and bind the test for Wiring: tiles with rivers and lakes build water bodies from the drainage.
- [ ] T016 [US2] CITY-WATER-R003.6 Implement and bind the test for Hot-path proof: follow a river from the hills to a delta and a lake.
- [ ] T017 [US2] CITY-WATER-R003 Prove the rollup through its child rows: Rivers and lakes (rollup).
- [ ] T018 [US5] CITY-WATER-R004.1 Implement and bind the test for Waves break into foam on shallow water.
- [ ] T019 [US5] CITY-WATER-R004.2 Implement and bind the test for The tide raises and lowers the shoreline.
- [ ] T020 [US5] CITY-WATER-R004.3 Implement and bind the test for Cliffs throw spray.
- [ ] T021 [US5] CITY-WATER-R004.4 Implement and bind the test for Wiring: the tick and the frame loop drive tide and shore.
- [ ] T022 [US5] CITY-WATER-R004.5 Implement and bind the test for Hot-path proof: the tide comes in over a beach.
- [ ] T023 [US5] CITY-WATER-R004 Prove the rollup through its child rows: Shore and wave interaction (rollup).
- [ ] T024 [US3] CITY-WATER-R005.1 Implement and bind the test for Caustics play on shallow floors.
- [ ] T025 [US3] CITY-WATER-R005.2 Implement and bind the test for Visibility falls with depth and the colour turns deep blue.
- [ ] T026 [US3] CITY-WATER-R005.3 Implement and bind the test for The surface looks bright from below and structures render correctly.
- [ ] T027 [US3] CITY-WATER-R005.4 Implement and bind the test for A waterfall splashes into a plunge pool.
- [ ] T028 [US3] CITY-WATER-R005.5 Implement and bind the test for Wiring: the frame loop applies the underwater state.
- [ ] T029 [US3] CITY-WATER-R005.6 Implement and bind the test for Hot-path proof: dive from the beach to a waterfall pool.
- [ ] T030 [US3] CITY-WATER-R005 Prove the rollup through its child rows: Underwater view and caustics (rollup).
- [ ] T031 [US4] CITY-WATER-R006.1 Implement and bind the test for Water reflects the environment probe.
- [ ] T032 [US4] CITY-WATER-R006.2 Implement and bind the test for Submerged parts bend at the waterline.
- [ ] T033 [US4] CITY-WATER-R006.3 Implement and bind the test for Wiring: the water material samples the probe and the opaque scene.
- [ ] T034 [US4] CITY-WATER-R006.4 Implement and bind the test for Hot-path proof: a calm harbour and a rough sea.
- [ ] T035 [US4] CITY-WATER-R006 Prove the rollup through its child rows: Reflection and refraction (rollup).
- [ ] T036 [US6] CITY-WATER-R007.1 Implement and bind the test for The water pass has a time and draw budget.
- [ ] T037 [US6] CITY-WATER-R007.2 Implement and bind the test for Tiers remove costly effects in order.
- [ ] T038 [US6] CITY-WATER-R007.3 Implement and bind the test for Hundreds of lakes render by instancing and culling.
- [ ] T039 [US6] CITY-WATER-R007.4 Implement and bind the test for Wiring: the render host calls one water pass.
- [ ] T040 [US6] CITY-WATER-R007.5 Implement and bind the test for Hot-path proof: a lake district holds the budget on the touch profile.
- [ ] T041 [US6] CITY-WATER-R007 Prove the rollup through its child rows: Water on mobile and many water bodies (rollup).
- [ ] T042 [US7] CITY-WATER-R008.1 Bind the existing test for Water zones are defined, entered and found at the surface.
- [ ] T043 [US7] CITY-WATER-R008.2 Implement and bind the test for Objects float, drag and ride the waves.
- [ ] T044 [US7] CITY-WATER-R008.3 Bind the existing test for Breath, exhaustion and drowning limit time under water.
- [ ] T045 [US7] CITY-WATER-R008.4 Implement and bind the test for Wiring: the simulation tick steps the water hazard and the physics.
- [ ] T046 [US7] CITY-WATER-R008.5 Implement and bind the test for Hot-path proof: swim, float a crate and recover breath.
- [ ] T047 [US7] CITY-WATER-R008 Prove the rollup through its child rows: Swimming, buoyancy and drowning (rollup).
