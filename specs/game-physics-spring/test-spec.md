# GAME-PHYSICS-SPRING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-SPRING-R001 | Unit | Exercise the behaviour of: Create a spring. | The case passes and the game state matches the row. | `tests/game/physics-spring/test-001.test.ts::Spring creation should create a spring between two points` |
| T-1002 | GAME-PHYSICS-SPRING-R002 | Unit | Exercise the behaviour of: Set spring stiffness. | The case passes and the game state matches the row. | `tests/game/physics-spring/test-002.test.ts::Spring stiffness should set spring stiffness` |
| T-1003 | GAME-PHYSICS-SPRING-R003 | Unit | Exercise the behaviour of: Set spring damping. | The case passes and the game state matches the row. | `tests/game/physics-spring/test-003.test.ts::Spring damping should set spring damping` |
| T-1004 | GAME-PHYSICS-SPRING-R004 | Unit | Exercise the behaviour of: Calculate spring force. | The case passes and the game state matches the row. | `tests/game/physics-spring/test-004.test.ts::Spring force should calculate spring force at rest` |
