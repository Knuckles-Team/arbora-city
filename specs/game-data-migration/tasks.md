# GAME-DATA-MIGRATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DATA-MIGRATION-R001 Implement and bind the test for Detect data version.
- [ ] T002 [US1] GAME-DATA-MIGRATION-R002 Implement and bind the test for Apply a migration step.
- [ ] T003 [US1] GAME-DATA-MIGRATION-R003 Implement and bind the test for Roll back a migration.
- [ ] T004 [US2] GAME-DATA-MIGRATION-R004 Implement and bind the test for Validate migrated data.
- [ ] T005 [US2] GAME-DATA-MIGRATION-R005 Implement and bind the test for Generate migration scripts.
- [ ] T006 [US2] GAME-DATA-MIGRATION-R006 Implement and bind the test for Preserve data on migration.
