# GAME-PLAYER-DODGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-DODGE-R001 | Unit | Exercise the behaviour of: Detect dodge input. | The case passes and the game state matches the row. | `tests/game/player-dodge/dodge.test.ts::detect_dodge_input` (planned) |
| T-1002 | GAME-PLAYER-DODGE-R002 | Unit | Exercise the behaviour of: Play dodge animation. | The case passes and the game state matches the row. | `tests/game/player-dodge/dodge.test.ts::play_dodge_animation` (planned) |
| T-1003 | GAME-PLAYER-DODGE-R003 | Unit | Exercise the behaviour of: Grant dodge invincibility. | The case passes and the game state matches the row. | `tests/game/player-dodge/dodge.test.ts::grant_dodge_invincibility` (planned) |
| T-1004 | GAME-PLAYER-DODGE-R004 | Unit | Exercise the behaviour of: Apply dodge cooldown. | The case passes and the game state matches the row. | `tests/game/player-dodge/dodge.test.ts::apply_dodge_cooldown` (planned) |
