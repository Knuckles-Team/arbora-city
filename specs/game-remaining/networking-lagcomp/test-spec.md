# GAME-NETWORKING-LAG-COMP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-LAG-COMP-R001 | Contract | Rewind. | State rewound. | `networking-lagcomp/test-001.ts` |
| T-1002 | GAME-NETWORKING-LAG-COMP-R002 | Contract | Correct. | Hit corrected. | `networking-lagcomp/test-002.ts` |
| T-1003 | GAME-NETWORKING-LAG-COMP-R003 | Contract | Correct. | Aim corrected. | `networking-lagcomp/test-003.ts` |
| T-1004 | GAME-NETWORKING-LAG-COMP-R004 | Contract | Store. | History stored. | `networking-lagcomp/test-004.ts` |
| T-1005 | GAME-NETWORKING-LAG-COMP-R005 | Contract | Clear. | History cleared. | `networking-lagcomp/test-005.ts` |
