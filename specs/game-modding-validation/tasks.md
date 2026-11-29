# GAME-MODDING-VALIDATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-MODDING-VALIDATION-R001 Implement and bind the test for Validate mod format.
- [ ] T002 [US1] GAME-MODDING-VALIDATION-R002 Implement and bind the test for Check mod security.
- [ ] T003 [US1] GAME-MODDING-VALIDATION-R003 Implement and bind the test for Check mod version.
