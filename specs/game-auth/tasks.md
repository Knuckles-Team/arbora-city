# GAME-AUTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUTH-R001 Implement and bind the test for Authenticate a player.
- [ ] T002 [US1] GAME-AUTH-R002 Implement and bind the test for Register a new account.
- [ ] T003 [US1] GAME-AUTH-R003 Implement and bind the test for Refresh a session token.
- [ ] T004 [US1] GAME-AUTH-R004 Implement and bind the test for Revoke a session token.
- [ ] T005 [US2] GAME-AUTH-R005 Implement and bind the test for Validate a session token.
- [ ] T006 [US2] GAME-AUTH-R006 Implement and bind the test for Handle login failure.
- [ ] T007 [US2] GAME-AUTH-R007 Implement and bind the test for Enforce password policy.
- [ ] T008 [US2] GAME-AUTH-R008 Implement and bind the test for Change a player password.
