# CITY-AVATAR — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] CITY-AVATAR-R001 Implement and bind the test for The avatar mode is an explicit state machine.
- [ ] T002 [US1] CITY-AVATAR-R002 Implement and bind the test for Camera transitions never pop.
- [ ] T003 [US1] CITY-AVATAR-R003 Implement and bind the test for Walking at street level.
- [ ] T004 [US2] CITY-AVATAR-R004 Implement and bind the test for Vehicles drive, fly and sail with arcade physics.
- [ ] T005 [US2] CITY-AVATAR-R005 Implement and bind the test for Vehicle occupancy is an explicit state machine.
- [ ] T006 [US3] CITY-AVATAR-R006 Implement and bind the test for Keyboard, mouse, gamepad and touch input.
- [ ] T007 [US3] CITY-AVATAR-R007 Implement and bind the test for Avatar actions on the handle.
- [ ] T008 [US3] CITY-AVATAR-R008 Implement and bind the test for The avatar position publishes as presence.
- [ ] T009 [US2] CITY-AVATAR-R009.1 Implement and bind the test for One static collision world.
- [ ] T010 [US1] CITY-AVATAR-R009.2 Implement and bind the test for A kinematic capsule controller.
- [ ] T011 [US2] CITY-AVATAR-R009.3 Implement and bind the test for Wheeled vehicles ride raycast suspension.
- [ ] T012 [US2] CITY-AVATAR-R009.4 Implement and bind the test for Boats float on the waves.
- [ ] T013 [US2] CITY-AVATAR-R009.5 Implement and bind the test for Planes and helicopters fly a simple model.
- [ ] T014 [US2] CITY-AVATAR-R009.6 Implement and bind the test for Triggers start entries and stops.
- [ ] T015 [US2] CITY-AVATAR-R009.7 Implement and bind the test for Wiring: physics runs in the simulation step.
- [ ] T016 [US2] CITY-AVATAR-R009.8 Implement and bind the test for Hot-path proof: walk, drive, sail, fly and enter.
- [ ] T017 [US1] CITY-AVATAR-R009 Prove the rollup through its child rows: A bounded kinematic physics layer moves people and vehicles (rollup).
- [ ] T018 [US1] CITY-AVATAR-R010.1 Implement and bind the test for The planning camera.
- [ ] T019 [US1] CITY-AVATAR-R010.2 Implement and bind the test for The third-person street camera.
- [ ] T020 [US2] CITY-AVATAR-R010.3 Implement and bind the test for Vehicle chase and cockpit cameras.
- [ ] T021 [US3] CITY-AVATAR-R010.4 Implement and bind the test for The cinematic camera is an explicit machine.
- [ ] T022 [US1] CITY-AVATAR-R010.5 Implement and bind the test for Wiring: the rig picks the camera for each mode.
- [ ] T023 [US1] CITY-AVATAR-R010.6 Implement and bind the test for Hot-path proof: every mode frames without clipping.
- [ ] T024 [US1] CITY-AVATAR-R010 Prove the rollup through its child rows: Camera modes frame planning, street, vehicle and cinematic views (rollup).
- [ ] T025 [US3] CITY-AVATAR-R011.1 Implement and bind the test for Remote avatars draw from presence.
- [ ] T026 [US3] CITY-AVATAR-R011.2 Implement and bind the test for Wiring: presence polls feed remote avatars at a bounded rate.
- [ ] T027 [US3] CITY-AVATAR-R011.3 Implement and bind the test for Hot-path proof: two people see each other move.
- [ ] T028 [US1] CITY-AVATAR-R011 Prove the rollup through its child rows: Other people's avatars and vehicles appear in the city (rollup).
- [ ] T029 [US1] CITY-AVATAR-R012 Implement and bind the test for Pointer lock for looking around.
- [ ] T030 [US3] CITY-AVATAR-R013 Implement and bind the test for Every action is rebindable.
