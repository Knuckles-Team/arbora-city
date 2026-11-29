# GAME-MODDING-LOADING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODDING-LOADING-R001 | Unit | Exercise the behaviour of: Discover mod files. | The case passes and the game state matches the row. | `tests/game/modding-loading/discover.test.ts::discover_mod_files` (planned) |
| T-1002 | GAME-MODDING-LOADING-R002 | Unit | Exercise the behaviour of: Resolve mod dependencies. | The case passes and the game state matches the row. | `tests/game/modding-loading/resolve.test.ts::resolve_mod_dependencies` (planned) |
| T-1003 | GAME-MODDING-LOADING-R003 | Unit | Exercise the behaviour of: Enforce mod load order. | The case passes and the game state matches the row. | `tests/game/modding-loading/order.test.ts::enforce_mod_load_order` (planned) |
| T-1004 | GAME-MODDING-LOADING-R004 | Unit | Exercise the behaviour of: Track mod load status. | The case passes and the game state matches the row. | `tests/game/modding-loading/status.test.ts::track_mod_load_status` (planned) |
