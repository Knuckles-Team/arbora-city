# GAME-SOUND-MUSIC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-MUSIC-R001 | Unit | Exercise the behaviour of: Play a music track. | The case passes and the game state matches the row. | `tests/game/sound-music/play.test.ts::play_a_music_track` (planned) |
| T-1002 | GAME-SOUND-MUSIC-R002 | Unit | Exercise the behaviour of: Stop a music track. | The case passes and the game state matches the row. | `tests/game/sound-music/stop.test.ts::stop_a_music_track` (planned) |
| T-1003 | GAME-SOUND-MUSIC-R003 | Unit | Exercise the behaviour of: Transition music. | The case passes and the game state matches the row. | `tests/game/sound-music/transition.test.ts::transition_music` (planned) |
| T-1004 | GAME-SOUND-MUSIC-R004 | Unit | Exercise the behaviour of: Set music volume. | The case passes and the game state matches the row. | `tests/game/sound-music/volume.test.ts::set_music_volume` (planned) |
| T-1005 | GAME-SOUND-MUSIC-R005 | Unit | Exercise the behaviour of: Switch to combat music. | The case passes and the game state matches the row. | `tests/game/sound-music/combat.test.ts::switch_to_combat_music` (planned) |
| T-1006 | GAME-SOUND-MUSIC-R006 | Unit | Exercise the behaviour of: Switch to ambient music. | The case passes and the game state matches the row. | `tests/game/sound-music/ambient.test.ts::switch_to_ambient_music` (planned) |
| T-1007 | GAME-SOUND-MUSIC-R007 | Unit | Exercise the behaviour of: Loop music track. | The case passes and the game state matches the row. | `tests/game/sound-music/loop.test.ts::loop_music_track` (planned) |
