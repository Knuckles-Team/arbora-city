# CITY-UNIVERSE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-UNIVERSE-R001 Prove the rollup through its child rows: The universe is a pure projection of Arbora facts.
- [ ] T002 [US1] CITY-UNIVERSE-R001.1 Implement and bind the test for `deriveUniverse` is one pure function.
- [ ] T003 [US1] CITY-UNIVERSE-R001.2 Implement and bind the test for The universe reads one closed set of Arbora operations.
- [ ] T004 [US1] CITY-UNIVERSE-R001.3 Implement and bind the test for The universe is deterministic and names no connector.
- [ ] T005 [US1] CITY-UNIVERSE-R002 Prove the rollup through its child rows: A machine is a star (rollup).
- [ ] T006 [US1] CITY-UNIVERSE-R002.1 Implement and bind the test for Star class follows cores and accelerators.
- [ ] T007 [US1] CITY-UNIVERSE-R002.2 Implement and bind the test for Star brightness follows load.
- [ ] T008 [US1] CITY-UNIVERSE-R002.3 Implement and bind the test for Star phase follows machine lifecycle.
- [ ] T009 [US1] CITY-UNIVERSE-R002.4 Implement and bind the test for Temperature tints the star and flares mark overheating.
- [ ] T010 [US1] CITY-UNIVERSE-R002.5 Implement and bind the test for A site is a star system.
- [ ] T011 [US2] CITY-UNIVERSE-R003 Prove the rollup through its child rows: A tenant graph is a planet (rollup).
- [ ] T012 [US2] CITY-UNIVERSE-R003.1 Implement and bind the test for The planet seed is the first 8 bytes of SHA-256 of the tenant IRI.
- [ ] T013 [US2] CITY-UNIVERSE-R003.2 Implement and bind the test for Planet radius follows content size.
- [ ] T014 [US2] CITY-UNIVERSE-R003.3 Implement and bind the test for Planet type and biomes follow the ontology domains present.
- [ ] T015 [US2] CITY-UNIVERSE-R003.4 Implement and bind the test for Moons are the installed connector packs.
- [ ] T016 [US2] CITY-UNIVERSE-R003.5 Implement and bind the test for Health sets the habitable-zone orbit.
- [ ] T017 [US2] CITY-UNIVERSE-R003.6 Implement and bind the test for The commons graph is the home world.
- [ ] T018 [US2] CITY-UNIVERSE-R004 Prove the rollup through its child rows: Pipelines and capacity are megastructures (rollup).
- [ ] T019 [US2] CITY-UNIVERSE-R004.1 Implement and bind the test for The shipyard is the release pipeline.
- [ ] T020 [US2] CITY-UNIVERSE-R004.2 Implement and bind the test for The orbital elevator is ingestion.
- [ ] T021 [US2] CITY-UNIVERSE-R004.3 Implement and bind the test for The capacity ring is accelerator inference capacity.
- [ ] T022 [US2] CITY-UNIVERSE-R004.4 Implement and bind the test for A colony is a tenant being provisioned.
- [ ] T023 [US1] CITY-UNIVERSE-R005 Prove the rollup through its child rows: The universe is navigable and honest (rollup).
- [ ] T024 [US1] CITY-UNIVERSE-R005.1 Implement and bind the test for Descent is an explicit state machine.
- [ ] T025 [US1] CITY-UNIVERSE-R005.2 Implement and bind the test for Scenery is explicit.
