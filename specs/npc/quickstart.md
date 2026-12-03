# CITY-NPC — Quickstart

The shortest path that shows citizens living a day.

1. Build the package: `pnpm run build`.
2. Run the served proof: `pnpm run test:e2e -- npc`.
3. The scenario `e2e/npc.browser.ts::a_citizen_lives_a_full_day` follows one citizen from bed to work, shop and home.
4. Compare the two governors headless: `pnpm playtest:headless --settlement --seed 42 --ticks 24 --governor neural`, then `--governor rules`.
