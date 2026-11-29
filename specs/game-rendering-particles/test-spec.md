# GAME-RENDERING-PARTICLES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-RENDERING-PARTICLES-R001 | Unit | Exercise the behaviour of: Define a particle type. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-001.test.ts::Particle definition should define a new particle type` |
| T-1002 | GAME-RENDERING-PARTICLES-R002 | Unit | Exercise the behaviour of: Spawn particles. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-002.test.ts::Particle spawning should spawn particles from a type` |
| T-1003 | GAME-RENDERING-PARTICLES-R003 | Integration | Exercise the behaviour of: Update particles. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-003.test.ts::Particle update should mark particles dead when lifetime expires` |
| T-1004 | GAME-RENDERING-PARTICLES-R004 | Integration | Exercise the behaviour of: Render particles. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-004.test.ts::Particle rendering should batch render particles` |
| T-1005 | GAME-RENDERING-PARTICLES-R005 | Integration | Exercise the behaviour of: Destroy dead particles. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-005.test.ts::Particle destruction should destroy dead particles` |
| T-1006 | GAME-RENDERING-PARTICLES-R006 | Integration | Exercise the behaviour of: Particle collision. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-006.test.ts::Particle collision should detect collision between particle and object` |
| T-1007 | GAME-RENDERING-PARTICLES-R007 | Integration | Exercise the behaviour of: Particle fade. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-007.test.ts::Particle fade should calculate alpha based on lifetime` |
| T-1008 | GAME-RENDERING-PARTICLES-R008 | Integration | Exercise the behaviour of: Particle size variation. | The case passes and the game state matches the row. | `tests/game/rendering-particles/test-008.test.ts::Size variation should calculate particle size based on lifetime` |
