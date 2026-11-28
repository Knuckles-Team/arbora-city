# CITY-AUDIO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-AUDIO-R001` | Unit | The fixture named by the test. | `e2e/audio.browser.ts::the_city_mix_follows_place_time_and_events`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-AUDIO-R001.1` | Unit | A Web Audio stub and a `localStorage` stub; mount, one pointer event, one `setAudio` dispatch, reload, `dispose()`. | `tests/engine/audio/engine.test.ts::context_waits_for_gesture_and_settings_persist`: no context exists before a gesture; the first visit is muted; a set volume persists and reloads; `dispose()` closes the context. |  |
| T-003 | `CITY-AUDIO-R001.2` | Unit | 30 sources at distances 5 to 130 m with gains 0.1 to 1.0; a moving camera pose. | `tests/engine/audio/spatial.test.ts::cap_priority_and_range`: 30 sources keep the 24 with the highest priority; a source at 130 m never starts; the listener matches the camera pose. |  |
| T-004 | `CITY-AUDIO-R001.3` | Unit | A layout fixture with the 7 district categories; the camera at 300, 85 and 10 m; the clock at 22:00; `Interior` mode. | `tests/engine/audio/beds.test.ts::district_period_height_and_interior`: the port at night picks its night bed; 85 m blends the high and street beds equally; `Interior` plays room tone; a change ramps over 4 s. |  |
| T-005 | `CITY-AUDIO-R001.4` | Unit | 12 vehicles at distances 5 to 70 m, one car at 20 m/s; the avatar's vehicle ranked twelfth by distance. | `tests/engine/audio/engines.test.ts::nearest_eight_and_pitch_follows_speed`: 12 vehicles voice the 8 nearest; a car at 20 m/s plays 84 Hz; the avatar's vehicle keeps its voice at rank 12. |  |
| T-006 | `CITY-AUDIO-R001.5` | Unit | One fixture event per cue; alert level series 0, 3, 3, 4; one siren approaching and one leaving at 20 m/s. | `tests/engine/audio/cues.test.ts::each_event_plays_its_cue_once`: each fixture event plays its cue once; a rise to level 3 plays the civil siren once and a hold at 3 plays nothing more; an approaching siren shifts up and a leaving one down, within 8%. |  |
| T-007 | `CITY-AUDIO-R001.6` | Unit | The interface cue entries of `cues.json` rendered by `OfflineAudioContext`. | `tests/engine/audio/cues.test.ts::ui_cues_are_short_and_captioned`: 12 interface cues exist; each lasts 400 ms or less and names a caption key. |  |
| T-008 | `CITY-AUDIO-R001.7` | Unit | Every id in `cues.json`, `beds.json` and the engine classes; an `OfflineAudioContext` render of 1 s per patch; `git ls-files` of the audio globs. | `tests/engine/audio/synth.test.ts::every_cue_bed_and_engine_is_a_patch`: every id in `cues.json`, `beds.json` and the engine classes resolves to a patch; an `OfflineAudioContext` render of each patch is non-silent; the tracked-file scan is empty. |  |
| T-009 | `CITY-AUDIO-R001.8` | Unit | Spies on the three frame updates and `postCaption`; one frame and one alert event. | `tests/engine/audio/wiring.test.ts::frame_and_events_reach_the_engine`: one frame calls the three updates once; one alert event plays one cue and posts one caption key. |  |
| T-010 | `CITY-AUDIO-R001.9` | Browser | The embed page with the demo at seed 42; one click; a camera path from 300 m to 10 m in the port; `setClock` to night; one injected alert; an analyser on the master bus. | `e2e/audio.browser.ts::the_city_mix_follows_place_time_and_events`: the high bed dominates at 300 m and the street bed at 10 m; the night bed plays after the switch; the siren voice starts within one poll of the alert; nothing plays before the gesture. |  |

## Negative and boundary cases

- No audio context exists before the first gesture.
- A source beyond 120 m never starts; a 25th voice replaces the lowest-priority voice.
- A held alert level plays no second civil siren.
- A tracked `.wav`, `.mp3`, `.ogg`, `.flac`, `.opus` or `.m4a` file fails the `audio-files-untracked` job.

## Quality and release proof

`pnpm test -- tests/engine/audio` and `pnpm run test:e2e -- audio` pass. The packed tarball holds no audio file.
