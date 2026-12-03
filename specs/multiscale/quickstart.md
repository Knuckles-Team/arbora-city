# CITY-MULTISCALE — Quickstart

The shortest path that shows travel across scales working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- travel`.
3. The scenario `e2e/travel.browser.ts::launch_fly_land_and_zoom_without_a_load` launches a ship, flies a transfer at 100x, lands and zooms to the globe.
