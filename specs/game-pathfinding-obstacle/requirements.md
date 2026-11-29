# GAME-PATHFINDING-OBSTACLE — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PATHFINDING-OBSTACLE-R001` | **Detect obstacle.** The game detects an obstacle in an NPC's path. Caller chain: `src/game/pathfinding/obstacle/index.ts` -> `src/game/pathfinding/obstacle/detect.ts` (planned). Shape: `src/game/pathfinding/obstacle/detect.ts` (planned); it exports one function for this row, `detect_obstacle`, and reuses the shared helpers in `src/game/pathfinding/obstacle/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-obstacle/detect.test.ts::detect_obstacle` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-OBSTACLE-R002` | **Avoid obstacle.** The game calculates an alternative path around the obstacle. Caller chain: `src/game/pathfinding/obstacle/index.ts` -> `src/game/pathfinding/obstacle/avoid.ts` (planned). Shape: `src/game/pathfinding/obstacle/avoid.ts` (planned); it exports one function for this row, `avoid_obstacle`, and reuses the shared helpers in `src/game/pathfinding/obstacle/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-obstacle/avoid.test.ts::avoid_obstacle` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-OBSTACLE-R003` | **Recalculate path.** The game recalculates the full path when avoidance fails. Caller chain: `src/game/pathfinding/obstacle/index.ts` -> `src/game/pathfinding/obstacle/recalculate.ts` (planned). Shape: `src/game/pathfinding/obstacle/recalculate.ts` (planned); it exports one function for this row, `recalculate_path`, and reuses the shared helpers in `src/game/pathfinding/obstacle/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-obstacle/recalculate.test.ts::recalculate_path` (planned, unit): the row holds when this case passes. |
