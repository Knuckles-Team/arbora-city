# GAME-SERVER-MANAGEMENT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-MANAGEMENT-R001 | Unit | Exercise the behaviour of: Authenticate administrators. | The case passes and the game state matches the row. | `tests/game/server-management/index.test.ts::authenticate_administrators` (planned) |
| T-1002 | GAME-SERVER-MANAGEMENT-R002 | Unit | Exercise the behaviour of: Display server list. | The case passes and the game state matches the row. | `tests/game/server-management/index.test.ts::display_server_list` (planned) |
| T-1003 | GAME-SERVER-MANAGEMENT-R003 | Unit | Exercise the behaviour of: Execute admin commands. | The case passes and the game state matches the row. | `tests/game/server-management/commands.test.ts::execute_admin_commands` (planned) |
| T-1004 | GAME-SERVER-MANAGEMENT-R004 | Unit | Exercise the behaviour of: Manage players. | The case passes and the game state matches the row. | `tests/game/server-management/index.test.ts::manage_players` (planned) |
| T-1005 | GAME-SERVER-MANAGEMENT-R005 | Unit | Exercise the behaviour of: Manage bans. | The case passes and the game state matches the row. | `tests/game/server-management/bans.test.ts::manage_bans` (planned) |
| T-1006 | GAME-SERVER-MANAGEMENT-R006 | Unit | Exercise the behaviour of: Schedule maintenance. | The case passes and the game state matches the row. | `tests/game/server-management/index.test.ts::schedule_maintenance` (planned) |
| T-1007 | GAME-SERVER-MANAGEMENT-R007 | Unit | Exercise the behaviour of: Update server config. | The case passes and the game state matches the row. | `tests/game/server-management/config.test.ts::update_server_config` (planned) |
| T-1008 | GAME-SERVER-MANAGEMENT-R008 | Unit | Exercise the behaviour of: Log admin activity. | The case passes and the game state matches the row. | `tests/game/server-management/audit.test.ts::log_admin_activity` (planned) |
| T-1009 | GAME-SERVER-MANAGEMENT-R009 | Unit | Exercise the behaviour of: Remote access. | The case passes and the game state matches the row. | `tests/game/server-management/remote.test.ts::remote_access` (planned) |
| T-1010 | GAME-SERVER-MANAGEMENT-R010 | Unit | Exercise the behaviour of: Role-based access. | The case passes and the game state matches the row. | `tests/game/server-management/roles.test.ts::role_based_access` (planned) |
