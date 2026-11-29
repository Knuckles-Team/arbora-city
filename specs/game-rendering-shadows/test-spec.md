# GAME-RENDERING-SHADOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-SHADOWS-R001 | Contract | Generate shadow. | Shadow map generated. | `rendering-shadows/test-001.ts` |
| T-1002 | GAME-RENDERING-SHADOWS-R002 | Contract | Apply cascades. | Cascades applied. | `rendering-shadows/test-002.ts` |
| T-1003 | GAME-RENDERING-SHADOWS-R003 | Contract | Filter shadow. | Filtered shadow. | `rendering-shadows/test-003.ts` |
| T-1004 | GAME-RENDERING-SHADOWS-R004 | Contract | Update shadow. | Shadow updated. | `rendering-shadows/test-004.ts` |
| T-1005 | GAME-RENDERING-SHADOWS-R005 | Contract | Cast shadow. | Shadow cast. | `rendering-shadows/test-005.ts` |
| T-1006 | GAME-RENDERING-SHADOWS-R006 | Contract | Receive shadow. | Shadow received. | `rendering-shadows/test-006.ts` |
| T-1007 | GAME-RENDERING-SHADOWS-R007 | Contract | Cull shadow. | Shadow culled. | `rendering-shadows/test-007.ts` |
| T-1008 | GAME-RENDERING-SHADOWS-R008 | Contract | Toggle shadows. | Shadows toggled. | `rendering-shadows/test-008.ts` |
