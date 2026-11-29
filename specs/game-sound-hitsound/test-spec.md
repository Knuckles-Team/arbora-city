# GAME-SOUND-HITSOUND — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-HITSOUND-R001 | Unit | Exercise the behaviour of: Play hit marker sound. | The case passes and the game state matches the row. | `tests/game/sound-hitsound/play.test.ts::play_hit_marker_sound` (planned) |
| T-1002 | GAME-SOUND-HITSOUND-R002 | Unit | Exercise the behaviour of: Flash hit marker. | The case passes and the game state matches the row. | `tests/game/sound-hitsound/flash.test.ts::flash_hit_marker` (planned) |
| T-1003 | GAME-SOUND-HITSOUND-R003 | Unit | Exercise the behaviour of: Vibrate on hit. | The case passes and the game state matches the row. | `tests/game/sound-hitsound/vibrate.test.ts::vibrate_on_hit` (planned) |
| T-1004 | GAME-SOUND-HITSOUND-R004 | Unit | Exercise the behaviour of: Headshot hit sound. | The case passes and the game state matches the row. | `tests/game/sound-hitsound/headshot.test.ts::headshot_hit_sound` (planned) |
| T-1005 | GAME-SOUND-HITSOUND-R005 | Unit | Exercise the behaviour of: Kill confirmation sound. | The case passes and the game state matches the row. | `tests/game/sound-hitsound/kill.test.ts::kill_confirmation_sound` (planned) |
