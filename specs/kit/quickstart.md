# CITY-KIT — Quickstart

The shortest path that shows the kit working.

1. Build the kit with the pinned tools: `pnpm run kit:build`.
2. Run every verifier: `pnpm run kit:validate`. The report `build/kit/validation.json` holds one section per verifier (`CITY-KIT-R025`).
3. The scenario `e2e/golden.browser.ts::lod_chain_and_meshlets_load_in_the_engine` walks the camera through the LOD distances and reads a meshlet sidecar.
4. The scenario `e2e/golden.browser.ts::material_balls_match_or_are_approved` renders one ball per catalog material.
5. The scenario `e2e/golden.browser.ts::textured_family_on_both_backends` draws a textured family on WebGPU and WebGL2.
6. The scenario `e2e/effects.browser.ts::every_effect_plays_and_matches_its_frames` plays each catalog effect, a particle preset, on the WebGL2 backend.
