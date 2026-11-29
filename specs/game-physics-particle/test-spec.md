# GAME-PHYSICS-PARTICLE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-PARTICLE-R001 | Unit | Exercise the behaviour of: Update particle position. | The case passes and the game state matches the row. | `tests/game/physics-particle/test-001.test.ts::Position update should clamp position to bounds` |
| T-1002 | GAME-PHYSICS-PARTICLE-R002 | Unit | Exercise the behaviour of: Detect particle collisions. | The case passes and the game state matches the row. | `tests/game/physics-particle/test-002.test.ts::Collision detection should detect collision between particles` |
| T-1003 | GAME-PHYSICS-PARTICLE-R003 | Unit | Exercise the behaviour of: Apply particle forces. | The case passes and the game state matches the row. | `tests/game/physics-particle/test-003.test.ts::Apply forces should apply a force vector` |
| T-1004 | GAME-PHYSICS-PARTICLE-R004 | Unit | Exercise the behaviour of: Manage particle lifecycle. | The case passes and the game state matches the row. | `tests/game/physics-particle/test-004.test.ts::Lifecycle management should create a particle` |
