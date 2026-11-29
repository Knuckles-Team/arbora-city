# GAME-SETTINGS-VIDEO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SETTINGS-VIDEO-R001 | Unit | Exercise the behaviour of: Set graphics quality. | The case passes and the game state matches the row. | `tests/game/settings-video/index.test.ts::set_graphics_quality` (planned) |
| T-1002 | GAME-SETTINGS-VIDEO-R002 | Unit | Exercise the behaviour of: Set resolution. | The case passes and the game state matches the row. | `tests/game/settings-video/resolution.test.ts::set_resolution` (planned) |
| T-1003 | GAME-SETTINGS-VIDEO-R003 | Unit | Exercise the behaviour of: Toggle fullscreen. | The case passes and the game state matches the row. | `tests/game/settings-video/fullscreen.test.ts::toggle_fullscreen` (planned) |
| T-1004 | GAME-SETTINGS-VIDEO-R004 | Unit | Exercise the behaviour of: Set render distance. | The case passes and the game state matches the row. | `tests/game/settings-video/distance.test.ts::set_render_distance` (planned) |
| T-1005 | GAME-SETTINGS-VIDEO-R005 | Unit | Exercise the behaviour of: Toggle shadows. | The case passes and the game state matches the row. | `tests/game/settings-video/shadows.test.ts::toggle_shadows` (planned) |
| T-1006 | GAME-SETTINGS-VIDEO-R006 | Unit | Exercise the behaviour of: Toggle anti-aliasing. | The case passes and the game state matches the row. | `tests/game/settings-video/aa.test.ts::toggle_anti_aliasing` (planned) |
| T-1007 | GAME-SETTINGS-VIDEO-R007 | Unit | Exercise the behaviour of: Save video settings. | The case passes and the game state matches the row. | `tests/game/settings-video/save.test.ts::save_video_settings` (planned) |
| T-1008 | GAME-SETTINGS-VIDEO-R008 | Unit | Exercise the behaviour of: Load video settings. | The case passes and the game state matches the row. | `tests/game/settings-video/load.test.ts::load_video_settings` (planned) |
