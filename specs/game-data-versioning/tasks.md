# GAME-DATA-VERSIONING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. Tasks run producer first: a row's tasks follow the tasks of every row in its `Depends:` clause.

- [ ] T001 [US1] GAME-DATA-VERSIONING-R001 Implement and bind the test for Record a version change.
- [ ] T002 [US1] GAME-DATA-VERSIONING-R002 Implement and bind the test for Query changelog.
- [ ] T003 [US1] GAME-DATA-VERSIONING-R003 Implement and bind the test for Rollback data to a version.
- [ ] T004 [US2] GAME-DATA-VERSIONING-R004 Implement and bind the test for Compare two versions.
- [ ] T005 [US2] GAME-DATA-VERSIONING-R005 Implement and bind the test for Archive old versions.
- [ ] T006 [US2] GAME-DATA-VERSIONING-R006 Implement and bind the test for Tag a version.
