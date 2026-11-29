# GAME-HUD-MINIMAP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-MINIMAP-R001 | Unit | Exercise the behaviour of: Render minimap. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-MINIMAP-R002 | Unit | Exercise the behaviour of: Draw player icon. | The case passes and the game state matches the row. | `tests/game/hud-minimap/player.test.ts::draw_player_icon` (planned) |
| T-1003 | GAME-HUD-MINIMAP-R003 | Unit | Exercise the behaviour of: Draw NPC icons. | The case passes and the game state matches the row. | `tests/game/hud-minimap/npcs.test.ts::draw_npc_icons` (planned) |
| T-1004 | GAME-HUD-MINIMAP-R004 | Unit | Exercise the behaviour of: Zoom minimap. | The case passes and the game state matches the row. | `tests/game/hud-minimap/zoom.test.ts::zoom_minimap` (planned) |
| T-1005 | GAME-HUD-MINIMAP-R005 | Unit | Exercise the behaviour of: Rotate minimap. | The case passes and the game state matches the row. | `tests/game/hud-minimap/rotate.test.ts::rotate_minimap` (planned) |
| T-1006 | GAME-HUD-MINIMAP-R006 | Unit | Exercise the behaviour of: Draw minimap icons. | The case passes and the game state matches the row. | `tests/game/hud-minimap/icons.test.ts::draw_minimap_icons` (planned) |
