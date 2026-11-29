# GAME-DEPLOY-PANEL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-PANEL-R001 | Unit | Exercise the behaviour of: Display server dashboard. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/dashboard.test.ts::display_server_dashboard` (planned) |
| T-1002 | GAME-DEPLOY-PANEL-R002 | Unit | Exercise the behaviour of: Start a server from panel. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/controls.test.ts::start_a_server_from_panel` (planned) |
| T-1003 | GAME-DEPLOY-PANEL-R003 | Unit | Exercise the behaviour of: Stop a server from panel. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/index.test.ts::stop_a_server_from_panel` (planned) |
| T-1004 | GAME-DEPLOY-PANEL-R004 | Unit | Exercise the behaviour of: Restart a server from panel. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/index.test.ts::restart_a_server_from_panel` (planned) |
| T-1005 | GAME-DEPLOY-PANEL-R005 | Unit | Exercise the behaviour of: Monitor server in real time. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/index.test.ts::monitor_server_in_real_time` (planned) |
| T-1006 | GAME-DEPLOY-PANEL-R006 | Unit | Exercise the behaviour of: Configure server from panel. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/config.test.ts::configure_server_from_panel` (planned) |
| T-1007 | GAME-DEPLOY-PANEL-R007 | Unit | Exercise the behaviour of: View server logs. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/index.test.ts::view_server_logs` (planned) |
| T-1008 | GAME-DEPLOY-PANEL-R008 | Unit | Exercise the behaviour of: Panel user authentication. | The case passes and the game state matches the row. | `tests/game/deploy-gamepanel/auth.test.ts::panel_user_authentication` (planned) |
