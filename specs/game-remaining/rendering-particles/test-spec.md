# GAME-RENDERING-PARTICLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-PARTICLES-R001 | Contract | Define particle. | Particle type created. | `rendering-particles/test-001.ts` |
| T-1002 | GAME-RENDERING-PARTICLES-R002 | Contract | Spawn particles. | Particles spawned. | `rendering-particles/test-002.ts` |
| T-1003 | GAME-RENDERING-PARTICLES-R003 | Contract | Update particles. | Particles updated. | `rendering-particles/test-003.ts` |
| T-1004 | GAME-RENDERING-PARTICLES-R004 | Contract | Render particles. | Particles rendered. | `rendering-particles/test-004.ts` |
| T-1005 | GAME-RENDERING-PARTICLES-R005 | Contract | Destroy particles. | Dead particles removed. | `rendering-particles/test-005.ts` |
| T-1006 | GAME-RENDERING-PARTICLES-R006 | Contract | Check collision. | Collision detected. | `rendering-particles/test-006.ts` |
| T-1007 | GAME-RENDERING-PARTICLES-R007 | Contract | Fade particle. | Particle faded. | `rendering-particles/test-007.ts` |
| T-1008 | GAME-RENDERING-PARTICLES-R008 | Contract | Set size. | Size varied. | `rendering-particles/test-008.ts` |
