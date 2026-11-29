# GAME-BUILDING-STRUCTURAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-STRUCTURAL-R001 | Unit | Exercise the behaviour of: Calculate load chain. | The case passes and the game state matches the row. | `tests/game/building-structural/calculate-load-chain.test.ts::calculate_load_chain` (planned) |
| T-1002 | GAME-BUILDING-STRUCTURAL-R002 | Unit | Exercise the behaviour of: Validate structural support. | The case passes and the game state matches the row. | `tests/game/building-structural/validate-structural-support.test.ts::validate_structural_support` (planned) |
| T-1003 | GAME-BUILDING-STRUCTURAL-R003 | Unit | Exercise the behaviour of: Detect weak points. | The case passes and the game state matches the row. | `tests/game/building-structural/detect-weak-points.test.ts::detect_weak_points` (planned) |
| T-1004 | GAME-BUILDING-STRUCTURAL-R004 | Unit | Exercise the behaviour of: Prevent unsupported placement. | The case passes and the game state matches the row. | `tests/game/building-structural/prevent-unsupported-placement.test.ts::prevent_unsupported_placement` (planned) |
| T-1005 | GAME-BUILDING-STRUCTURAL-R005 | Unit | Exercise the behaviour of: Cascade collapse on support removal. | The case passes and the game state matches the row. | `tests/game/building-structural/cascade-collapse-support.test.ts::cascade_collapse_on_support_removal` (planned) |
