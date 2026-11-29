# GAME-RENDERING-PARTICLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-PARTICLES-R001 | Contract | Define particle. | Particle type created. | `tests/game/rendering-particles/test-001.test.ts` |
| T-1002 | GAME-RENDERING-PARTICLES-R002 | Contract | Spawn particles. | Particles spawned. | `tests/game/rendering-particles/test-002.test.ts` |
| T-1003 | GAME-RENDERING-PARTICLES-R003 | Contract | Update particles. | Particles updated. | `tests/game/rendering-particles/test-003.test.ts` |
| T-1004 | GAME-RENDERING-PARTICLES-R004 | Contract | Render particles. | Particles rendered. | `tests/game/rendering-particles/test-004.test.ts` |
| T-1005 | GAME-RENDERING-PARTICLES-R005 | Contract | Destroy particles. | Dead particles removed. | `tests/game/rendering-particles/test-005.test.ts` |
| T-1006 | GAME-RENDERING-PARTICLES-R006 | Contract | Check collision. | Collision detected. | `tests/game/rendering-particles/test-006.test.ts` |
| T-1007 | GAME-RENDERING-PARTICLES-R007 | Contract | Fade particle. | Particle faded. | `tests/game/rendering-particles/test-007.test.ts` |
| T-1008 | GAME-RENDERING-PARTICLES-R008 | Contract | Set size. | Size varied. | `tests/game/rendering-particles/test-008.test.ts` |
