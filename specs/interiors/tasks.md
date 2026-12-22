# CITY-INTERIORS — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-INTERIORS-R001 Implement and bind the test for A modular interior kit.
- [ ] T002 [US1] CITY-INTERIORS-R002 Implement and bind the test for Room templates per landmark form.
- [ ] T003 [US1] CITY-INTERIORS-R004 Implement and bind the test for Each enterable building generates its interior.
- [ ] T004 [US1] CITY-INTERIORS-R003 Implement and bind the test for The cutaway look as checkable rules.
- [ ] T005 [US2] CITY-INTERIORS-R005 Implement and bind the test for Interior navigation over rooms, doors and stairs.
- [ ] T006 [US2] CITY-INTERIORS-R006 Implement and bind the test for Interior props show live data.
- [ ] T007 [US2] CITY-INTERIORS-R007 Implement and bind the test for Interior entry is an explicit state machine.
- [ ] T008 [US1] CITY-INTERIORS-R004.1 Implement and bind the test for Rooms are generated per building.
- [ ] T009 [US1] CITY-INTERIORS-R004.2 Implement and bind the test for Furniture is placed in and removed from rooms.
- [ ] T010 [US1] CITY-INTERIORS-R005.1 Implement and bind the test for Players move between rooms.
- [ ] T011 [US1] CITY-INTERIORS-R005.2 Implement and bind the test for Stairs join floors.
- [ ] T012 [US1] CITY-INTERIORS-R005.3 Implement and bind the test for Players walk stairs up and down.
- [ ] T013 [US1] CITY-INTERIORS-R005.4 Implement and bind the test for Tall buildings hold elevators.
- [ ] T014 [US1] CITY-INTERIORS-R005.5 Implement and bind the test for Players ride elevators.
- [ ] T015 [US1] CITY-INTERIORS-R005.6 Implement and bind the test for Players call the nearest elevator.
- [ ] T016 [US1] CITY-INTERIORS-R005.7 Implement and bind the test for A building reports its floor count.
- [ ] T017 [US3] CITY-INTERIORS-R008.1 Implement and bind the test for Doors open and close.
- [ ] T018 [US3] CITY-INTERIORS-R008.2 Implement and bind the test for Doors close after a pass.
- [ ] T019 [US3] CITY-INTERIORS-R008.3 Implement and bind the test for Doors lock with a key or a code.
- [ ] T020 [US3] CITY-INTERIORS-R008.4 Implement and bind the test for Doors unlock with the right key.
- [ ] T021 [US3] CITY-INTERIORS-R008.5 Implement and bind the test for Doors jam.
- [ ] T022 [US3] CITY-INTERIORS-R008.6 Implement and bind the test for Doors are destroyed by force.
- [ ] T023 [US3] CITY-INTERIORS-R008.7 Implement and bind the test for Doors close on their own.
- [ ] T024 [US3] CITY-INTERIORS-R008.8 Implement and bind the test for Doors make sound.
- [ ] T025 [US3] CITY-INTERIORS-R008.9 Implement and bind the test for Wiring: door state follows the interaction and the interior.
- [ ] T026 [US3] CITY-INTERIORS-R008.10 Implement and bind the test for Hot-path proof: a player passes doors.
- [ ] T027 [US4] CITY-INTERIORS-R009.1 Implement and bind the test for Rooms have types.
- [ ] T028 [US4] CITY-INTERIORS-R009.2 Implement and bind the test for Rooms connect by allowed doors.
- [ ] T029 [US4] CITY-INTERIORS-R009.3 Implement and bind the test for Rooms are furnished by type.
- [ ] T030 [US4] CITY-INTERIORS-R009.4 Implement and bind the test for Rooms can be interactive.
- [ ] T031 [US4] CITY-INTERIORS-R009.5 Implement and bind the test for Players use interior objects.
- [ ] T032 [US4] CITY-INTERIORS-R009.6 Implement and bind the test for Rooms carry decoration.
- [ ] T033 [US4] CITY-INTERIORS-R009.7 Implement and bind the test for Rooms are lit.
- [ ] T034 [US4] CITY-INTERIORS-R009.8 Implement and bind the test for Rooms hold occupants.
- [ ] T035 [US4] CITY-INTERIORS-R009.9 Implement and bind the test for Visibility through rooms is checked.
- [ ] T036 [US4] CITY-INTERIORS-R009.10 Implement and bind the test for Wiring: generation builds rooms, lights and occupants once.
- [ ] T037 [US4] CITY-INTERIORS-R009.11 Implement and bind the test for Hot-path proof: an interior comes alive.
- [ ] T038 [US3] CITY-INTERIORS-R008 Prove the rollup through its child rows: Doors (rollup).
- [ ] T039 [US4] CITY-INTERIORS-R009 Prove the rollup through its child rows: Rooms, objects, light and occupants (rollup).
- [ ] T040 [US4] CITY-INTERIORS-R010 Implement and bind the test for Every role and every core project has an interior of its own.
