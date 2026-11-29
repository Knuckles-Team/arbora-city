# GAME-AUTH-SECURITY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-AUTH-SECURITY-R001 Implement and bind the test for Rate-limit login attempts.
- [ ] T002 [US1] GAME-AUTH-SECURITY-R002 Implement and bind the test for Lock an account.
- [ ] T003 [US1] GAME-AUTH-SECURITY-R003 Implement and bind the test for Detect brute-force attacks.
- [ ] T004 [US1] GAME-AUTH-SECURITY-R004 Implement and bind the test for Validate session origin.
- [ ] T005 [US2] GAME-AUTH-SECURITY-R005 Implement and bind the test for Alert on anomaly.
- [ ] T006 [US2] GAME-AUTH-SECURITY-R006 Implement and bind the test for Rotate session secrets.
- [ ] T007 [US2] GAME-AUTH-SECURITY-R007 Implement and bind the test for Prevent session fixation.
- [ ] T008 [US2] GAME-AUTH-SECURITY-R008 Implement and bind the test for Monitor suspicious patterns.
