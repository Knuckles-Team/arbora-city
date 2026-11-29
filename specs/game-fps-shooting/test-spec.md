# GAME-FPS-SHOOTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-FPS-SHOOTING-R001 | Contract | Press fire button. | Weapon fires. | `fps-shooting/test-001.ts` |
| T-1002 | GAME-FPS-SHOOTING-R002 | Contract | Fire a weapon. | Ray cast from camera forward. | `fps-shooting/test-002.ts` |
| T-1003 | GAME-FPS-SHOOTING-R003 | Contract | Cast ray. | Hit detected on target. | `fps-shooting/test-003.ts` |
| T-1004 | GAME-FPS-SHOOTING-R004 | Contract | Register a hit. | Target takes damage. | `fps-shooting/test-004.ts` |
| T-1005 | GAME-FPS-SHOOTING-R005 | Contract | Fire a weapon. | Ammunition count decremented. | `fps-shooting/test-005.ts` |
| T-1006 | GAME-FPS-SHOOTING-R006 | Contract | Select different weapon. | Active weapon changed. | `fps-shooting/test-006.ts` |
| T-1007 | GAME-FPS-SHOOTING-R007 | Contract | Trigger reload. | Weapon reloaded. | `fps-shooting/test-007.ts` |
| T-1008 | GAME-FPS-SHOOTING-R008 | Contract | Last bullet fired. | Empty magazine state set. | `fps-shooting/test-008.ts` |
| T-1009 | GAME-FPS-SHOOTING-R009 | Contract | Fire a weapon. | Shot direction randomized within spread. | `fps-shooting/test-009.ts` |
| T-1010 | GAME-FPS-SHOOTING-R010 | Contract | Fire a weapon. | Camera kicked back by recoil amount. | `fps-shooting/test-010.ts` |
