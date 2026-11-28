# CITY-RUNTIME — Quickstart

The shortest path that shows the runtime working.

1. Build the package: `pnpm run build`.
2. Run the served proofs: `pnpm run test:e2e -- runtime replay save`.
3. The scenario `e2e/runtime.browser.ts::sim_worker_ticks_and_render_interpolates` mounts the demo city at seed 42 and reads 200 ticks in 10 s.
4. The scenario `e2e/replay.browser.ts::browser_run_replays_in_node` exports a bug report and replays it with `node scripts/replay.mjs <bundle>`; the command exits 0.
5. The scenario `e2e/save.browser.ts::demo_save_and_live_reload_restore_the_city` saves, reloads and compares digests.
