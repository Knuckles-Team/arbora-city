# CITY-HUD — Quickstart

The shortest path that shows the HUD working.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- hud minimap`.
3. The scenario `e2e/minimap.browser.ts::minimap_follows_the_world` walks, drives and places a waypoint while the minimap follows.
4. The scenario `e2e/hud.browser.ts` opens the main menu, pause, settings and results over the live view.
