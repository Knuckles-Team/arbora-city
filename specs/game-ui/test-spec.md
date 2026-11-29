# GAME-UI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-UI-R001 | Contract | Exercise the behaviour of: Main menu. | The case passes and the game state matches the row. | `main-menu.test.ts::menuRender` |
| T-1002 | GAME-UI-R001.1 | Contract | Exercise the behaviour of: Menu render time. | The case passes and the game state matches the row. | `main-menu.test.ts::menuTiming` |
| T-1003 | GAME-UI-R002 | Contract | Exercise the behaviour of: Wanted stars. | The case passes and the game state matches the row. | `stars.test.ts::starCount` |
| T-1004 | GAME-UI-R002.1 | Contract | Exercise the behaviour of: Star update timing. | The case passes and the game state matches the row. | `stars.test.ts::starTiming` |
| T-1005 | GAME-UI-R003 | Contract | Exercise the behaviour of: Minimap. | The case passes and the game state matches the row. | `map.test.ts::minimapRender` |
| T-1006 | GAME-UI-R004 | Contract | Exercise the behaviour of: Mission text. | The case passes and the game state matches the row. | `text.test.ts::missionText` |
| T-1007 | GAME-UI-R005 | Contract | Exercise the behaviour of: Settings panel. | The case passes and the game state matches the row. | `panel.test.ts::settingsPanel` |
| T-1008 | GAME-UI-R005.1 | Contract | Exercise the behaviour of: Settings applies volume. | The case passes and the game state matches the row. | `panel.test.ts::volumeChange` |
