# CITY-SOURCE — Quickstart

The shortest path that shows the source working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- source`.
3. The scenario `e2e/source.browser.ts::control_writes_preview_then_execute` runs one tool call and two decisions against the recording stub.
