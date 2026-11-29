# GAME-RENDERING-FX — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-FX-R001 | Contract | Apply bloom. | Bloom applied. | `tests/game/rendering-fx/test-001.test.ts` |
| T-1002 | GAME-RENDERING-FX-R002 | Contract | Apply blur. | Blur applied. | `tests/game/rendering-fx/test-002.test.ts` |
| T-1003 | GAME-RENDERING-FX-R003 | Contract | Apply DOF. | DOF applied. | `tests/game/rendering-fx/test-003.test.ts` |
| T-1004 | GAME-RENDERING-FX-R004 | Contract | Apply grading. | Grading applied. | `tests/game/rendering-fx/test-004.test.ts` |
| T-1005 | GAME-RENDERING-FX-R005 | Contract | Apply vignette. | Vignette applied. | `tests/game/rendering-fx/test-005.test.ts` |
| T-1006 | GAME-RENDERING-FX-R006 | Contract | Apply aberration. | Aberration applied. | `tests/game/rendering-fx/test-006.test.ts` |
| T-1007 | GAME-RENDERING-FX-R007 | Contract | Combine effects. | Effects combined. | `tests/game/rendering-fx/test-007.test.ts` |
| T-1008 | GAME-RENDERING-FX-R008 | Contract | Toggle effect. | Effect toggled. | `tests/game/rendering-fx/test-008.test.ts` |
