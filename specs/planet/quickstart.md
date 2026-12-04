# CITY-PLANET — Quickstart

The shortest path that shows the planet working.

1. Build the package: `pnpm run build`.
2. Run the unit suites: `pnpm test -- tests/engine/planet tests/game/weather`.
3. Start the preview: `pnpm exec vite --host 127.0.0.1` and open `/universe-preview/?seed=42`.
4. Run the served proofs: `pnpm run test:e2e -- e2e/planet.browser.ts`.
5. The scenario `e2e/planet.browser.ts::continuous_1to1_render` zooms from city hall to the globe and back.
6. The scenario `e2e/planet.browser.ts::walk_across_biomes` walks from the coast to 3000 m.
7. The scenario `e2e/planet.browser.ts::archetypes_across_systems` opens 50 generated systems.
8. The scenario `e2e/planet.browser.ts::one_year_four_seasons` runs a year in the sandbox.
9. The scenario `e2e/planet.browser.ts::dusk_storm_over_settlement` runs a storm across a settlement at dusk.
10. The scenario `e2e/planet.browser.ts::graph_terrain_borders_and_bits` compares browser and Node heights from the committed noise graphs.
