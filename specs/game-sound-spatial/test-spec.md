# GAME-SOUND-SPATIAL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SOUND-SPATIAL-R001 | Unit | Exercise the behaviour of: Play spatial sound. | The case passes and the game state matches the row. | `tests/game/sound-spatial/play.test.ts::play_spatial_sound` (planned) |
| T-1002 | GAME-SOUND-SPATIAL-R002 | Unit | Exercise the behaviour of: Attenuate by distance. | The case passes and the game state matches the row. | `tests/game/sound-spatial/attenuate.test.ts::attenuate_by_distance` (planned) |
| T-1003 | GAME-SOUND-SPATIAL-R003 | Unit | Exercise the behaviour of: Orient sound to listener. | The case passes and the game state matches the row. | `tests/game/sound-spatial/orient.test.ts::orient_sound_to_listener` (planned) |
| T-1004 | GAME-SOUND-SPATIAL-R004 | Unit | Exercise the behaviour of: Occlude sound. | The case passes and the game state matches the row. | `tests/game/sound-spatial/occlude.test.ts::occlude_sound` (planned) |
| T-1005 | GAME-SOUND-SPATIAL-R005 | Unit | Exercise the behaviour of: Update listener position. | The case passes and the game state matches the row. | `tests/game/sound-spatial/listener.test.ts::update_listener_position` (planned) |
| T-1006 | GAME-SOUND-SPATIAL-R006 | Unit | Exercise the behaviour of: Stop spatial sound. | The case passes and the game state matches the row. | `tests/game/sound-spatial/stop.test.ts::stop_spatial_sound` (planned) |
