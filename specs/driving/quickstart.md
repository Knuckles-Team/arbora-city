# CITY-DRIVING — Quickstart

The shortest path that shows driving working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- driving`.
3. The scenario `e2e/driving.browser.ts::drive_four_types_and_compare` drives each of the four types on a straight road and compares the 0 to 100 km/h times with the table.
