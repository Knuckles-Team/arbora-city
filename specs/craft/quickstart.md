# CITY-CRAFT — Quickstart

The shortest path that shows building, crafting and items working.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- craft` for building, `pnpm run test:e2e -- crafting` for recipes and `pnpm run test:e2e -- items` for the inventory.
3. The scenario `e2e/craft.browser.ts::hut_lamp_runs_then_roof_falls` builds a hut, lights a lamp from a solar array and drops the roof.
