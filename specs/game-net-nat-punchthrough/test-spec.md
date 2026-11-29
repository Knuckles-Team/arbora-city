# GAME-NETWORKING-NAT-PUNCH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-NETWORKING-NAT-PUNCH-R001 | Unit | Exercise the behaviour of: Detect NAT type. | The case passes and the game state matches the row. | `tests/game/net-nat-punchthrough/index.test.ts::detect_nat_type` (planned) |
| T-1002 | GAME-NETWORKING-NAT-PUNCH-R002 | Unit | Exercise the behaviour of: Implement punchthrough. | The case passes and the game state matches the row. | `tests/game/net-nat-punchthrough/punch.test.ts::implement_punchthrough` (planned) |
| T-1003 | GAME-NETWORKING-NAT-PUNCH-R003 | Unit | Exercise the behaviour of: Open NAT hole. | The case passes and the game state matches the row. | `tests/game/net-nat-punchthrough/hole.test.ts::open_nat_hole` (planned) |
