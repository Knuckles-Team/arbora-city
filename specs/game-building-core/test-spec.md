# GAME-BUILDING-CORE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-CORE-R001 | Unit | Exercise the behaviour of: Place piece on grid. | The case passes and the game state matches the row. | `tests/game/building-core/place-piece-grid.test.ts::place_piece_on_grid` (planned) |
| T-1002 | GAME-BUILDING-CORE-R002 | Unit | Exercise the behaviour of: Snap to connection points. | The case passes and the game state matches the row. | `tests/game/building-core/snap-connection-points.test.ts::snap_to_connection_points` (planned) |
| T-1003 | GAME-BUILDING-CORE-R003 | Unit | Exercise the behaviour of: Validate structural support. | The case passes and the game state matches the row. | `tests/game/building-core/validate-structural-support.test.ts::validate_structural_support` (planned) |
| T-1004 | GAME-BUILDING-CORE-R004 | Unit | Exercise the behaviour of: Prevent piece clipping. | The case passes and the game state matches the row. | `tests/game/building-core/prevent-piece-clipping.test.ts::prevent_piece_clipping` (planned) |
| T-1005 | GAME-BUILDING-CORE-R005 | Unit | Exercise the behaviour of: Preview placement before placing. | The case passes and the game state matches the row. | `tests/game/building-core/preview-placement-before.test.ts::preview_placement_before_placing` (planned) |
