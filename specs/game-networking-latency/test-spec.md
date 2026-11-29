# GAME-NETWORKING-LATENCY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-LATENCY-R001 | Contract | Client inputs an action. | Action applied locally immediately. | `networking-latency/test-001.ts` |
| T-1002 | GAME-NETWORKING-LATENCY-R002 | Contract | Receive server tick. | Server state received. | `networking-latency/test-002.ts` |
| T-1003 | GAME-NETWORKING-LATENCY-R003 | Contract | Receive server state. | Local state adjusted to match server. | `networking-latency/test-003.ts` |
| T-1004 | GAME-NETWORKING-LATENCY-R004 | Contract | Trigger rollback. | Client state rolled back to specified tick. | `networking-latency/test-004.ts` |
| T-1005 | GAME-NETWORKING-LATENCY-R005 | Contract | Rollback complete. | Actions replayed onto reconciled state. | `networking-latency/test-005.ts` |
| T-1006 | GAME-NETWORKING-LATENCY-R006 | Contract | Receive two state updates. | Rendering smoothly interpolated between states. | `networking-latency/test-006.ts` |
| T-1007 | GAME-NETWORKING-LATENCY-R007 | Contract | Measure latency. | RTT value calculated and stored. | `networking-latency/test-007.ts` |
| T-1008 | GAME-NETWORKING-LATENCY-R008 | Contract | Change measured latency. | Prediction window adjusted accordingly. | `networking-latency/test-008.ts` |
