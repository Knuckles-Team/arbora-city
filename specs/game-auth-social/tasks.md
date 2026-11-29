# GAME-AUTH-SOCIAL — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUTH-SOCIAL-R001 Implement and bind the test for Initiate OAuth login.
- [ ] T002 [US1] GAME-AUTH-SOCIAL-R002 Implement and bind the test for Handle OAuth callback.
- [ ] T003 [US1] GAME-AUTH-SOCIAL-R003 Implement and bind the test for Map player identity.
- [ ] T004 [US1] GAME-AUTH-SOCIAL-R004 Implement and bind the test for Link an existing account.
- [ ] T005 [US2] GAME-AUTH-SOCIAL-R005 Implement and bind the test for Disconnect an account.
- [ ] T006 [US2] GAME-AUTH-SOCIAL-R006 Implement and bind the test for List connected accounts.
- [ ] T007 [US2] GAME-AUTH-SOCIAL-R007 Implement and bind the test for Validate OAuth provider.
- [ ] T008 [US2] GAME-AUTH-SOCIAL-R008 Implement and bind the test for Handle OAuth error.
