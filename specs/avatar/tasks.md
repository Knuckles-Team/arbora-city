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
