# CITY-ACCESS — Quickstart

The shortest path that shows the accessible city working.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- accessibility`.
3. The scenario `e2e/accessibility.browser.ts::the_city_is_operable_without_motion_colour_or_sound` emulates reduced motion, mutes audio, scans every panel and runs one tool with the keyboard only.
