# GAME-DATA-MIGRATION — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`.
`[P]` marks parallel. `[US1]` names user story. Order producer first.

- [ ] T001 [P] [US1] GAME-DATA-MIGRATION-R001 Create `detect.ts` with version detection.
- [ ] T002 [P] [US1] GAME-DATA-MIGRATION-R002 Create `migrate.ts` with migration step.
- [ ] T003 [P] [US1] GAME-DATA-MIGRATION-R003 Create `rollback.ts` with rollback.
- [ ] T004 [P] [US1] GAME-DATA-MIGRATION-R004 Create `validate.ts` with post-migration validation.
- [ ] T005 [P] [US1] GAME-DATA-MIGRATION-R005 Create `generate.ts` with script generation.
- [ ] T006 [P] [US1] GAME-DATA-MIGRATION-R006 Create `preserve.ts` with data preservation.
