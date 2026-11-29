# GAME-AUTH — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-AUTH-R001 Create `auth.ts` with token generation.
- [ ] T002 [P] [US1] GAME-AUTH-R002 Create `register.ts` with account creation.
- [ ] T003 [P] [US1] GAME-AUTH-R003 Create `refresh.ts` with token refresh.
- [ ] T004 [P] [US1] GAME-AUTH-R004 Create `revoke.ts` with token revocation.
- [ ] T005 [P] [US1] GAME-AUTH-R005 Create `validate.ts` with validation.
- [ ] T006 [P] [US1] GAME-AUTH-R006 Create `error.ts` with error handling.
- [ ] T007 [P] [US1] GAME-AUTH-R007 Create `policy.ts` with password validation.
- [ ] T008 [P] [US1] GAME-AUTH-R008 Create `change.ts` with password update.
