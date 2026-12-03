# CITY-CHARACTER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-CHARACTER-R001` | Browser | The fixture named by the test. | `e2e/character.browser.ts::create_preview_and_save_a_character`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-CHARACTER-R001.1` | Unit | Slider extremes and an out-of-range value. | `tests/engine/character/body.test.ts::sliders_eye_height_clamp_and_budget`: height 150 and 200 give eye heights 1.46 and 1.94 m; a build of 1.4 clamps to 1 with `MORPH_CLAMPED`; the mesh stays at or under 3000 triangles. |  |
| T-003 | `CITY-CHARACTER-R001.2` | Unit | Each feature at 0, 0.5 and 1. | `tests/engine/character/face.test.ts::features_cap_and_neutral`: every feature at 0 and 1 stays under the 2 cm cap; 0.5 is the neutral mesh; a change updates in one frame. |  |
| T-004 | `CITY-CHARACTER-R001.3` | Unit | Each swatch with the slider at both ends. | `tests/engine/character/skin.test.ts::palette_slider_range_and_albedo`: 12 swatches exist; the slider stays within 8% of its swatch; the albedo equals the stored value. |  |
| T-005 | `CITY-CHARACTER-R001.4` | Unit | Each style with two colours. | `tests/engine/character/hair.test.ts::styles_colours_and_budget`: 16 styles load; a swatch sets the colour; hair stays at or under 400 triangles. |  |
| T-006 | `CITY-CHARACTER-R001.5` | Unit | Select parts and colours, then orbit the camera. | `tests/engine/character/preview.test.ts::parts_colours_and_orbit`: a part change shows in one frame; colours apply per part; the camera orbits within 1 to 3 m. |  |
| T-007 | `CITY-CHARACTER-R001.6` | Unit | One spec through the preview and the world. | `tests/engine/character/commit.test.ts::preview_equals_world_mesh`: the spawned mayor mesh equals the preview mesh for one spec. |  |
| T-008 | `CITY-CHARACTER-R001.7` | Browser | The demo at seed 42 with a scripted creator session. | `e2e/character.browser.ts::create_preview_and_save_a_character`: the reloaded mayor equals the created spec and the live view stayed visible behind the creator. |  |
| T-009 | `CITY-CHARACTER-R002` | Unit | Each context outfit and a mismatch. | `tests/engine/character/outfit.test.ts::contexts_slots_warning_and_budget`: 4 contexts load; a formal outfit in combat shows a warning and equips; combat gear highlights 4 slots; the total stays at or under 3000 triangles. |  |
| T-010 | `CITY-CHARACTER-R003` | Unit | A seeded generator, a short name, a taken name and a blocked term. | `tests/engine/character/names.test.ts::generate_validate_unique_and_suggest`: the same seed gives the same name; `Al` refuses `NAME_INVALID`; a taken name refuses `NAME_TAKEN` with 3 suggestions; a blocked term refuses. |  |
| T-011 | `CITY-CHARACTER-R004` | Unit | A style, a free-symbol attempt and two renames. | `tests/engine/character/names.test.ts::style_badge_and_rename_cooldown`: a swatch and badge format the name; a free symbol refuses; a second rename within 24 game hours refuses `RENAME_COOLDOWN`; the old name frees. |  |
| T-012 | `CITY-CHARACTER-R005` | Unit | Valid and conflicting picks. | `tests/engine/character/traits.test.ts::pick_three_and_conflicts`: 3 traits are accepted; 2 or 4 refuse; `brave` with `cautious` refuses `TRAIT_CONFLICT`. |  |
| T-013 | `CITY-CHARACTER-R006` | Unit | A neutral worker and workers with each trait. | `tests/engine/character/traits.test.ts::modifiers_are_fixed_and_deterministic`: a diligent worker finishes 20% faster; an analytical inspection reveals 50% more detail; cautious offers fewer dangerous tasks than brave; the same seed gives the same result. |  |
| T-014 | `CITY-CHARACTER-R007` | Unit | Distances 1, 50, 500 and 5000 m. | `tests/engine/character/lod.test.ts::levels_budgets_and_crossfade`: distances 1, 50, 500 and 5000 m pick the four levels; triangle counts are within the stated budgets; a switch cross-fades over 0.2 s. |  |
| T-015 | `CITY-CHARACTER-R008` | Unit | A colony with three characters. | `tests/engine/character/persist.test.ts::round_trip_and_multiple_characters`: a save round trip is equal; 3 characters keep separate looks and traits; replacing a lost character keeps the others. |  |
| T-016 | `CITY-CHARACTER-R009` | Unit | Create, edit and view a profile. | `tests/engine/character/profile.test.ts::create_edit_bio_limit_and_view`: a bio of 141 characters refuses `BIO_TOO_LONG`; an edit changes the name through the rename rules; the card is read-only. |  |
| T-017 | `CITY-CHARACTER-R010` | Unit | A profile with a known ledger. | `tests/engine/character/profile.test.ts::stats_and_badge`: the card shows the same numbers as the ledger; the badge persists; an unknown icon refuses. |  |
| T-018 | `CITY-CHARACTER-R011` | Unit | Block and unblock a sender; fill the list. | `tests/engine/character/profile.test.ts::block_list_filters_and_limit`: a blocked sender's message is dropped; unblocking restores it; the 201st entry refuses. |  |
| T-019 | `CITY-CHARACTER-R012` | Unit | Capture, change the hair and capture again. | `tests/engine/character/portrait.test.ts::size_recapture_and_no_upload`: a portrait is 256 by 256 pixels; a look change recaptures; no upload path exists. |  |
| T-020 | `CITY-CHARACTER-R013` | Unit | Open the creator on a 1280 by 720 and a 390 by 844 viewport. | `tests/engine/character/creator.test.ts::overlay_steps_randomize_and_reopen`: the creator panel is at most 40% wide; the canvas keeps rendering; Randomize with one seed gives one look; the wardrobe reopens it. |  |

## Negative and boundary cases

- A morph value outside its range clamps and reports `MORPH_CLAMPED`.
- A name of 2 or 21 letters, with digits, with a symbol or with a blocked term is refused.
- A taken name is refused `NAME_TAKEN` with 3 suggestions.
- `brave` with `cautious` is refused `TRAIT_CONFLICT`; 2 or 4 traits are refused.
- A second rename within 24 game hours is refused `RENAME_COOLDOWN`.
- A bio over 140 characters is refused `BIO_TOO_LONG`.
- An uploaded image is not accepted as a portrait.

## Quality and release proof

`pnpm run typecheck`, `pnpm test -- tests/engine/character` and `pnpm run test:e2e -- character` pass. Every character mesh stays within 3000 triangles and every clip within 50 frames.
