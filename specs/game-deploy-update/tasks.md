# GAME-DEPLOY-UPDATE — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DEPLOY-UPDATE-R001 Implement and bind the test for Check for updates.
- [ ] T002 [US1] GAME-DEPLOY-UPDATE-R002 Implement and bind the test for Download a patch.
- [ ] T003 [US1] GAME-DEPLOY-UPDATE-R003 Implement and bind the test for Apply a patch.
- [ ] T004 [US2] GAME-DEPLOY-UPDATE-R004 Implement and bind the test for Verify a patch.
- [ ] T005 [US2] GAME-DEPLOY-UPDATE-R005 Implement and bind the test for Rollback a patch.
- [ ] T006 [US2] GAME-DEPLOY-UPDATE-R006 Implement and bind the test for Schedule updates.
