# GAME-AUTH-SECURITY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-AUTH-SECURITY-R001 Create `ratelimit.ts` with rate limiting.
- [ ] T002 [P] [US1] GAME-AUTH-SECURITY-R002 Create `lock.ts` with account lock.
- [ ] T003 [P] [US1] GAME-AUTH-SECURITY-R003 Create `detect.ts` with attack detection.
- [ ] T004 [P] [US1] GAME-AUTH-SECURITY-R004 Create `origin.ts` with origin validation.
- [ ] T005 [P] [US1] GAME-AUTH-SECURITY-R005 Create `anomaly.ts` with anomaly alerting.
- [ ] T006 [P] [US1] GAME-AUTH-SECURITY-R006 Create `rotate.ts` with secret rotation.
- [ ] T007 [P] [US1] GAME-AUTH-SECURITY-R007 Create `fixation.ts` with fixation prevention.
- [ ] T008 [P] [US1] GAME-AUTH-SECURITY-R008 Create `monitor.ts` with pattern monitoring.
