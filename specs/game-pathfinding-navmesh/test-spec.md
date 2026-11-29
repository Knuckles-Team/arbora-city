# GAME-PATHFINDING-NAVMESSH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PATHFINDING-NAVMESSH-R001 | Unit | Exercise the behaviour of: Generate navmesh. | The case passes and the game state matches the row. | `tests/game/pathfinding-navmesh/generate.test.ts::generate_navmesh` (planned) |
| T-1002 | GAME-PATHFINDING-NAVMESSH-R002 | Unit | Exercise the behaviour of: Update navmesh. | The case passes and the game state matches the row. | `tests/game/pathfinding-navmesh/update.test.ts::update_navmesh` (planned) |
| T-1003 | GAME-PATHFINDING-NAVMESSH-R003 | Unit | Exercise the behaviour of: Query navmesh. | The case passes and the game state matches the row. | `tests/game/pathfinding-navmesh/query.test.ts::query_navmesh` (planned) |
