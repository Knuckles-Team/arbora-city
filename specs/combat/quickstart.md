# CITY-COMBAT — Quickstart

The shortest path that shows combat working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- combat`.
3. The scenario `e2e/combat.browser.ts::equip_fire_kill_loop` equips the rifle, fires 4 shots at a dummy and shows the dummy falling with the ammo counter at 26.
