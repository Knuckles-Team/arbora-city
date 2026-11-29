# GAME-SERVER-RULES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-RULES-R001 | Unit | Exercise the behaviour of: Define game rules. | The case passes and the game state matches the row. | `tests/game/server-rules/define.test.ts::define_game_rules` (planned) |
| T-1002 | GAME-SERVER-RULES-R002 | Unit | Exercise the behaviour of: Enforce a game rule. | The case passes and the game state matches the row. | `tests/game/server-rules/enforce.test.ts::enforce_a_game_rule` (planned) |
| T-1003 | GAME-SERVER-RULES-R003 | Unit | Exercise the behaviour of: Customize rules. | The case passes and the game state matches the row. | `tests/game/server-rules/customize.test.ts::customize_rules` (planned) |
| T-1004 | GAME-SERVER-RULES-R004 | Unit | Exercise the behaviour of: Display rules. | The case passes and the game state matches the row. | `tests/game/server-rules/display.test.ts::display_rules` (planned) |
