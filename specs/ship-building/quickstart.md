# CITY-SHIPBUILD — Quickstart

The shortest path that shows a ship built, walked and docked.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- shipyard`.
3. The scenario `e2e/shipyard.browser.ts::build_walk_dock_and_fly` assembles a corvette, walks its deck, launches and docks.
