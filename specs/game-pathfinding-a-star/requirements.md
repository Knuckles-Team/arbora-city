# GAME-PATHFINDING-ASTAR — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PATHFINDING-ASTAR-R001` | **Calculate path.** The game calculates a path using A* algorithm. Caller chain: `src/game/pathfinding/a-star/index.ts` -> `src/game/pathfinding/a-star/calculate.ts` (planned). Shape: `src/game/pathfinding/a-star/calculate.ts` (planned); it exports one function for this row, `calculate_path`, and reuses the shared helpers in `src/game/pathfinding/a-star/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-a-star/calculate.test.ts::calculate_path` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-ASTAR-R002` | **Set heuristic.** The game sets the heuristic function for A*. Caller chain: `src/game/pathfinding/a-star/index.ts` -> `src/game/pathfinding/a-star/heuristic.ts` (planned). Shape: `src/game/pathfinding/a-star/heuristic.ts` (planned); it exports one function for this row, `set_heuristic`, and reuses the shared helpers in `src/game/pathfinding/a-star/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-a-star/heuristic.test.ts::set_heuristic` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-ASTAR-R003` | **Smooth path.** The game smooths the calculated path. Caller chain: `src/game/pathfinding/a-star/index.ts` -> `src/game/pathfinding/a-star/smooth.ts` (planned). Shape: `src/game/pathfinding/a-star/smooth.ts` (planned); it exports one function for this row, `smooth_path`, and reuses the shared helpers in `src/game/pathfinding/a-star/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-a-star/smooth.test.ts::smooth_path` (planned, unit): the row holds when this case passes. |
