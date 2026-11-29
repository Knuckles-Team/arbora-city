# GAME-NETWORKING — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-NETWORKING-R001 Create `connection.ts` with connection init.
- [ ] T002 [P] [US1] GAME-NETWORKING-R002 Create `serialize.ts` with message serialization.
- [ ] T003 [P] [US1] GAME-NETWORKING-R003 Create `deserialize.ts` with deserialization.
- [ ] T004 [P] [US1] GAME-NETWORKING-R004 Create `reliable.ts` with reliable delivery.
- [ ] T005 [P] [US1] GAME-NETWORKING-R005 Create `unreliable.ts` with unreliable delivery.
- [ ] T006 [P] [US1] GAME-NETWORKING-R006 Create `ordering.ts` with sequence ordering.
- [ ] T007 [P] [US1] GAME-NETWORKING-R007 Create `loss.ts` with loss detection.
- [ ] T008 [P] [US1] GAME-NETWORKING-R008 Create `retransmit.ts` with retransmission.
- [ ] T009 [P] [US1] GAME-NETWORKING-R009 Create `compress.ts` with message compression.
- [ ] T010 [P] [US1] GAME-NETWORKING-R010 Create `disconnect.ts` with graceful close.
