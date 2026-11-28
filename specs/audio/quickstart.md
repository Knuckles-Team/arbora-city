# CITY-AUDIO — Quickstart

The shortest path that shows city sound working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- audio`.
3. The scenario `e2e/audio.browser.ts::the_city_mix_follows_place_time_and_events` descends into the port at night, injects an alert and records the master bus.
