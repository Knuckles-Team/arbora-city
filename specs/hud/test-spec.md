# CITY-HUD — Test specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-HUD-R001` | Unit | The fixture named by the test. | `tests/engine/hud/inspector.test.ts::character_inspector`: selects an AI character and verifies kind, state, task, budget, mood and 6 events; `tests/engine/hud/inspector.test.ts::building_inspector`: selects a connector building and verifies role, status, tools and rooms; `tests/engine/hud/inspector.test.ts::removed_entity`: selects a deleted entity and sees "Entity removed". |  |
| T-002 | `CITY-HUD-R002` | Unit | The fixture named by the test. | `tests/engine/hud/feed.test.ts::bounded_ring`: 60 events render only the newest 50 with an indicator; `tests/engine/hud/feed.test.ts::provenance_badge`: feed shows simulated badge until a live event lands; `tests/engine/hud/feed.test.ts::prose_not_invariant`: every event text uses the operator-facing formatting function. |  |
| T-003 | `CITY-HUD-R003` | Unit | The fixture named by the test. | `tests/engine/hud/statbar.test.ts::shows_all_metrics`: mode, connectors, speed, time and tier all appear; `tests/engine/hud/statbar.test.ts::prose_values`: no raw enums reach the text. |  |
| T-004 | `CITY-HUD-R004` | Unit | The fixture named by the test. | `tests/engine/hud/tour.test.ts::first_visit_runs`: tour opens on first visit and skips when closed; `tests/engine/hud/tour.test.ts::re_open`: pressing the tour button re-runs from step 1; `tests/engine/hud/tour.test.ts::session_storage`: the tour does not re-run in the same session after being shown. |  |
| T-005 | `CITY-HUD-R005` | Unit | The fixture named by the test. | `tests/engine/hud/legend.test.ts::derived_from_table`: legend rows match the encoding table exactly; `tests/engine/hud/legend.test.ts::always_available`: the legend opens without pausing the simulation. |  |
| T-006 | `CITY-HUD-R006` | Unit | The fixture named by the test. | `tests/engine/hud/modeBadge.test.ts::simulated_label`: reads "Simulated"; `tests/engine/hud/modeBadge.test.ts::live_label`: reads "Live"; `tests/engine/hud/modeBadge.test.ts::no_ambiguous_terms`: never shows "Demo" or "Normal". |  |
| T-007 | `CITY-HUD-R007` | Unit | The fixture named by the test. | `tests/engine/hud/captions.test.ts::every_key_has_text`: every key from cues.json renders; `tests/engine/hud/captions.test.ts::directional_info`: a spatial cue adds "left" or "right"; `tests/engine/hud/captions.test.ts::muted_shows_captions`: captions show even when audio is muted. |  |
| T-008 | `CITY-HUD-R008` | Unit | Yaw 47 degrees, then 47.3, then a wider field of view. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/compass.test.ts::heading_marks_window_and_redraw`: heading 47 reads `047` with `NE` near the centre; a 0.3 degree turn does not redraw; the window widens with the field of view. |  |
| T-009 | `CITY-HUD-R009` | Unit | An objective at bearing 137, 1500 m away, then completed. | `tests/engine/hud/compass.test.ts::objective_marker_clamp_and_distance`: an objective 90 degrees right clamps to the right edge with an arrow; 1500 m reads `1.5 km`; completing clears the marker. |  |
| T-010 | `CITY-HUD-R010` | Unit | Speeds 0 and 10 m/s, aim on, a menu open, a hit event. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/reticle.test.ts::style_gap_hide_and_hit_flash`: the gap is 6 px at rest and 16 px at 10 m/s; aiming narrows it 40%; the reticle hides in menus; a hit flash lasts 120 ms. |  |
| T-011 | `CITY-HUD-R011` | Unit | An avatar between a door and a car seat, with a gamepad connected. | `tests/engine/hud/prompt.test.ts::nearest_target_glyph_and_hide`: a door in reach shows `E  Enter  City Hall`; two targets show the nearest; a gamepad switches the glyph; leaving reach hides it. |  |
| T-012 | `CITY-HUD-R012` | Unit | Health 100 to 70 to 40 to 20; stamina refilling. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/vitals.test.ts::colours_trail_pulse_and_stamina_fade`: health 40 renders amber; a 30 point hit leaves a trail that closes in 0.5 s; health 20 pulses; a full stamina bar fades after 1.5 s. |  |
| T-013 | `CITY-HUD-R013` | Unit | A 25 damage hit from behind-left; the same with reduced motion. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/damage.test.ts::flash_opacity_arrow_and_reduced_motion`: a 25 damage hit gives opacity 0.5 and an arrow at the source bearing; the arrow lasts 1.2 s; reduced motion has no scale pulse. |  |
| T-014 | `CITY-HUD-R014` | Unit | Six events 1 s apart, then 6 s of frames. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/killfeed.test.ts::cap_fade_remove_and_own_entry`: 6 entries keep 5; an entry fades after 5 s and is removed at 5.5 s; a headshot shows its mark. |  |
| T-015 | `CITY-HUD-R015` | Browser | The fixture named by the test. | `e2e/minimap.browser.ts::minimap_follows_the_world`: the rollup holds when every child row holds. |  |
| T-016 | `CITY-HUD-R015.1` | Unit | A fixture city and 4 zoom steps over 1 s. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `map.test.ts::minimapRender`; `tests/engine/hud/minimap.test.ts::tile_zoom_cadence_and_reuse`: the player arrow sits at the centre; 4 zoom radii apply; the draw runs at 10 Hz and the canvas object is reused. |  |
| T-017 | `CITY-HUD-R015.2` | Unit | A fixture with 200 entities of three kinds. | `tests/game/hud-minimap-entities/test-001.test.ts::Show player on minimap creates a player entity`; `tests/game/hud-minimap-entities/test-002.test.ts::Show NPCs on minimap creates NPC entities`; `tests/game/hud-minimap-entities/test-003.test.ts::Show vehicles on minimap creates vehicle entities`; `tests/game/hud-minimap-entities/test-004.test.ts::Filter minimap entities filters by type`; `tests/game/hud-minimap-entities/test-005.test.ts::Change minimap zoom changes zoom level`: the player, NPC and vehicle icons appear; the vehicle filter hides vehicles; zoom changes the filter radius; 200 entities draw 150. |  |
| T-018 | `CITY-HUD-R015.3` | Unit | Place a waypoint 400 m away and walk to it. | `tests/game/hud-minimap-objectives/test-001.test.ts::Place a waypoint places a waypoint`; `tests/game/hud-minimap-objectives/test-002.test.ts::Navigate to waypoint navigates to waypoint`; `tests/game/hud-minimap-objectives/test-003.test.ts::Show waypoint progress calculates progress`; `tests/game/hud-minimap-objectives/test-004.test.ts::Remove waypoint removes a waypoint`: a waypoint appears with its distance; progress reads 50% at half the start distance; arriving removes it; a sixth refuses. |  |
| T-019 | `CITY-HUD-R015.4` | Unit | A 90 degree turn in both modes. | `tests/game/hud-minimap-rotation/test-001.test.ts::Toggle north-up mode toggles north-up mode on`; `tests/game/hud-minimap-rotation/test-002.test.ts::Rotate map by heading rotates map by heading`; `tests/game/hud-minimap-rotation/test-003.test.ts::Animate map rotation creates a rotation animation`: the map turns 90 degrees over 0.2 s in heading mode; north-up keeps the map fixed; the mode persists. |  |
| T-020 | `CITY-HUD-R015.5` | Unit | A snapshot stream with one waypoint. | `tests/engine/hud/minimapWiring.test.ts::snapshot_to_minimap`: one snapshot updates the minimap, the compass marker and the waypoint list. |  |
| T-021 | `CITY-HUD-R015.6` | Browser | The demo at seed 42 with a scripted walk and drive. | `e2e/minimap.browser.ts::minimap_follows_the_world`: the player icon stays centred, the road under the avatar is drawn, and the waypoint distance falls as the avatar moves. |  |
| T-022 | `CITY-HUD-R016` | Unit | Four toasts of mixed type, a priority toast and 8 s of frames. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/notifications.test.ts::types_queue_priority_expiry_and_dismiss`: 4 toasts show 3 and queue 1; an error outranks info in the queue; info expires at 4 s; an error persists until dismissed. |  |
| T-023 | `CITY-HUD-R017` | Unit | Three objectives with different order values and progress. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/game/hud-objectives/test-002.test.ts::Show objective progress renders progress for partial objective`; `tests/game/hud-objectives/test-003.test.ts::Show objective icon returns correct icon for combat type`; `tests/game/hud-objectives/test-004.test.ts::Mark objective complete marks an objective as complete`; `tests/game/hud-objectives/test-005.test.ts::Reorder objectives reorders objectives by order property`; `text.test.ts::missionText`: an objective at 3 of 10 shows 30%; a combat objective shows its icon; completing marks it and it collapses after 3 s; the order field reorders. |  |
| T-024 | `CITY-HUD-R018` | Unit | Wanted levels 0, 3 and 5. | `stars.test.ts::starCount`; `stars.test.ts::starTiming`: level 3 lights 3 stars; a change updates within one frame; reduced motion keeps a steady fill. |  |
| T-025 | `CITY-HUD-R019` | Unit | Round trips of 45, 100 and 200 ms and a dropped link. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`: 45 ms is green, 100 amber, 200 red; no connection shows the crossed icon. |  |
| T-026 | `CITY-HUD-R020` | Unit | Six players on two teams. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`: rows sort by score then name; team totals sum their members; the overlay hides on release; the view behind stays visible. |  |
| T-027 | `CITY-HUD-R021` | Unit | Messages from three sources; a scroll up then a new message. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text`; `tests/engine/hud/chat.test.ts::source_format_sender_fade_and_scroll`: three sources render three colours; the sender name shows; the list sticks to the bottom and shows the chip when scrolled up. |  |
| T-028 | `CITY-HUD-R022` | Unit | Typed messages of 200 and 201 characters, a `/team` command and 201 stored messages. | `tests/engine/hud/chat.test.ts::input_limit_channels_history_and_filter`: a 201 character message refuses; `/team hi` selects team; the 201st stored message drops the oldest; a filtered word shows as asterisks. |  |
| T-029 | `CITY-HUD-R023` | Unit | Open settings, change a value, cancel, change again, save and restore defaults. | `tests/engine/hud/settings.test.ts::navigate_preview_save_cancel_and_defaults`: a change previews at once; Cancel restores the opening values; Save persists; restore defaults resets the tab only; tab navigation works by keyboard. |  |
| T-030 | `CITY-HUD-R024` | Unit | Each preset, a manual toggle and a reload. | `tests/engine/hud/videoSettings.test.ts::presets_scale_fullscreen_and_persistence`: `low` sets shadows off and scale 0.7; a manual shadow toggle makes the preset custom; fullscreen requests the API; a reload restores the values. |  |
| T-031 | `CITY-HUD-R025` | Unit | Move each slider, press Test, apply Quiet and toggle mute. | `panel.test.ts::settingsPanel`; `panel.test.ts::volumeChange`: a slider at 0.3 sets the bus to 0.3; Test plays one cue on that bus; the Quiet preset sets all buses; mute shows the indicator. |  |
| T-032 | `CITY-HUD-R026` | Unit | Sensitivity 2.0, a dead zone of 0.5, a reset and a reload. | `tests/engine/hud/inputSettings.test.ts::sensitivity_deadzone_range_reset_and_persistence`: sensitivity 2.0 doubles the turn per pixel; a dead zone of 0.5 refuses `SETTING_RANGE`; Reset restores the defaults; a reload restores the values. |  |
| T-033 | `CITY-HUD-R027` | Unit | Load the demo and press each button in turn. | `main-menu.test.ts::menuRender`; `main-menu.test.ts::menuTiming`: the card shows within 100 ms over a live orbiting view; Start slides it out; Settings opens the overlay; no screen replaces the canvas. |  |
| T-034 | `CITY-HUD-R028` | Unit | Pause in single player and online; each button. | `tests/engine/hud/pauseMenu.test.ts::pause_resume_save_quit_and_online_clock`: Pause stops the single-player clock and keeps the view visible; online keeps the clock; Save and quit writes a save first; Resume restores play. |  |
| T-035 | `CITY-HUD-R029` | Unit | A fake chunk queue that loads in steps and one that stalls. | `tests/engine/hud/loading.test.ts::progress_tips_transition_and_stall`: progress 0.5 renders a half strip over a partly drawn world; tips rotate every 6 s; reaching 1 sends `Loaded`; a stall shows retry at 20 s. |  |
| T-036 | `CITY-HUD-R030` | Unit | A knockout with a session of known stats. | `tests/engine/hud/incapacitated.test.ts::delay_stats_respawn_load_and_quit`: the card shows 1.5 s after the knockout with the stats; Respawn restores full health at the nearest medical building; Load last save sends `LoadSave`. |  |
| T-037 | `CITY-HUD-R031` | Unit | A finished match with 6 players. | `tests/engine/hud/results.test.ts::result_table_stats_replay_and_continue`: a won match shows `Victory`, the table and stats; Replay sends `Replay`; Continue returns to play in the same world. |  |
| T-038 | `CITY-HUD-R032` | Unit | Viewports 1280 by 720 and 390 by 844 with safe-area insets. | `tests/engine/hud/layout.test.ts::canvas_fills_regions_do_not_overlap_and_panels_overlay`: at 390 by 844 with insets the canvas is 100%; a panel is at most 40% wide (or a 50% sheet); a click outside a panel reaches the canvas; no region overlaps another. |  |
| T-039 | `CITY-HUD-R033` | Unit | Drive each of the 98 state and event pairs. | `tests/engine/hud/overlay.test.ts::every_edge_and_illegal_pair`: 17 edges hold and 81 pairs raise; `CloseSettings` returns to `Paused` or `MainMenu`; the canvas renders in all 7 states. |  |

