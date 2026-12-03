# CITY-CHARACTER — Quickstart

The shortest path that shows the character creator working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- character`.
3. The scenario `e2e/character.browser.ts::create_preview_and_save_a_character` opens the creator over the live world, builds a character, saves and reloads it.
