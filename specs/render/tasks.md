# CITY-RENDER — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-RENDER-R001.1 Implement and bind the test for The backend is chosen once at startup.
- [ ] T002 [US1] CITY-RENDER-R001.2 Implement and bind the test for Every material is a node material from the style.
- [ ] T003 [US1] CITY-RENDER-R001.3 Implement and bind the test for Wiring: the render host builds the scene on the chosen backend.
- [ ] T004 [US1] CITY-RENDER-R001.4 Implement and bind the test for Hot-path proof: both backends render the reference cameras alike.
- [ ] T005 [US1] CITY-RENDER-R001 Prove the rollup through its child rows: One renderer with two GPU backends and node materials (rollup).
- [ ] T006 [US2] CITY-RENDER-R002.1 Implement and bind the test for One physical sky and atmosphere.
- [ ] T007 [US2] CITY-RENDER-R002.2 Implement and bind the test for The sun, moon and lights follow the clock.
- [ ] T008 [US2] CITY-RENDER-R002.3 Implement and bind the test for Weather is a seeded explicit machine.
- [ ] T009 [US2] CITY-RENDER-R002.4 Implement and bind the test for One water surface with waves and shoreline foam.
- [ ] T010 [US2] CITY-RENDER-R002.5 Implement and bind the test for Night streets use clustered lights.
- [ ] T011 [US2] CITY-RENDER-R002.6 Implement and bind the test for Wiring: the frame loop updates sky, lights, weather and water.
- [ ] T012 [US2] CITY-RENDER-R002.7 Implement and bind the test for Hot-path proof: one game day of sky, weather and water.
- [ ] T013 [US1] CITY-RENDER-R002 Prove the rollup through its child rows: Sky, the light cycle, weather, water and night lights (rollup).
- [ ] T014 [US3] CITY-RENDER-R003.1 Implement and bind the test for Photo mode is an explicit machine with a bounded free camera.
- [ ] T015 [US3] CITY-RENDER-R003.2 Implement and bind the test for A capture saves one PNG.
- [ ] T016 [US3] CITY-RENDER-R003.3 Implement and bind the test for Wiring: the action and the key reach photo mode.
- [ ] T017 [US3] CITY-RENDER-R003.4 Implement and bind the test for Hot-path proof: photo mode composes and saves a PNG.
- [ ] T018 [US1] CITY-RENDER-R003 Prove the rollup through its child rows: Photo mode (rollup).
- [ ] T019 [US4] CITY-RENDER-R004.1 Render the planetary profile on one camera from the limb to the surface sky.
- [ ] T020 [US4] CITY-RENDER-R004.2 Stream and blend anchored cloud layers and local volumes with terrain shadows.
- [ ] T021 [US4] CITY-RENDER-R004.3 Render thunderstorms and hurricane structure from the shared snapshot and wire reduced-flash cues.
- [ ] T022 [US4] CITY-RENDER-R004.4 Profile orbit-to-street weather on the reference tiers and prove the served route.
