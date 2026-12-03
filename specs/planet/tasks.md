# CITY-PLANET — Tasks

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

Each task is one atomic change. A task is a function or a test file. A task must compile.

| # | Task | Depends on | Spec row |
|---|---|---|---|
| T001 | Add `PlanetRecord` type and solar system generation in `src/engine/planet/generation.ts` | — | FR-001 |
| T002 | Add `tests/engine/planet/generation.test.ts` verifying deterministic solar system generation | T001 | FR-001 |
| T003 | Add planet classification logic in `src/engine/planet/classification.ts` (Dwarf, Rocky, Terrestrial, Super-Earth, Ice Giant, Gas Giant, Rogue, Tidal-Locked, Ringed) | T001 | FR-001 |
| T004 | Add `tests/engine/planet/classification.test.ts` verifying classification rules | T003 | FR-001 |
| T005 | Add orbital generation in `src/engine/planet/orbits.ts` (Kepler's laws, `generateOrbits`, `OrbitRecord`) | T001 | FR-001 |
| T006 | Add `tests/engine/planet/orbits.test.ts` verifying closed orbits and Kepler compliance | T005 | FR-001 |
| T007 | Add star generation in `src/engine/planet/star.ts` (`generateStar`, `StarRecord`, binary systems) | T001 | FR-006 |
| T008 | Add `tests/engine/planet/star.test.ts` verifying star properties and binary systems | T007 | FR-006 |
| T009 | Add terrain generation in `src/engine/planet/terrain.ts` (`generateTerrain`, continent/ocean/mountain for solid planets, atmospheric layers for gas giants) | T001 | FR-001 |
| T010 | Add `tests/engine/planet/terrain.test.ts` verifying terrain by planet type | T009 | FR-001 |
| T011 | Add resource generation in `src/engine/planet/resources.ts` (`ResourceGrid`, water/metals/organics/energy/rare minerals 1:1 scale) | T009 | FR-001 |
| T012 | Add `tests/engine/planet/resources.test.ts` verifying resource distribution | T011 | FR-001 |
| T013 | Add atmosphere simulation in `src/engine/planet/atmosphere.ts` (`AtmosphereRecord`, composition, pressure profile) | T001 | FR-001 |
| T014 | Add `tests/engine/planet/atmosphere.test.ts` verifying atmosphere records | T013 | FR-001 |
| T015 | Add gravity calculation in `src/engine/planet/gravity.ts` (surface gravity from mass/radius, effects on movement) | T001 | FR-001 |
| T016 | Add `tests/engine/planet/grav.test.ts` verifying gravity effects on avatar | T015 | FR-001 |
| T017 | Add climate simulation in `src/engine/planet/climate.ts` (`ClimateRecord`, zones, day/night, weather patterns) | T011 | FR-001 |
| T018 | Add `tests/engine/planet/climate.test.ts` verifying climate zones and day/night | T017 | FR-001 |
| T019 | Add spherical coordinate system in `src/engine/planet/coordinates.ts` (geodesic distance, wrapping, zoom/pan) | T009 | FR-002 |
| T020 | Add `tests/engine/planet/coordinates.test.ts` verifying geodesic distance and wrapping | T019 | FR-002 |
| T021 | Add continuous surface rendering in `src/engine/planet/render.ts` (coarse spherical globe, streamed stitched terrain and georeferenced settlement LOD) | T019, T009 | FR-002 |
| T022 | Add `tests/engine/planet/scale.test.ts` verifying continuous 1:1 scale rendering | T021 | FR-002 |
| T023 | Add globe picking, configurable recommendation scoring and independent physical claim validation in `src/engine/planet/claim.ts` | T019 | FR-003 |
| T024 | Add `tests/engine/planet/claim.test.ts` verifying sector claiming and validation | T023 | FR-003 |
| T025 | Add surface city generation in `src/engine/planet/city.ts` (zoning, infrastructure, citizens on solid planets) | T023 | FR-003 |
| T026 | Add `tests/engine/planet/colonization.test.ts` verifying surface city generation | T025 | FR-003 |
| T027 | Add floating platform colony generation in `src/engine/planet/platform.ts` (pressure levels, tethers, harvesters) | T023 | FR-003 |
| T028 | Add `tests/engine/planet/colonization.test.ts` verifying platform colony | T027 | FR-003 |
| T029 | Add dome colony generation in `src/engine/planet/dome.ts` (habitats, ice mines, solar arrays, growth) | T023 | FR-003 |
| T030 | Add `tests/engine/planet/colonization.test.ts` verifying dome colony | T029 | FR-003 |
| T031 | Add `ColonyRecord` type and growth stages in `src/engine/planet/colony.ts` | T025 | FR-003 |
| T032 | Add `tests/engine/planet/colonization.test.ts` verifying growth stages | T031 | FR-003 |
| T033 | Add terraforming logic in `src/engine/planet/terraforming.ts` (`habitatScore`, terraform actions, classification change) | T023 | FR-004 |
| T034 | Add `tests/engine/planet/terraforming.test.ts` verifying habitat score and terraform actions | T033 | FR-004 |
| T035 | Add planet-type palettes and habitat-based color shifts in `src/engine/planet/palette.ts` | T033 | FR-004 |
| T036 | Add `tests/engine/planet/terraforming.test.ts` verifying visual changes | T035 | FR-004 |
| T037 | Add space view rendering in `src/engine/planet/spaceView.ts` (`renderOrbitalMap`, `renderStar`, `renderPlanet`, `renderOrbit`) | T006 | FR-007 |
| T038 | Add `tests/engine/planet/spaceView.test.ts` verifying space view rendering | T037 | FR-007 |
| T039 | Add planet cursor and tooltips in `src/engine/planet/spaceHover.ts` (hover highlight, tooltip with planet info) | T037 | FR-007 |
| T040 | Add `tests/engine/planet/spaceView.test.ts` verifying tooltips | T039 | FR-007 |
| T041 | Add space view camera (pan, zoom) in `src/engine/planet/spaceCamera.ts` | T037 | FR-007 |
| T042 | Add `tests/engine/planet/spaceView.test.ts` verifying pan/zoom | T041 | FR-007 |
| T043 | Add star-field and atmospheric entry effects in `src/engine/planet/spaceEffects.ts` | T041 | FR-008 |
| T044 | Wire one continuous globe-to-city camera with anchored scroll, pinch and pan in `src/engine/planet/camera.ts` | T021 | FR-008 |
| T045 | Add `tests/engine/planet/camera.test.ts` verifying focus, gesture reversal and origin rebasing | T044 | FR-008 |
| T046 | Add multi-colony shared state in `src/engine/planet/shared.ts` (`sharedTerrain`, `sharedResources`, `sharedClimate`) | T025 | FR-005 |
| T047 | Add `tests/engine/planet/multicolony.test.ts` verifying shared world simulation | T046 | FR-005 |
| T048 | Add multi-colony visibility in `src/engine/planet/render.ts` (colony markers on orbital map, visible from surface) | T037 | FR-005 |
| T049 | Add `tests/engine/planet/multicolony.test.ts` verifying multi-colony visibility | T048 | FR-005 |
| T050 | Add `PlanetRecord` serialization in `src/engine/planet/planet.ts` (`id`, `name`, `type`, `radius`, `habitatScore`, `isHomePlanet`, `terraformingProgress`, `colonies`) | T023, T033 | FR-009 |
| T051 | Add `tests/engine/planet/identity.test.ts` verifying serialization and home planet flag | T050 | FR-009 |
| T052 | Add colony markers on space view in `src/engine/planet/spaceView.ts` (home planet highlight, colony dots with growth stage) | T037, T050 | FR-009 |
| T053 | Add `tests/engine/planet/identity.test.ts` verifying colony identification from space view | T052 | FR-009 |
| T054 | Wire space view toggle to HUD: add space view button to `src/engine/core/ui.ts` | T041, T037 | FR-007 |
| T055 | Wire sector claiming to control interface: add claim action to `src/engine/core/ui.ts` | T023, T024 | FR-003 |
| T056 | Wire terraforming to control interface: add terraform panel to `src/engine/core/ui.ts` | T033, T035 | FR-004 |
| T057 | Wire colony records to save/load: integrate with CITY-RUNTIME-R003.1 | T050, T051 | FR-009 |
| T058 | Wire governance visuals to render: apply colony growth stage modifiers in `src/engine/render3d/` | T031, T025, T027, T029 | FR-003 |
| T059 | Add `e2e/planet.browser.ts` Playwright suite: boot, globe selection, delta and inland claims, city placement, continuous zoom, reload, terraform, journey | T044, T054, T055, T056, T057, T058 | All |
| T060 | Add `specs/planet/test-spec.md` covering all planet rows | T059 | All |
| T061 | Build the first-party Rust directional sampler for native and WebAssembly and use it in the headed and headless sandboxes | — | R002.5 |
| T062 | Shade the sampled coastline with depth tint, stellar glint, and near-water motion in the existing spherical material | T061 | R002.6 |
| T063 | Add connected spherical drainage and export river paths, lake levels, and coastal outlets | T061 | R002.5, R003.1 |
| T064 | Consume global drainage in the water material and settlement recommendations | T062, T063 | R002.6, R003.1 |
| T065 | Add bounded close-up refraction, local ripples, and submerged caustics according to the device profile | T064 | R002.6 |
| T066 | Publish versioned spherical tile products and verify concurrent cold generation and cached delivery | T061, T063 | R002.5, R005.1 |
| T067 | Add the Rust atmosphere profile, regional weather snapshots and boundary sampling | T061 | R010.1, R010.2 |
| T068 | Add a named thunderstorm lifecycle and bounded lightning, wind and rainfall outputs | T067 | R010.3 |
| T069 | Add formation, intensification, landfall and dissipation for tropical cyclones and correlate winds with the eye and bands | T067 | R010.4 |
| T070 | Wire forecasts, alerts, persistence and shared sandbox scenarios to the weather clock and gameplay inputs | T068, T069 | R010.2, R010.5 |
