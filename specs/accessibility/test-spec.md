# CITY-ACCESS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-ACCESS-R001` | Unit | The fixture named by the test. | `e2e/accessibility.browser.ts::the_city_is_operable_without_motion_colour_or_sound`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-ACCESS-R001.1` | Unit | `matchMedia` stubbed to reduced motion; one mode change; a cinematic request; rain at tier `high`; 600 ticks with the setting on and off. | `tests/engine/access/motion.test.ts::reduced_motion_calms_presentation_only`: with the query on, a mode change fades in 0.2 s, cinematic refuses to start, rain drops to 25%, and the 600-tick digest equals the digest with it off. |  |
| T-003 | `CITY-ACCESS-R001.2` | Unit | Every channel and state of `src/engine/core/encoding.ts`; the 8 `statusPalette` swatches under the three simulations. | `tests/engine/access/encoding.test.ts::every_state_has_a_glyph_and_label_and_colours_stay_apart`: every state of every channel has a distinct glyph and a label; every swatch pair keeps a difference of at least 20 under each of the three simulations. |  |
| T-004 | `CITY-ACCESS-R001.3` | Unit | Every key of `cues.json`; a siren 20 m to the listener's left; four captions in 2 s; audio muted. | `tests/engine/access/captions.test.ts::every_cue_key_has_text_and_direction`: every key in `cues.json` has a caption text; a siren to the left captions `left`; a fourth caption pushes out the oldest; captions show while muted. |  |
| T-005 | `CITY-ACCESS-R001.4` | Unit | A jsdom mount with each listed panel open; an alert level change to 3; one selected building. | `tests/engine/access/aria.test.ts::every_panel_has_a_role_and_a_name`: each listed panel has a role and an accessible name; a level-3 change writes to the assertive region; the inspector text names kind, form, state and provenance. |  |
| T-006 | `CITY-ACCESS-R001.5` | Unit | A jsdom mount in `Overview` with 5 buildings; `Tab`, `F6`, arrow and `Enter` key sequences; a 4 Hz panel refresh. | `tests/engine/access/keyboard.test.ts::tab_order_f6_regions_and_keyboard_selection`: every control is reachable by `Tab`; `F6` cycles 3 regions; arrows select the next building and `Enter` opens it; a 4 Hz refresh keeps focus. |  |
| T-007 | `CITY-ACCESS-R001.6` | Unit | A `localStorage` stub; each setting toggled and reloaded; `MountOptions.reducedMotion: true` with a stored false. | `tests/engine/access/settings.test.ts::settings_persist_and_mount_option_wins`: each setting survives a reload; `MountOptions.reducedMotion: true` wins over a stored false; high contrast measures at least 7 to 1. |  |
| T-008 | `CITY-ACCESS-R001.7` | Unit | Spies on the camera rig and the weather renderer; one settings change mid-run. | `tests/engine/access/wiring.test.ts::a_settings_change_reaches_every_consumer_next_frame`: toggling reduced motion changes the camera rig and the weather on the next frame. |  |
| T-009 | `CITY-ACCESS-R001.8` | Browser | The embed page with reduced motion emulated, audio muted, captions on and the control stub transport. | `e2e/accessibility.browser.ts::the_city_is_operable_without_motion_colour_or_sound`: the scan reports zero violations; the keyboard-only run completes; a caption shows for the confirm cue. |  |

## Negative and boundary cases

- Reduced motion leaves the 600-tick digest unchanged.
- A status shown by colour with no glyph fails `encoding.test.ts`.
- A swatch pair under a difference of 20 in any simulation fails the colour check.
- A cue key with no caption text fails `captions.test.ts`.
- A panel refresh that moves focus fails `keyboard.test.ts`.

## Quality and release proof

`pnpm test -- tests/engine/access` and `pnpm run test:e2e -- accessibility` pass; the automated scan reports zero violations at levels A and AA.
