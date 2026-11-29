# GAME-NETWORKING-BW-OPT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-BW-OPT-R001 | Contract | Compress. | Message compressed. | `networking-bandwidth-opt/test-001.ts` |
| T-1002 | GAME-NETWORKING-BW-OPT-R002 | Contract | Send delta. | Delta sent. | `networking-bandwidth-opt/test-002.ts` |
| T-1003 | GAME-NETWORKING-BW-OPT-R003 | Contract | Batch. | Messages batched. | `networking-bandwidth-opt/test-003.ts` |
| T-1004 | GAME-NETWORKING-BW-OPT-R004 | Contract | Throttle. | Throttled. | `networking-bandwidth-opt/test-004.ts` |
| T-1005 | GAME-NETWORKING-BW-OPT-R005 | Contract | Prioritize. | Prioritized. | `networking-bandwidth-opt/test-005.ts` |
