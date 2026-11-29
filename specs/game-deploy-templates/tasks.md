# GAME-DEPLOY-TEMPLATES — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DEPLOY-TEMPLATES-R001 Implement and bind the test for Define a server template.
- [ ] T002 [US1] GAME-DEPLOY-TEMPLATES-R002 Implement and bind the test for Select a template for deploy.
- [ ] T003 [US1] GAME-DEPLOY-TEMPLATES-R003 Implement and bind the test for Customize a template.
- [ ] T004 [US2] GAME-DEPLOY-TEMPLATES-R004 Implement and bind the test for Deploy from template.
- [ ] T005 [US2] GAME-DEPLOY-TEMPLATES-R005 Implement and bind the test for Duplicate a template.
- [ ] T006 [US2] GAME-DEPLOY-TEMPLATES-R006 Implement and bind the test for Delete a template.
