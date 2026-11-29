# GAME-UI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-501 | GAME-UI-R001 | Contract | Create the main menu component. | The menu has a start button and a settings button. | `main-menu.test.ts::menuRender` |
| T-502 | GAME-UI-R002 | Contract | Set the wanted level to three. | The HUD displays three filled stars and two empty stars. | `stars.test.ts::starCount` |
| T-503 | GAME-UI-R003 | Contract | Create the minimap component with a player at position twenty-five, twenty-five. | The minimap canvas shows tile data within a ten-tile radius. | `map.test.ts::minimapRender` |
| T-504 | GAME-UI-R004 | Contract | Set the active mission objective text to "Reach the checkpoint". | The mission text overlay displays the text. | `text.test.ts::missionText` |
| T-505 | GAME-UI-R005 | Contract | Open the settings panel. | The panel has a volume slider and a mute toggle. | `panel.test.ts::settingsPanel` |
| T-506 | GAME-UI-R001.1 | Contract | Measure the time from engine load to menu visibility. | The menu renders within one hundred milliseconds. | `main-menu.test.ts::menuTiming` |
| T-507 | GAME-UI-R002.1 | Contract | Change the wanted level from zero to three and measure the star update time. | The stars update within one frame. | `stars.test.ts::starTiming` |
| T-508 | GAME-UI-R005.1 | Contract | Move the volume slider to a new value and measure the audio response. | The audio volume changes. | `panel.test.ts::volumeChange` |

## Negative and boundary cases

- T-502: Wanted level is zero. No filled stars must appear.
- T-502: Wanted level is five. All five stars must be filled.
- T-503: The player is at the edge of the tile map. The minimap must not show out-of-bounds tiles.
- T-505: The volume slider is at minimum. No audio must play.

## Quality and release proof

Run `npx vitest run tests/ui.test.ts` on the `tests/` directory.
