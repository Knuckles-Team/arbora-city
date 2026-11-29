# GAME-COMPASS-BEARING — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-COMPASS-BEARING-R001` | **Show heading number.** The game shows the heading number (0-360). Caller chain: `src/game/compass/bearing/index.ts` -> `src/game/compass/bearing/number.ts` (planned). Shape: `src/game/compass/bearing/number.ts` (planned); it exports one function for this row, `show_heading_number`, and reuses the shared helpers in `src/game/compass/bearing/` that exist when the owning change lands. Depends: none. | `tests/game/compass-bearing/number.test.ts::show_heading_number` (planned, unit): the row holds when this case passes. |
| `GAME-COMPASS-BEARING-R002` | **Show direction bearing.** The game shows the direction bearing (N, NE, E, SE, S, SW, W, NW). Caller chain: `src/game/compass/bearing/index.ts` -> `src/game/compass/bearing/direction.ts` (planned). Shape: `src/game/compass/bearing/direction.ts` (planned); it exports one function for this row, `show_direction_bearing`, and reuses the shared helpers in `src/game/compass/bearing/` that exist when the owning change lands. Depends: none. | `tests/game/compass-bearing/direction.test.ts::show_direction_bearing` (planned, unit): the row holds when this case passes. |
| `GAME-COMPASS-BEARING-R003` | **Show objective bearing.** The game shows a bearing indicator to the objective. Caller chain: `src/game/compass/bearing/index.ts` -> `src/game/compass/bearing/objective.ts` (planned). Shape: `src/game/compass/bearing/objective.ts` (planned); it exports one function for this row, `show_objective_bearing`, and reuses the shared helpers in `src/game/compass/bearing/` that exist when the owning change lands. Depends: none. | `tests/game/compass-bearing/objective.test.ts::show_objective_bearing` (planned, unit): the row holds when this case passes. |
