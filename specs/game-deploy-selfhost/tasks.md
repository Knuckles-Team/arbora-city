# GAME-DEPLOY-SELFHOST — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DEPLOY-SELFHOST-R001 Implement and bind the test for Generate a Docker Compose file.
- [ ] T002 [US1] GAME-DEPLOY-SELFHOST-R002 Implement and bind the test for Deploy a self-hosted server.
- [ ] T003 [US1] GAME-DEPLOY-SELFHOST-R003 Implement and bind the test for Stop a self-hosted server.
- [ ] T004 [US1] GAME-DEPLOY-SELFHOST-R004 Implement and bind the test for Update a self-hosted server.
- [ ] T005 [US2] GAME-DEPLOY-SELFHOST-R005 Implement and bind the test for Configure a self-hosted server.
- [ ] T006 [US2] GAME-DEPLOY-SELFHOST-R006 Implement and bind the test for Self-host health check.
- [ ] T007 [US2] GAME-DEPLOY-SELFHOST-R007 Implement and bind the test for Self-host log viewer.
- [ ] T008 [US2] GAME-DEPLOY-SELFHOST-R008 Implement and bind the test for Self-host backup.
