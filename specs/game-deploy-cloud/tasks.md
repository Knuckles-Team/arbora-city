# GAME-DEPLOY-CLOUD — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DEPLOY-CLOUD-R001 Implement and bind the test for Connect to a cloud provider.
- [ ] T002 [US1] GAME-DEPLOY-CLOUD-R002 Implement and bind the test for Create a cloud instance.
- [ ] T003 [US1] GAME-DEPLOY-CLOUD-R003 Implement and bind the test for Install game server.
- [ ] T004 [US1] GAME-DEPLOY-CLOUD-R004 Implement and bind the test for Auto-scale cloud instances.
- [ ] T005 [US2] GAME-DEPLOY-CLOUD-R005 Implement and bind the test for Destroy cloud instance.
- [ ] T006 [US2] GAME-DEPLOY-CLOUD-R006 Implement and bind the test for Monitor cloud costs.
- [ ] T007 [US2] GAME-DEPLOY-CLOUD-R007 Implement and bind the test for Cloud region selection.
- [ ] T008 [US2] GAME-DEPLOY-CLOUD-R008 Implement and bind the test for Cloud health monitoring.