## Negative and boundary cases

- A panel with no accessible name or role fails the accessibility test.
- A menu, inspector or loading card that hides the canvas fails the layout test; the canvas renders in every overlay state.
- An illegal overlay pair, for example `Resume` from `MainMenu`, raises `IllegalOverlayTransition`.
- A sixth wanted waypoint, a 201 character chat message and a bio over 140 characters are refused.
- An out-of-range setting refuses `SETTING_RANGE` and keeps the previous value.


## Unit test detail

### `tests/engine/hud/prose.test.ts`
- `provenanceLabel('simulated') === 'Simulated activity'`
- `provenanceLabel('live') === 'Live from Arbora'`
- `stateLabel('idle') === 'Idle'`
- `stateLabel('traveling') === 'Traveling'`
- `stateLabel('working') === 'Working'`
- `budgetLabel(72.5) === 'Budget 73%'`
- `modeLabel('simulated') === 'Simulated'`
- `modeLabel('live') === 'Live'`
- No raw enum values reach any formatting function

### `tests/engine/hud/inspector.test.ts`
- `renderInspector(character)` shows kind, state, task, budget, mood, 6 events
- `renderInspector(building)` shows role, status, tools, rooms
- `renderInspector(removed)` shows "Entity removed"
- Back button clears selection

