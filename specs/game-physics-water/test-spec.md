# GAME-PHYSICS-WATER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PHYSICS-WATER-R001 | Unit | Exercise the behaviour of: Apply buoyancy. | The case passes and the game state matches the row. | `tests/game/physics-water/buoyancy.test.ts::apply_buoyancy` (planned) |
| T-1002 | GAME-PHYSICS-WATER-R002 | Unit | Exercise the behaviour of: Apply water drag. | The case passes and the game state matches the row. | `tests/game/physics-water/drag.test.ts::apply_water_drag` (planned) |
| T-1003 | GAME-PHYSICS-WATER-R003 | Unit | Exercise the behaviour of: Simulate waves. | The case passes and the game state matches the row. | `tests/game/physics-water/waves.test.ts::simulate_waves` (planned) |
| T-1004 | GAME-PHYSICS-WATER-R004 | Unit | Exercise the behaviour of: Detect water surface. | The case passes and the game state matches the row. | `tests/game/physics-water/surface.test.ts::detect_water_surface` (planned) |
| T-1005 | GAME-PHYSICS-WATER-R005 | Unit | Exercise the behaviour of: Float objects. | The case passes and the game state matches the row. | `tests/game/physics-water/float.test.ts::float_objects` (planned) |
