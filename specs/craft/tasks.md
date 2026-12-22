# CITY-CRAFT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-CRAFT-R001.1 Implement and bind the test for Every piece is a registered entry with sockets.
- [ ] T002 [US1] CITY-CRAFT-R001.2 Implement and bind the test for Wall pieces cover openings and corners.
- [ ] T003 [US1] CITY-CRAFT-R001.3 Implement and bind the test for Floor and roof pieces seal a structure.
- [ ] T004 [US1] CITY-CRAFT-R001.4 Implement and bind the test for Glass pieces let light through.
- [ ] T005 [US1] CITY-CRAFT-R001.5 Implement and bind the test for Support pieces carry load.
- [ ] T006 [US1] CITY-CRAFT-R001.6 Implement and bind the test for Access and special pieces join levels and vessels.
- [ ] T007 [US1] CITY-CRAFT-R001.7 Implement and bind the test for Conduit pieces carry utilities.
- [ ] T008 [US1] CITY-CRAFT-R001.8 Implement and bind the test for Generator pieces make power, water and air.
- [ ] T009 [US1] CITY-CRAFT-R001.9 Implement and bind the test for Wiring: the catalog loads once and builders read it.
- [ ] T010 [US1] CITY-CRAFT-R001.10 Implement and bind the test for Hot-path proof: a player browses and places a piece.
- [ ] T011 [US1] CITY-CRAFT-R002.1 Implement and bind the test for Pieces snap to sockets and preview before placing.
- [ ] T012 [US1] CITY-CRAFT-R002.2 Implement and bind the test for Pieces rotate, flip and resize.
- [ ] T013 [US1] CITY-CRAFT-R002.3 Implement and bind the test for A selection mirrors across an axis.
- [ ] T014 [US1] CITY-CRAFT-R002.4 Implement and bind the test for Pieces and groups copy and paste.
- [ ] T015 [US1] CITY-CRAFT-R002.5 Implement and bind the test for Pieces combine into one and split back.
- [ ] T016 [US1] CITY-CRAFT-R002.6 Implement and bind the test for Pieces take colours and materials.
- [ ] T017 [US1] CITY-CRAFT-R002.7 Implement and bind the test for Build actions undo and redo without limit.
- [ ] T018 [US1] CITY-CRAFT-R002.8 Implement and bind the test for Wiring: build input reaches one action path.
- [ ] T019 [US1] CITY-CRAFT-R002.9 Implement and bind the test for Hot-path proof: a player builds and edits.
- [ ] T020 [US1] CITY-CRAFT-R003.1 Implement and bind the test for Structures must carry their own load.
- [ ] T021 [US1] CITY-CRAFT-R003.2 Implement and bind the test for Weak points show and removal cascades.
- [ ] T022 [US1] CITY-CRAFT-R003.3 Implement and bind the test for Utility networks join like ports.
- [ ] T023 [US1] CITY-CRAFT-R003.4 Implement and bind the test for Utility flow meets demand.
- [ ] T024 [US1] CITY-CRAFT-R003.5 Implement and bind the test for Wiring: structures and utilities tick with the build.
- [ ] T025 [US1] CITY-CRAFT-R003.6 Implement and bind the test for Hot-path proof: a structure stands, falls and runs.
- [ ] T026 [US2] CITY-CRAFT-R004.1 Implement and bind the test for A recipe lists inputs, station, time and outputs.
- [ ] T027 [US2] CITY-CRAFT-R004.2 Implement and bind the test for Recipes unlock, search and list.
- [ ] T028 [US2] CITY-CRAFT-R004.3 Implement and bind the test for Recipes sit in categories.
- [ ] T029 [US2] CITY-CRAFT-R004.4 Implement and bind the test for A craft job consumes ingredients and finishes.
- [ ] T030 [US2] CITY-CRAFT-R004.5 Implement and bind the test for Stations, batches and speed-ups shape a job.
- [ ] T031 [US2] CITY-CRAFT-R004.6 Implement and bind the test for Special recipes are discovered.
- [ ] T032 [US2] CITY-CRAFT-R004.7 Implement and bind the test for Crafted items carry timed effects.
- [ ] T033 [US2] CITY-CRAFT-R004.8 Implement and bind the test for Wiring: the crafting menu runs jobs from the catalog.
- [ ] T034 [US2] CITY-CRAFT-R004.9 Implement and bind the test for Hot-path proof: a player crafts an item.
- [ ] T035 [US3] CITY-CRAFT-R005.1 Implement and bind the test for A player inventory holds items.
- [ ] T036 [US3] CITY-CRAFT-R005.2 Implement and bind the test for Stacks show counts, split and overflow.
- [ ] T037 [US3] CITY-CRAFT-R005.3 Implement and bind the test for Equipment slots and loadouts.
- [ ] T038 [US3] CITY-CRAFT-R005.4 Implement and bind the test for Using an item runs a cooldown and an animation.
- [ ] T039 [US3] CITY-CRAFT-R005.5 Implement and bind the test for Items can be destroyed.
- [ ] T040 [US3] CITY-CRAFT-R005.6 Implement and bind the test for Players trade items.
- [ ] T041 [US3] CITY-CRAFT-R005.7 Implement and bind the test for Consumables and health items give timed buffs.
- [ ] T042 [US3] CITY-CRAFT-R005.8 Implement and bind the test for Ammunition is picked up and spent.
- [ ] T043 [US3] CITY-CRAFT-R005.9 Implement and bind the test for The flashlight lights and drains.
- [ ] T044 [US3] CITY-CRAFT-R005.10 Implement and bind the test for Keys open matching locks.
- [ ] T045 [US3] CITY-CRAFT-R005.11 Implement and bind the test for Maps show the player and markers.
- [ ] T046 [US3] CITY-CRAFT-R005.12 Implement and bind the test for Wiring: items, crafting and equipment share one inventory.
- [ ] T047 [US3] CITY-CRAFT-R005.13 Implement and bind the test for Hot-path proof: a player manages items.
- [ ] T048 [US1] CITY-CRAFT-R001 Prove the rollup through its child rows: The piece catalog (rollup).
- [ ] T049 [US1] CITY-CRAFT-R002 Prove the rollup through its child rows: Placing and editing pieces (rollup).
- [ ] T050 [US1] CITY-CRAFT-R003 Prove the rollup through its child rows: Structure and utilities (rollup).
- [ ] T051 [US2] CITY-CRAFT-R004 Prove the rollup through its child rows: Crafting (rollup).
- [ ] T052 [US3] CITY-CRAFT-R005 Prove the rollup through its child rows: Items, inventory and equipment (rollup).
- [ ] T053 [US1] CITY-CRAFT-R003.7 Implement and bind the test for Ground that is dug away stops carrying a structure.
- [ ] T054 [US1] CITY-CRAFT-R003.8 Implement and bind the test for Hot-path proof: a tower falls into a tunnel.
