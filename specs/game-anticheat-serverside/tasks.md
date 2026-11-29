# GAME-ANTICHEAT-SERVER — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-ANTICHEAT-SERVER-R001 Implement and bind the test for Validate position server-side.
- [ ] T002 [US1] GAME-ANTICHEAT-SERVER-R002 Implement and bind the test for Validate damage server-side.
- [ ] T003 [US1] GAME-ANTICHEAT-SERVER-R003 Implement and bind the test for Verify client state.
- [ ] T004 [US1] GAME-ANTICHEAT-SERVER-R004 Implement and bind the test for Kick invalid client.
