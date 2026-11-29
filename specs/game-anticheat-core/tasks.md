# GAME-ANTICHEAT-CORE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ANTICHEAT-CORE-R001 Implement and bind the test for Validate player input.
- [ ] T002 [US1] GAME-ANTICHEAT-CORE-R002 Implement and bind the test for Check movement speed.
- [ ] T003 [US1] GAME-ANTICHEAT-CORE-R003 Implement and bind the test for Check hit timing.
- [ ] T004 [US2] GAME-ANTICHEAT-CORE-R004 Implement and bind the test for Log suspicious behavior.
- [ ] T005 [US2] GAME-ANTICHEAT-CORE-R005 Implement and bind the test for Issue a warning.
- [ ] T006 [US2] GAME-ANTICHEAT-CORE-R006 Implement and bind the test for Ban a cheater.
