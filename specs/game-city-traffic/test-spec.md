# GAME-CITY-TRAFFIC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-TRAFFIC-R001 | Unit | Exercise the behaviour of: Generate traffic. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Traffic generation should generate traffic` |
| T-1002 | GAME-CITY-TRAFFIC-R002 | Unit | Exercise the behaviour of: Simulate vehicle flow. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Vehicle flow should move vehicles along roads` |
| T-1003 | GAME-CITY-TRAFFIC-R003 | Unit | Exercise the behaviour of: Handle intersections. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Intersections should create an intersection` |
| T-1004 | GAME-CITY-TRAFFIC-R004 | Unit | Exercise the behaviour of: Simulate traffic lights. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Traffic generation should generate traffic` |
| T-1005 | GAME-CITY-TRAFFIC-R005 | Unit | Exercise the behaviour of: Detect congestion. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Congestion detection should detect congestion with many vehicles` |
| T-1006 | GAME-CITY-TRAFFIC-R006 | Unit | Exercise the behaviour of: Reroute traffic. | The case passes and the game state matches the row. | `tests/game/city/traffic.test.ts::Rerouting should reroute traffic from congested area` |
