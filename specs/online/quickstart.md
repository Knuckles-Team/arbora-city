# CITY-ONLINE — Quickstart

The shortest path that shows a session working.

1. Build the package: `pnpm run build`.
2. Start the server: `node bin/arbora-city-server.mjs --config server.json`.
3. Run the served proofs: `pnpm run test:e2e -- online`.
4. The scenario `e2e/online.browser.ts::four_humans_and_four_ai_play_one_settlement` runs 10 minutes and reads `/metrics` every 5 s.
