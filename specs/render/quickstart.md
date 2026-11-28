# CITY-RENDER — Quickstart

The shortest path that shows rendering working.

1. Build the package: `pnpm run build`.
2. Run the served proofs on both backends: `pnpm run test:e2e -- --project=webgpu --project=webgl2 render photo`.
3. The scenario `e2e/render.browser.ts::both_backends_render_the_reference_cameras` compares the 5 reference cameras across backends.
4. The scenario `e2e/render.browser.ts::a_day_of_sky_weather_and_water` runs one game day at speed 4 with forced rain and fog.
5. The scenario `e2e/photo.browser.ts::photo_mode_composes_and_saves_a_png` saves one PNG.
