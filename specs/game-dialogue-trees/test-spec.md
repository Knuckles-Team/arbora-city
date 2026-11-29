# GAME-DIALOGUE-TREES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DIALOGUE-TREES-R001 | Contract | Define tree. | Dialogue tree created. | `tests/game/dialogue-trees/test-001.test.ts` |
| T-1002 | GAME-DIALOGUE-TREES-R002 | Contract | Start dialogue. | Dialogue started. | `tests/game/dialogue-trees/test-002.test.ts` |
| T-1003 | GAME-DIALOGUE-TREES-R003 | Contract | Present choices. | Choices displayed. | `tests/game/dialogue-trees/test-003.test.ts` |
| T-1004 | GAME-DIALOGUE-TREES-R004 | Contract | Select choice. | Dialogue advances. | `tests/game/dialogue-trees/test-004.test.ts` |
| T-1005 | GAME-DIALOGUE-TREES-R005 | Contract | End dialogue. | Dialogue ended. | `tests/game/dialogue-trees/test-005.test.ts` |
| T-1006 | GAME-DIALOGUE-TREES-R006 | Contract | Show text. | Text displayed. | `tests/game/dialogue-trees/test-006.test.ts` |
| T-1007 | GAME-DIALOGUE-TREES-R007 | Contract | Check conditions. | Conditions evaluated. | `tests/game/dialogue-trees/test-007.test.ts` |
| T-1008 | GAME-DIALOGUE-TREES-R008 | Contract | Enter node. | Actions triggered. | `tests/game/dialogue-trees/test-008.test.ts` |
