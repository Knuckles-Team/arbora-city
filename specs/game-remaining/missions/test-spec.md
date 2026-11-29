# GAME-MISSIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MISSIONS-R001 | Contract | Create a mission. | Mission created. | `missions/test-001.ts` |
| T-1002 | GAME-MISSIONS-R002 | Contract | Accept a mission. | Mission accepted. | `missions/test-002.ts` |
| T-1003 | GAME-MISSIONS-R003 | Contract | Perform objective action. | Objective progress updated. | `missions/test-003.ts` |
| T-1004 | GAME-MISSIONS-R004 | Contract | All objectives met. | Mission completed. | `missions/test-004.ts` |
| T-1005 | GAME-MISSIONS-R005 | Contract | Complete mission. | Rewards granted. | `missions/test-005.ts` |
| T-1006 | GAME-MISSIONS-R006 | Contract | Show mission. | Mission status displayed. | `missions/test-006.ts` |
| T-1007 | GAME-MISSIONS-R007 | Contract | Mission fails. | Mission failed. | `missions/test-007.ts` |
| T-1008 | GAME-MISSIONS-R008 | Contract | List missions. | Available missions shown. | `missions/test-008.ts` |
