# GAME-SERVER-ADMIN-CMDS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-ADMIN-CMDS-R001 | Unit | Exercise the behaviour of: Define admin commands. | The case passes and the game state matches the row. | `tests/game/server-admin-commands/define.test.ts::define_admin_commands` (planned) |
| T-1002 | GAME-SERVER-ADMIN-CMDS-R002 | Unit | Exercise the behaviour of: Check admin permissions. | The case passes and the game state matches the row. | `tests/game/server-admin-commands/check.test.ts::check_admin_permissions` (planned) |
| T-1003 | GAME-SERVER-ADMIN-CMDS-R003 | Unit | Exercise the behaviour of: Execute admin command. | The case passes and the game state matches the row. | `tests/game/server-admin-commands/execute.test.ts::execute_admin_command` (planned) |
| T-1004 | GAME-SERVER-ADMIN-CMDS-R004 | Unit | Exercise the behaviour of: Log admin command. | The case passes and the game state matches the row. | `tests/game/server-admin-commands/index.test.ts::log_admin_command` (planned) |
