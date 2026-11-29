# GAME-AUTH-RECOVERY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUTH-RECOVERY-R001 Implement and bind the test for Request password reset.
- [ ] T002 [US1] GAME-AUTH-RECOVERY-R002 Implement and bind the test for Process reset token.
- [ ] T003 [US1] GAME-AUTH-RECOVERY-R003 Implement and bind the test for Verify email address.
- [ ] T004 [US1] GAME-AUTH-RECOVERY-R004 Implement and bind the test for Add a recovery email.
- [ ] T005 [US2] GAME-AUTH-RECOVERY-R005 Implement and bind the test for Send security alert.
- [ ] T006 [US2] GAME-AUTH-RECOVERY-R006 Implement and bind the test for Review login history.
- [ ] T007 [US2] GAME-AUTH-RECOVERY-R007 Implement and bind the test for Revoke all sessions.
- [ ] T008 [US2] GAME-AUTH-RECOVERY-R008 Implement and bind the test for Delete an account.
