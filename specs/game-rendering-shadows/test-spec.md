# GAME-RENDERING-SHADOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-SHADOWS-R001 | Contract | Generate shadow. | Shadow map generated. | `tests/game/rendering-shadows/test-001.test.ts` |
| T-1002 | GAME-RENDERING-SHADOWS-R002 | Contract | Apply cascades. | Cascades applied. | `tests/game/rendering-shadows/test-002.test.ts` |
| T-1003 | GAME-RENDERING-SHADOWS-R003 | Contract | Filter shadow. | Filtered shadow. | `tests/game/rendering-shadows/test-003.test.ts` |
| T-1004 | GAME-RENDERING-SHADOWS-R004 | Contract | Update shadow. | Shadow updated. | `tests/game/rendering-shadows/test-004.test.ts` |
| T-1005 | GAME-RENDERING-SHADOWS-R005 | Contract | Cast shadow. | Shadow cast. | `tests/game/rendering-shadows/test-005.test.ts` |
| T-1006 | GAME-RENDERING-SHADOWS-R006 | Contract | Receive shadow. | Shadow received. | `tests/game/rendering-shadows/test-006.test.ts` |
| T-1007 | GAME-RENDERING-SHADOWS-R007 | Contract | Cull shadow. | Shadow culled. | `tests/game/rendering-shadows/test-007.test.ts` |
| T-1008 | GAME-RENDERING-SHADOWS-R008 | Contract | Toggle shadows. | Shadows toggled. | `tests/game/rendering-shadows/test-008.test.ts` |
