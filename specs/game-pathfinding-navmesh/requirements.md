# GAME-PATHFINDING-NAVMESSH — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-PATHFINDING-NAVMESSH-R001` | **Generate navmesh.** The game generates a navmesh from level geometry. Caller chain: `src/game/pathfinding/navmesh/index.ts` -> `src/game/pathfinding/navmesh/generate.ts` (planned). Shape: `src/game/pathfinding/navmesh/generate.ts` (planned); it exports one function for this row, `generate_navmesh`, and reuses the shared helpers in `src/game/pathfinding/navmesh/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-navmesh/generate.test.ts::generate_navmesh` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-NAVMESSH-R002` | **Update navmesh.** The game updates the navmesh when the world changes. Caller chain: `src/game/pathfinding/navmesh/index.ts` -> `src/game/pathfinding/navmesh/update.ts` (planned). Shape: `src/game/pathfinding/navmesh/update.ts` (planned); it exports one function for this row, `update_navmesh`, and reuses the shared helpers in `src/game/pathfinding/navmesh/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-navmesh/update.test.ts::update_navmesh` (planned, unit): the row holds when this case passes. |
| `GAME-PATHFINDING-NAVMESSH-R003` | **Query navmesh.** The game queries the navmesh for pathfinding. Caller chain: `src/game/pathfinding/navmesh/index.ts` -> `src/game/pathfinding/navmesh/query.ts` (planned). Shape: `src/game/pathfinding/navmesh/query.ts` (planned); it exports one function for this row, `query_navmesh`, and reuses the shared helpers in `src/game/pathfinding/navmesh/` that exist when the owning change lands. Depends: none. | `tests/game/pathfinding-navmesh/query.test.ts::query_navmesh` (planned, unit): the row holds when this case passes. |
