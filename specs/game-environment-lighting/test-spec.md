# GAME-ENVIRONMENT-LIGHTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-LIGHTING-R001 | Contract | Set global. | Global lighting set. | `environment-lighting/test-001.ts` |
| T-1002 | GAME-ENVIRONMENT-LIGHTING-R002 | Contract | Set ambient. | Ambient set. | `environment-lighting/test-002.ts` |
| T-1003 | GAME-ENVIRONMENT-LIGHTING-R003 | Contract | Add point. | Point light added. | `environment-lighting/test-003.ts` |
| T-1004 | GAME-ENVIRONMENT-LIGHTING-R004 | Contract | Remove point. | Point light removed. | `environment-lighting/test-004.ts` |
| T-1005 | GAME-ENVIRONMENT-LIGHTING-R005 | Contract | Set color. | Color set. | `environment-lighting/test-005.ts` |
| T-1006 | GAME-ENVIRONMENT-LIGHTING-R006 | Contract | Set intensity. | Intensity set. | `environment-lighting/test-006.ts` |
| T-1007 | GAME-ENVIRONMENT-LIGHTING-R007 | Contract | Toggle. | Lights toggled. | `environment-lighting/test-007.ts` |