### `tests/engine/hud/feed.test.ts`
- 60 events render only the newest 50
- A "50 more" indicator shows when the ring overflows
- Simulated badge shows until a live event lands
- No raw invariant strings in event text

### `tests/engine/hud/statbar.test.ts`
- Stat bar renders mode, connector count, speed, time, quality
- All values are prose, not raw enums

### `tests/engine/hud/tour.test.ts`
- Tour opens on first visit
- Tour skips when "Skip" pressed
- Tour re-opens when the tour button is pressed
- Tour does not re-run in the same session

### `tests/engine/hud/legend.test.ts`
- Legend rows match the encoding table exactly
- Legend opens without pausing the simulation

### `tests/engine/hud/modeBadge.test.ts`
- Badge reads "Simulated" in simulated mode
- Badge reads "Live" in live mode
- Badge never shows "Demo" or "Normal"

### `tests/engine/hud/captions.test.ts`
- Every key from `src/engine/access/captions.json` (new) renders a caption
- Spatial cues add directional indicators
- Captions show even when audio is muted

### `tests/engine/hud/accessibility.test.ts`
- Every panel has a `role` attribute
- Every panel has an `aria-label` attribute
- Feed has `aria-live="polite"`
- Captions have `aria-live="polite"`
- Tour has `role="dialog"` and `aria-modal="true"`

## Browser test detail

### `e2e/hud.browser.ts`
- Mount the city
- Select a building → inspect shows role, status, tools, rooms
- Select a character → inspect shows kind, state, budget, mood
- Wait for 10 events → feed shows all 10 with provenance
- Press F (feed toggle) → feed hides
- Press G (legend toggle) → legend overlays without pausing
- First visit → tour runs automatically
- Skip tour → tour does not re-run on reload
- Trigger a siren → caption bar shows the siren caption
- Mute audio → caption still shows
- Stat bar shows correct mode, connectors, time, quality

## Quality and release proof

`pnpm run typecheck`, `pnpm test -- tests/engine/hud` and `pnpm run test:e2e -- hud minimap` pass. Every panel is reachable by keyboard and carries an accessible name and role.
