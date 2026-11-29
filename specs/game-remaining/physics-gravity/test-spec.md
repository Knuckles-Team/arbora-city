# GAME-PHYSICS-GRAVITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-GRAVITY-R001 | Contract | Apply gravity. | Gravity applied. | `physics-gravity/test-001.ts` |
| T-1002 | GAME-PHYSICS-GRAVITY-R002 | Contract | Integrate. | Position updated. | `physics-gravity/test-002.ts` |
| T-1003 | GAME-PHYSICS-GRAVITY-R003 | Contract | Apply drag. | Drag applied. | `physics-gravity/test-003.ts` |
| T-1004 | GAME-PHYSICS-GRAVITY-R004 | Contract | Move body. | Body moved. | `physics-gravity/test-004.ts` |
| T-1005 | GAME-PHYSICS-GRAVITY-R005 | Contract | Bounce body. | Body bounced. | `physics-gravity/test-005.ts` |
| T-1006 | GAME-PHYSICS-GRAVITY-R006 | Contract | Zero gravity. | Gravity removed. | `physics-gravity/test-006.ts` |
| T-1007 | GAME-PHYSICS-GRAVITY-R007 | Contract | Simulate weight. | Weight simulated. | `physics-gravity/test-007.ts` |
| T-1008 | GAME-PHYSICS-GRAVITY-R008 | Contract | Apply force. | Force applied. | `physics-gravity/test-008.ts` |
