# GAME-NETWORKING-NAT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-NAT-R001 | Unit | Exercise the behaviour of: Discover public IP address. | The case passes and the game state matches the row. | `tests/game/networking-nat/index.test.ts::discover_public_ip_address` (planned) |
| T-1002 | GAME-NETWORKING-NAT-R002 | Unit | Exercise the behaviour of: Gather local network interfaces. | The case passes and the game state matches the row. | `tests/game/networking-nat/gather.test.ts::gather_local_network_interfaces` (planned) |
| T-1003 | GAME-NETWORKING-NAT-R003 | Unit | Exercise the behaviour of: Create an ICE offer. | The case passes and the game state matches the row. | `tests/game/networking-nat/offer.test.ts::create_an_ice_offer` (planned) |
| T-1004 | GAME-NETWORKING-NAT-R004 | Unit | Exercise the behaviour of: Accept an ICE answer. | The case passes and the game state matches the row. | `tests/game/networking-nat/answer.test.ts::accept_an_ice_answer` (planned) |
| T-1005 | GAME-NETWORKING-NAT-R005 | Unit | Exercise the behaviour of: Establish a P2P connection. | The case passes and the game state matches the row. | `tests/game/networking-nat/p2p.test.ts::establish_a_p2p_connection` (planned) |
| T-1006 | GAME-NETWORKING-NAT-R006 | Unit | Exercise the behaviour of: Fallback to TURN. | The case passes and the game state matches the row. | `tests/game/networking-nat/turn.test.ts::fallback_to_turn` (planned) |
| T-1007 | GAME-NETWORKING-NAT-R007 | Unit | Exercise the behaviour of: Monitor connection quality. | The case passes and the game state matches the row. | `tests/game/networking-nat/quality.test.ts::monitor_connection_quality` (planned) |
| T-1008 | GAME-NETWORKING-NAT-R008 | Unit | Exercise the behaviour of: Handle connection drop. | The case passes and the game state matches the row. | `tests/game/networking-nat/drop.test.ts::handle_connection_drop` (planned) |
