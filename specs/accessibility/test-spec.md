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
| T-007 | `CITY-ACCESS-R001.6` | Unit | A `localStorage` stub; each setting toggled and reloaded; `MountOptions.reducedMotion: true` with a stored false. | `tests/engine/access/settings.test.ts::settings_persist_and_mount_option_wins`: each setting survives a reload; `MountOptions.reducedMotion: true` wins over a stored false; high contrast measures at least 7 to 1; a `darknessLift` of 4.3 is stored as 4; the simulation digest is equal at 0 and at 4. |  |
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

## Failure modes

Each cell names the covering row of this spec, or `n/a` with the real reason. Every non-rollup row holds one line.

| `Row` | `Invalid input` | `Missing dependency` | `Concurrency or race` | `Partial failure` | `Retry and idempotency` | `Timeout or limit` | `Authz boundary` | `Upgrade, migration, rollback` |
|---|---|---|---|---|---|---|---|---|
| `CITY-ACCESS-R001.1` | `CITY-ACCESS-R001.1` (its bound test asserts full motion when no source matches). | n/a: the resolver reads the media query and the two inputs. | n/a: the policy resolves once at mount and the frame loop reads it. | n/a: the resolver returns one policy and holds no partial state. | n/a: resolving twice yields the same policy for the same inputs. | n/a: the resolver reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the policy holds no stored state. |
| `CITY-ACCESS-R001.2` | `CITY-ACCESS-R001.2` (its bound test refuses a state with no glyph). | n/a: the channel reads its own glyph and label table. | n/a: encoding is pure and holds no shared state. | n/a: one state encodes to one colour, glyph and label. | n/a: encoding is pure and a repeat yields the same triple. | n/a: the colour check runs over eight swatches and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the palette is static style data and holds no stored state. |
| `CITY-ACCESS-R001.3` | `CITY-ACCESS-R001.3` (its bound test refuses a cue key with no caption text). | n/a: the track reads the caption table and the listener position. | n/a: one post per cue and the bar reads the list. | `CITY-ACCESS-R001.3` (a fourth caption pushes out the oldest of three). | n/a: a cue plays once and the bar shows what was posted. | `CITY-ACCESS-R001.3` (each caption shows for four seconds). | n/a: the module holds no data access and grants nothing. | n/a: the caption table is static text and holds no stored state. |
| `CITY-ACCESS-R001.4` | n/a: the proof reads panel markup and accepts no input shape. | n/a: each panel reads its own module and the selection. | n/a: the DOM updates are synchronous writes per event. | n/a: each panel writes its own attributes and holds no shared state. | n/a: describing the same panel twice writes the same attributes. | n/a: the alert meter announces at level three and sets no limit. | n/a: the panels show what the runtime holds and grant nothing. | n/a: the attributes are markup and hold no stored state. |
| `CITY-ACCESS-R001.5` | n/a: the handler reads key events and accepts no other input. | n/a: the handler reads the binding table and the region list. | n/a: key handling is synchronous and holds no shared state. | n/a: focus moves to one region per event. | n/a: the handler is a pure function of the key and the focus. | n/a: the handler sets no limit and reads no clock. | n/a: the handler moves focus and grants nothing. | n/a: the handler holds no stored state. |
| `CITY-ACCESS-R001.6` | n/a: the panel offers four fixed steps and accepts no other input. | n/a: the settings module reads and writes one storage key. | n/a: one write per change and the mount reads once. | n/a: each setting is read and written independently. | n/a: saving the same settings twice writes the same value. | n/a: the module sets no limit and reads no clock. | n/a: the module reads the host storage and grants nothing. | n/a: the stored key is rewritten by the panel and holds no migration. |
| `CITY-ACCESS-R001.7` | n/a: the wiring reads one settings object and accepts no input shape. | n/a: the wiring reads the loaded settings once. | n/a: the runtime applies settings between frames. | n/a: every consumer receives the same settings object. | n/a: applying the same settings twice changes nothing. | n/a: the wiring applies on the next frame and sets no limit. | n/a: the wiring holds no data access and grants nothing. | n/a: the wiring holds no stored state. |
| `CITY-ACCESS-R001.8` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the embed with the control stub transport. | n/a: the suite runs one page in one browser session. | n/a: a violation fails the suite and the run stops. | n/a: the suite reruns the same page and scan. | n/a: the browser suite owns the run and the row sets no limit. | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
