# GAME-INPUT-GAMEPAD — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-INPUT-GAMEPAD-R001 Implement and bind the test for Detect a connected gamepad.
- [ ] T002 [US1] GAME-INPUT-GAMEPAD-R002 Implement and bind the test for Map gamepad buttons to actions.
- [ ] T003 [US1] GAME-INPUT-GAMEPAD-R003 Implement and bind the test for Read analog sticks.
- [ ] T004 [US1] GAME-INPUT-GAMEPAD-R004 Implement and bind the test for Read triggers.
- [ ] T005 [US2] GAME-INPUT-GAMEPAD-R005 Implement and bind the test for Trigger vibration.
- [ ] T006 [US2] GAME-INPUT-GAMEPAD-R006 Implement and bind the test for Configure gamepad bindings.
- [ ] T007 [US2] GAME-INPUT-GAMEPAD-R007 Implement and bind the test for Gamepad connection events.
- [ ] T008 [US2] GAME-INPUT-GAMEPAD-R008 Implement and bind the test for Disable gamepad input.
