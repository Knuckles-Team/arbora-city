# CITY-PACKAGE — Quickstart

The shortest path that shows the package and its local development path working.

1. Install and build: `pnpm install` then `pnpm run build`.
2. Start the dev server on loopback: `pnpm dev`, then open `http://127.0.0.1:<port>/?scenario=outage&speed=4`.
3. Run the served proof: `pnpm run test:e2e -- dev`.
4. The scenario `e2e/dev.browser.ts::dev_server_serves_a_scenario_with_the_debug_view` serves one scenario, shows the Debug section and replays one recording to `Matched`.
5. The package proof is `pnpm test -- tests/package`; `tests/package/exports.test.ts::every_subpath_resolves_after_build` resolves each export from a packed tarball.
