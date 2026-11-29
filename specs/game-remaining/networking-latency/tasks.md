# GAME-NETWORKING-LATENCY — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-NETWORKING-LATENCY-R001 Create `predict.ts` with local prediction.
- [ ] T002 [P] [US1] GAME-NETWORKING-LATENCY-R002 Create `reconcile.ts` with state receive.
- [ ] T003 [P] [US1] GAME-NETWORKING-LATENCY-R003 Create `reconcile.ts` with reconciliation.
- [ ] T004 [P] [US1] GAME-NETWORKING-LATENCY-R004 Create `rollback.ts` with rollback.
- [ ] T005 [P] [US1] GAME-NETWORKING-LATENCY-R005 Create `replay.ts` with action replay.
- [ ] T006 [P] [US1] GAME-NETWORKING-LATENCY-R006 Create `interpolate.ts` with interpolation.
- [ ] T007 [P] [US1] GAME-NETWORKING-LATENCY-R007 Create `measure.ts` with latency measurement.
- [ ] T008 [P] [US1] GAME-NETWORKING-LATENCY-R008 Create `adjust.ts` with window adjustment.
