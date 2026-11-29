# GAME-PLAYER-STAMINA — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-STAMINA-R001 | Unit | Exercise the behaviour of: Deplete stamina. | The case passes and the game state matches the row. | `tests/game/player-stamina/stamina.test.ts::deplete_stamina` (planned) |
| T-1002 | GAME-PLAYER-STAMINA-R002 | Unit | Exercise the behaviour of: Regenerate stamina. | The case passes and the game state matches the row. | `tests/game/player-stamina/stamina.test.ts::regenerate_stamina` (planned) |
| T-1003 | GAME-PLAYER-STAMINA-R003 | Unit | Exercise the behaviour of: Check stamina available. | The case passes and the game state matches the row. | `tests/game/player-stamina/stamina.test.ts::check_stamina_available` (planned) |
| T-1004 | GAME-PLAYER-STAMINA-R004 | Unit | Exercise the behaviour of: Display stamina bar. | The case passes and the game state matches the row. | `tests/game/player-stamina/stamina.test.ts::display_stamina_bar` (planned) |
