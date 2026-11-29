# GAME-SERVER-HOSTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-HOSTING-R001 | Unit | Exercise the behaviour of: Create a dedicated server instance. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::create_a_dedicated_server_instance` (planned) |
| T-1002 | GAME-SERVER-HOSTING-R002 | Unit | Exercise the behaviour of: Apply server configuration. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::apply_server_configuration` (planned) |
| T-1003 | GAME-SERVER-HOSTING-R003 | Unit | Exercise the behaviour of: Auto-provision a new server. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::auto_provision_a_new_server` (planned) |
| T-1004 | GAME-SERVER-HOSTING-R004 | Unit | Exercise the behaviour of: Deploy a cloud-hosted server. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::deploy_a_cloud_hosted_server` (planned) |
| T-1005 | GAME-SERVER-HOSTING-R005 | Unit | Exercise the behaviour of: Monitor server health. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::monitor_server_health` (planned) |
| T-1006 | GAME-SERVER-HOSTING-R006 | Unit | Exercise the behaviour of: Restart a server gracefully. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::restart_a_server_gracefully` (planned) |
| T-1007 | GAME-SERVER-HOSTING-R007 | Unit | Exercise the behaviour of: Update a server to the latest version. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::update_a_server_to_the_latest_version` (planned) |
| T-1008 | GAME-SERVER-HOSTING-R008 | Unit | Exercise the behaviour of: Scale server resources. | The case passes and the game state matches the row. | `tests/game/server-hosting/hosting.test.ts::scale_server_resources` (planned) |
| T-1009 | GAME-SERVER-HOSTING-R009 | Unit | Exercise the behaviour of: Back up server state. | The case passes and the game state matches the row. | `tests/game/server-hosting/backup.test.ts::back_up_server_state` (planned) |
| T-1010 | GAME-SERVER-HOSTING-R010 | Unit | Exercise the behaviour of: Collect server logs. | The case passes and the game state matches the row. | `tests/game/server-hosting/logs.test.ts::collect_server_logs` (planned) |
| T-1011 | GAME-SERVER-HOSTING-R011 | Unit | Exercise the behaviour of: Configure server networking. | The case passes and the game state matches the row. | `tests/game/server-hosting/networking.test.ts::configure_server_networking` (planned) |
| T-1012 | GAME-SERVER-HOSTING-R012 | Unit | Exercise the behaviour of: Set server description. | The case passes and the game state matches the row. | `tests/game/server-hosting/metadata.test.ts::set_server_description` (planned) |
| T-1013 | GAME-SERVER-HOSTING-R013 | Unit | Exercise the behaviour of: Enable server password. | The case passes and the game state matches the row. | `tests/game/server-hosting/security.test.ts::enable_server_password` (planned) |
| T-1014 | GAME-SERVER-HOSTING-R014 | Unit | Exercise the behaviour of: Shut down a server. | The case passes and the game state matches the row. | `tests/game/server-hosting/shutdown.test.ts::shut_down_a_server` (planned) |
| T-1015 | GAME-SERVER-HOSTING-R015 | Unit | Exercise the behaviour of: Server status page. | The case passes and the game state matches the row. | `tests/game/server-hosting/status.test.ts::server_status_page` (planned) |
