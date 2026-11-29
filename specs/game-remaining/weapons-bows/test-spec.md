# GAME-WEAPONS-BOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-BOWS-R001 | Contract | Define bow. | Bow type created. | `weapons-bows/test-001.ts` |
| T-1002 | GAME-WEAPONS-BOWS-R002 | Contract | Draw bow. | Bow drawn. | `weapons-bows/test-002.ts` |
| T-1003 | GAME-WEAPONS-BOWS-R003 | Contract | Release. | Arrow fired. | `weapons-bows/test-003.ts` |
| T-1004 | GAME-WEAPONS-BOWS-R004 | Contract | Track arrow. | Flight tracked. | `weapons-bows/test-004.ts` |
| T-1005 | GAME-WEAPONS-BOWS-R005 | Contract | Detect hit. | Hit detected. | `weapons-bows/test-005.ts` |
| T-1006 | GAME-WEAPONS-BOWS-R006 | Contract | Stick arrow. | Arrow stuck. | `weapons-bows/test-006.ts` |
| T-1007 | GAME-WEAPONS-BOWS-R007 | Contract | Scale damage. | Damage scaled. | `weapons-bows/test-007.ts` |
