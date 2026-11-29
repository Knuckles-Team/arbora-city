# GAME-FPS-CONTROLS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FPS-CONTROLS-R001 | Contract | Press WASD keys. | Player moves in corresponding direction. | `fps-controls/test-001.ts` |
| T-1002 | GAME-FPS-CONTROLS-R002 | Contract | Hold sprint key. | Player moves faster. | `fps-controls/test-002.ts` |
| T-1003 | GAME-FPS-CONTROLS-R003 | Contract | Press jump key. | Player jumps upward. | `fps-controls/test-003.ts` |
| T-1004 | GAME-FPS-CONTROLS-R004 | Contract | Press crouch key. | Player model crouches. | `fps-controls/test-004.ts` |
| T-1005 | GAME-FPS-CONTROLS-R005 | Contract | Move mouse. | Camera rotates to match mouse movement. | `fps-controls/test-005.ts` |
| T-1006 | GAME-FPS-CONTROLS-R006 | Contract | Click game canvas. | Mouse cursor hidden and locked. | `fps-controls/test-006.ts` |
| T-1007 | GAME-FPS-CONTROLS-R007 | Contract | Press prone key. | Player enters prone position. | `fps-controls/test-007.ts` |
| T-1008 | GAME-FPS-CONTROLS-R008 | Contract | Player in air. | Player falls downward. | `fps-controls/test-008.ts` |
| T-1009 | GAME-FPS-CONTROLS-R009 | Contract | Player near wall. | Collision detected and player blocked. | `fps-controls/test-009.ts` |
| T-1010 | GAME-FPS-CONTROLS-R010 | Contract | Player on slope. | Player slides down slope. | `fps-controls/test-010.ts` |
