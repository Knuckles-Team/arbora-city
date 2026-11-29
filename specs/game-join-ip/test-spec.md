# GAME-JOIN-IP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-JOIN-IP-R001 | Unit | Exercise the behaviour of: Enter an IP address. | The case passes and the game state matches the row. | `tests/game/join-ip/connect.test.ts::enter_an_ip_address` (planned) |
| T-1002 | GAME-JOIN-IP-R002 | Unit | Exercise the behaviour of: Connect by IP. | The case passes and the game state matches the row. | `tests/game/join-ip/validate.test.ts::connect_by_ip` (planned) |
| T-1003 | GAME-JOIN-IP-R003 | Unit | Exercise the behaviour of: Validate IP format. | The case passes and the game state matches the row. | `tests/game/join-ip/blocklist.test.ts::validate_ip_format` (planned) |
| T-1004 | GAME-JOIN-IP-R004 | Unit | Exercise the behaviour of: Perform NAT punch-through. | The case passes and the game state matches the row. | `tests/game/join-ip/punchthrough.test.ts::perform_nat_punch_through` (planned) |
| T-1005 | GAME-JOIN-IP-R005 | Unit | Exercise the behaviour of: Save recent IPs. | The case passes and the game state matches the row. | `tests/game/join-ip/recent.test.ts::save_recent_ips` (planned) |
| T-1006 | GAME-JOIN-IP-R006 | Unit | Exercise the behaviour of: Import server list. | The case passes and the game state matches the row. | `tests/game/join-ip/import.test.ts::import_server_list` (planned) |
| T-1007 | GAME-JOIN-IP-R007 | Unit | Exercise the behaviour of: Connect to a saved IP. | The case passes and the game state matches the row. | `tests/game/join-ip/saved.test.ts::connect_to_a_saved_ip` (planned) |
| T-1008 | GAME-JOIN-IP-R008 | Unit | Exercise the behaviour of: Remove a saved IP. | The case passes and the game state matches the row. | `tests/game/join-ip/remove.test.ts::remove_a_saved_ip` (planned) |
| T-1009 | GAME-JOIN-IP-R009 | Unit | Exercise the behaviour of: IP connection timeout. | The case passes and the game state matches the row. | `tests/game/join-ip/timeout.test.ts::ip_connection_timeout` (planned) |
| T-1010 | GAME-JOIN-IP-R010 | Unit | Exercise the behaviour of: IP error handling. | The case passes and the game state matches the row. | `tests/game/join-ip/error.test.ts::ip_error_handling` (planned) |
