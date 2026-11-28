# CITY-MAPPING — Quickstart

The shortest path that shows the mapping working.

1. Run the mapping unit suite: `pnpm test -- tests/engine/mapping`.
2. Build the data: `pnpm run build`; it writes `dist/mapping/coverage.json`.
3. Run the sandbox proof against a running sandbox stack: `pnpm test -- tests/sandbox`.
4. The scenario `tests/sandbox/roles.sandbox.test.ts::sandbox_fleet_resolves_every_role` resolves every role and capability of the manifest from the classes the sandbox fleet serves.
