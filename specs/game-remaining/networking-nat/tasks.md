# GAME-NETWORKING-NAT — Implementation tasks

Governing spec: [spec.md](spec.md). Design: [plan.md](plan.md). Rows: [requirements.md](requirements.md).

Each task line reads `- [ ] T001 [P] [US1] <ID>-R012.4 description`. The task number and row ID are required.
`[P]` marks a task that may run in parallel. `[US1]` names the user story. Order tasks producer first.

- [ ] T001 [P] [US1] GAME-NETWORKING-NAT-R001 Create `stun.ts` with IP discovery.
- [ ] T002 [P] [US1] GAME-NETWORKING-NAT-R002 Create `gather.ts` with candidate gathering.
- [ ] T003 [P] [US1] GAME-NETWORKING-NAT-R003 Create `offer.ts` with offer creation.
- [ ] T004 [P] [US1] GAME-NETWORKING-NAT-R004 Create `answer.ts` with answer handling.
- [ ] T005 [P] [US1] GAME-NETWORKING-NAT-R005 Create `p2p.ts` with P2P establishment.
- [ ] T006 [P] [US1] GAME-NETWORKING-NAT-R006 Create `turn.ts` with TURN fallback.
- [ ] T007 [P] [US1] GAME-NETWORKING-NAT-R007 Create `quality.ts` with quality monitoring.
- [ ] T008 [P] [US1] GAME-NETWORKING-NAT-R008 Create `drop.ts` with drop handling.
