# CITY-WATER — Quickstart

The shortest path that shows water working.

1. Build the package: `pnpm run build`.
2. Run the unit suites: `pnpm test -- tests/engine/water`.
3. Run the served proofs on both backends: `pnpm run test:e2e -- --project=webgpu --project=webgl2 water`.
4. The scenario `e2e/water.browser.ts::waves_follow_wind` steps the wind from 0 to 3.
5. The scenario `e2e/water.browser.ts::ocean_orbit_to_waterline` flies from orbit to a beach.
6. The scenario `e2e/water.browser.ts::river_delta_and_lakes` follows a river to its delta.
7. The scenario `e2e/water.browser.ts::tide_cycle_at_beach_and_cliff` runs one tide cycle.
8. The scenario `e2e/water.browser.ts::dive_and_waterfall_pool` dives and visits a waterfall pool.
9. The scenario `e2e/water.browser.ts::calm_and_rough_reflections` compares calm and rough water.
10. The scenario `e2e/water.browser.ts::lake_district_budget` checks the pass budget.
11. The scenario `e2e/water.browser.ts::swim_float_and_breath` swims and floats a crate.
