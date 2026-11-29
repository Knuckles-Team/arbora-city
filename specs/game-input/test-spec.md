# GAME-INPUT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-INPUT-R001 | Contract | Define key mapping. | Key mapped to action. | `input/test-001.ts` |
| T-1002 | GAME-INPUT-R002 | Contract | Define mouse mapping. | Mouse button mapped. | `input/test-002.ts` |
| T-1003 | GAME-INPUT-R003 | Contract | Read key state. | Key state returned. | `input/test-003.ts` |
| T-1004 | GAME-INPUT-R004 | Contract | Read mouse state. | Mouse state returned. | `input/test-004.ts` |
| T-1005 | GAME-INPUT-R005 | Contract | Change binding. | Binding changed. | `input/test-005.ts` |
| T-1006 | GAME-INPUT-R006 | Contract | Read frame input. | Key press detected. | `input/test-006.ts` |
| T-1007 | GAME-INPUT-R007 | Contract | Input occurs. | Event dispatched. | `input/test-007.ts` |
| T-1008 | GAME-INPUT-R008 | Contract | Reset bindings. | Bindings reset. | `input/test-008.ts` |
