# CITY-ARCH — Quickstart

The shortest path that shows the architecture working.

1. Build the package: `pnpm run build`.
2. Run the unit proofs: `pnpm test -- tests/engine/arch`.
3. Run the served scenarios: `pnpm run test:e2e -- arch`.
4. The scenario `e2e/upstream.browser.ts::walk_drive_and_crowd_on_upstream_engines` walks, drives and runs a crowd on the upstream engines and compares the digest with Node.
