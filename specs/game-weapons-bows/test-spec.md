# GAME-WEAPONS-BOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-BOWS-R001 | Unit | Exercise the behaviour of: Define a bow type. | The case passes and the game state matches the row. | `tests/game/weapons-bows/define.test.ts::define_a_bow_type` (planned) |
| T-1002 | GAME-WEAPONS-BOWS-R002 | Unit | Exercise the behaviour of: Draw a bow. | The case passes and the game state matches the row. | `tests/game/weapons-bows/index.test.ts::draw_a_bow` (planned) |
| T-1003 | GAME-WEAPONS-BOWS-R003 | Unit | Exercise the behaviour of: Release an arrow. | The case passes and the game state matches the row. | `tests/game/weapons-bows/fire.test.ts::release_an_arrow` (planned) |
| T-1004 | GAME-WEAPONS-BOWS-R004 | Unit | Exercise the behaviour of: Track arrow flight. | The case passes and the game state matches the row. | `tests/game/weapons-bows/index.test.ts::track_arrow_flight` (planned) |
| T-1005 | GAME-WEAPONS-BOWS-R005 | Unit | Exercise the behaviour of: Arrow hit detection. | The case passes and the game state matches the row. | `tests/game/weapons-bows/attachments.test.ts::arrow_hit_detection` (planned) |
| T-1006 | GAME-WEAPONS-BOWS-R006 | Unit | Exercise the behaviour of: Stick arrow in surface. | The case passes and the game state matches the row. | `tests/game/weapons-bows/attachments.test.ts::stick_arrow_in_surface` (planned) |
| T-1007 | GAME-WEAPONS-BOWS-R007 | Unit | Exercise the behaviour of: Arrow damage by draw. | The case passes and the game state matches the row. | `tests/game/weapons-bows/attachments.test.ts::arrow_damage_by_draw` (planned) |
