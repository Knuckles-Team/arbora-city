# CITY-COSMOS — Quickstart

The shortest path that shows the seeded universe working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- atlas`.
3. The scenario `e2e/atlas.browser.ts::seeded_galaxy_to_surface_route` opens seed 42, picks a star and a planet, enters the globe and returns to the galaxy.
