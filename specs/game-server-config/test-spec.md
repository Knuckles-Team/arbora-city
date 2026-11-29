# GAME-SERVER-CONFIG — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-CONFIG-R001 | Unit | Exercise the behaviour of: Load server config. | The case passes and the game state matches the row. | `tests/game/server-config/load.test.ts::load_server_config` (planned) |
| T-1002 | GAME-SERVER-CONFIG-R002 | Unit | Exercise the behaviour of: Validate server config. | The case passes and the game state matches the row. | `tests/game/server-config/validate.test.ts::validate_server_config` (planned) |
| T-1003 | GAME-SERVER-CONFIG-R003 | Unit | Exercise the behaviour of: Apply default config. | The case passes and the game state matches the row. | `tests/game/server-config/default.test.ts::apply_default_config` (planned) |
| T-1004 | GAME-SERVER-CONFIG-R004 | Unit | Exercise the behaviour of: Hot-reload config. | The case passes and the game state matches the row. | `tests/game/server-config/default.test.ts::hot_reload_config` (planned) |
