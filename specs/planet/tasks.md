# CITY-PLANET — Tasks

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

Each task is one atomic change. A task is a function or a test file. A task must compile.

| # | Task | Depends on | Spec row |
|---|---|---|---|
| T001 | Add `PlanetRecord` type and planet generation from seed in `src/engine/planet/generation.ts` | — | FR-001 |
| T002 | Add `tests/engine/planet/generation.test.ts` verifying deterministic planet generation from seed | T001 | FR-001 |
| T003 | Add planet classification logic in `src/engine/planet/classification.ts` (Goldilocks, Barren, Toxic, Gas Giant, Ice, Lava, Fringe) | T001 | FR-001 |
| T004 | Add `tests/engine/planet/classification.test.ts` verifying classification rules | T003 | FR-001 |
| T005 | Add orbital computation in `src/engine/planet/orbits.ts` (Kepler's laws, position updates) | T001 | FR-001 |
| T006 | Add `tests/engine/planet/orbits.test.ts` verifying closed orbits and position consistency | T005 | FR-001 |
| T007 | Add `PlanetRecord` management in `src/engine/planet/planet.ts` (home planet, serialization) | T001, T004 | FR-006 |
| T008 | Add `tests/engine/planet/planet.test.ts` verifying serialization and home planet flag | T007 | FR-006 |
| T009 | Add space view rendering: star, orbit lines, planet circles in `src/engine/planet/spaceView.ts` | T006 | FR-003 |
| T010 | Add `tests/engine/planet/spaceView.test.ts` verifying star, orbits, planets render | T009 | FR-003 |
| T011 | Add planet cursor, hover detection, and tooltips in `src/engine/planet/spaceHover.ts` | T009 | FR-003 |
| T012 | Add `tests/engine/planet/spaceHover.test.ts` verifying tooltips | T011 | FR-003 |
| T013 | Add space view camera (pan, zoom) in `src/engine/planet/spaceCamera.ts` | T009 | FR-003 |
| T014 | Add launch sequence (ascent, transit, landing) in `src/engine/planet/launch.ts` | T013 | FR-005 |
| T015 | Add `tests/engine/planet/launch.test.ts` verifying launch stages, travel time, landing | T014 | FR-005 |
| T016 | Add star-field tunnel and atmospheric entry effects in `src/engine/planet/spaceEffects.ts` | T014 | FR-005 |
| T017 | Add terraforming logic (habitat score, actions, class change) in `src/engine/planet/terraforming.ts` | T004, T007 | FR-006 |
| T018 | Add `tests/engine/planet/terraforming.test.ts` verifying progress, visual changes, class change | T017 | FR-006 |
| T019 | Add planet-type palettes and habitat-based color shifts in `src/engine/planet/palette.ts` | T017 | FR-006 |
| T020 | Add space-to-surface transition animation in `src/engine/planet/transition.ts` | T013, T016 | FR-004 |
| T021 | Add `tests/engine/planet/transition.test.ts` verifying transition sequence and planet surfaces | T020 | FR-004 |
| T022 | Wire space view to HUD: add space view toggle button to `src/engine/core/ui.ts` | T013, T009 | FR-003 |
| T023 | Wire launch/landing to avatar: add spacecraft vehicle entry in `src/engine/avatar/` | T014, T015 | FR-005 |
| T024 | Wire terraforming to control: add terraform actions in `src/engine/control/` | T017, T019 | FR-006 |
| T025 | Wire planet records to save/load: integrate with CITY-RUNTIME-R003.1 | T008, T007 | FR-006 |
| T026 | Add `e2e/planet.browser.ts` Playwright suite: boot, space view, journey, terraforming | T022, T023, T024, T025 | All |
| T027 | Add `specs/planet/test-spec.md` covering all planet rows | T026 | All |
