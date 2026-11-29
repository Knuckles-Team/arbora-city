# GAME-AUTH-2FA — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-AUTH-2FA-R001 Create `enable.ts` with 2FA setup.
- [ ] T002 [P] [US1] GAME-AUTH-2FA-R002 Create `verify.ts` with code verification.
- [ ] T003 [P] [US1] GAME-AUTH-2FA-R003 Create `recovery.ts` with code generation.
- [ ] T004 [P] [US1] GAME-AUTH-2FA-R004 Create `recovery.ts` with code usage.
- [ ] T005 [P] [US1] GAME-AUTH-2FA-R005 Create `devices.ts` with device management.
- [ ] T006 [P] [US1] GAME-AUTH-2FA-R006 Create `devices.ts` with revocation.
- [ ] T007 [P] [US1] GAME-AUTH-2FA-R007 Create `disable.ts` with 2FA disable.
- [ ] T008 [P] [US1] GAME-AUTH-2FA-R008 Create `force.ts` with force re-auth.
