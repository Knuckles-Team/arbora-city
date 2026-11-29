# GAME-AUTH-2FA — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUTH-2FA-R001 Implement and bind the test for Enable two-factor authentication.
- [ ] T002 [US1] GAME-AUTH-2FA-R002 Implement and bind the test for Verify a two-factor code.
- [ ] T003 [US1] GAME-AUTH-2FA-R003 Implement and bind the test for Generate recovery codes.
- [ ] T004 [US1] GAME-AUTH-2FA-R004 Implement and bind the test for Use a recovery code.
- [ ] T005 [US2] GAME-AUTH-2FA-R005 Implement and bind the test for Manage trusted devices.
- [ ] T006 [US2] GAME-AUTH-2FA-R006 Implement and bind the test for Revoke device trust.
- [ ] T007 [US2] GAME-AUTH-2FA-R007 Implement and bind the test for Disable two-factor authentication.
- [ ] T008 [US2] GAME-AUTH-2FA-R008 Implement and bind the test for Force re-authentication.
