# CITY-CAPTURE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-CAPTURE-R002` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/golden.browser.ts::captures_match_approved_grids` (planned): the rollup holds when every child row holds. |  |
| T-002 | `CITY-CAPTURE-R002.1` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/cameras.test.ts::four_named_cameras_with_valid_fields` (planned): 4 cameras with the stated names; every field is a finite number; `fov` is between 20 and 90. |  |
| T-003 | `CITY-CAPTURE-R002.2` | Browser | The simulated source at seed 42 in a headless browser, the webgl2 backend pinned. | `e2e/capture/golden.browser.ts::eight_captures_written` (planned): 8 PNG files exist under `build/captures/`, each 1280 by 720 px. |  |
| T-004 | `CITY-CAPTURE-R002.3` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/lumaGrid.test.ts::area_average_and_length` (planned): a 1280 by 720 image of one grey value gives 2304 cells of that value; a half-white image gives 0 and 255 cells at the split. |  |
| T-005 | `CITY-CAPTURE-R002.4` | Browser | The simulated source at seed 42, then at seed 99, in a headless browser. | `e2e/capture/golden.browser.ts::seed_42_repeats_and_seed_99_agrees` (planned): the 8 grids of two seed-42 runs agree within 2.55 mean absolute cell difference; the seed 99 run echoes seed 99 in its state and its 8 grids also agree within 2.55. |  |
| T-006 | `CITY-CAPTURE-R002.5` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/wiring.test.ts::test_golden_script_and_ci_job_exist` (planned): `package.json` holds `test:golden`; the workflow runs it in the job `golden`. |  |
| T-007 | `CITY-CAPTURE-R002.6` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/golden.browser.ts::captures_match_approved_grids` (planned): 8 captures pass the compare; the report lists 8 goldens with both figures. |  |
| T-008 | `CITY-CAPTURE-R003` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/golden.browser.ts::compare_fails_on_regression` (planned): the rollup holds when every child row holds. |  |
| T-009 | `CITY-CAPTURE-R003.1` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/compare.test.ts::approved_file_shape_and_no_png_tracked` (planned): 8 keys; each grid decodes to 2304 bytes; `git ls-files` lists no `.png` under `e2e/goldens/`. |  |
| T-010 | `CITY-CAPTURE-R003.2` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/compare.test.ts::mean_and_max_thresholds` (planned): a grid shifted by 20 passes; a shift of 30 fails on mean; one cell shifted by 97 fails on max; a missing approved entry fails. |  |
| T-011 | `CITY-CAPTURE-R003.3` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/compare.test.ts::report_lines_and_exit_code` (planned): 8 lines each with `mean=` and `max=`; one failing golden gives exit code 1. |  |
| T-012 | `CITY-CAPTURE-R003.4` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/compare.test.ts::regenerate_rewrites_only_approved_json` (planned): the approved file holds the new grids; the directory listing outside it is unchanged. |  |
| T-013 | `CITY-CAPTURE-R003.5` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/wiring.test.ts::ci_uploads_capture_artifact_always` (planned): the workflow names the artifact `golden-captures` with the condition `always()`. |  |
| T-014 | `CITY-CAPTURE-R003.6` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/golden.browser.ts::compare_fails_on_regression` (planned): a capture with exposure raised by 2 EV fails with `mean` above 25.5 in the report. |  |
| T-015 | `CITY-CAPTURE-R004` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/badge.browser.ts::demo_capture_has_badge_and_live_does_not` (planned): the rollup holds when every child row holds. |  |
| T-016 | `CITY-CAPTURE-R004.1` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/badge.test.ts::badge_pixels_in_the_lower_right` (planned): white pixels exist inside a box 16 px from each edge; every pixel outside the badge box is unchanged. |  |
| T-017 | `CITY-CAPTURE-R004.2` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/badge.test.ts::simulated_burns_and_live_does_not` (planned): the simulated capture differs from the clean frame; the live capture equals it. |  |
| T-018 | `CITY-CAPTURE-R004.3` | Unit | The fixture named by the test, seeded at 42. | `tests/engine/capture/badge.test.ts::both_paths_call_burn_badge_once` (planned): a spy sees one call per capture on each path. |  |
| T-019 | `CITY-CAPTURE-R004.4` | Browser | The simulated source at seed 42 in a headless browser. | `e2e/capture/badge.browser.ts::demo_capture_has_badge_and_live_does_not` (planned): the decoded demo PNG holds badge pixels at the lower right; a live PNG holds none. |  |

## Negative and boundary cases

- A golden with no approved entry fails the compare.
- A mean of 25.5 and a max of 96 pass; any larger value fails.
- A live capture holds no badge pixels.
- A committed PNG under `e2e/goldens/` fails the tracked-files check.

## Quality and release proof

`pnpm test -- tests/engine/capture` covers the unit rows. `pnpm run test:golden` covers the browser rows. The capture PNGs are CI artifacts and are never committed.
