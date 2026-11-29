# GAME-GAMEMODE-VOTE-KICK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GAMEMODE-VOTE-KICK-R001 | Unit | Exercise the behaviour of: Initiate vote kick. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-kick/index.test.ts::initiate_vote_kick` (planned) |
| T-1002 | GAME-GAMEMODE-VOTE-KICK-R002 | Unit | Exercise the behaviour of: Display vote kick. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-kick/display.test.ts::display_vote_kick` (planned) |
| T-1003 | GAME-GAMEMODE-VOTE-KICK-R003 | Unit | Exercise the behaviour of: Resolve vote kick. | The case passes and the game state matches the row. | `tests/game/gamemode-vote-kick/index.test.ts::resolve_vote_kick` (planned) |
