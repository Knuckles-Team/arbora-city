# CITY-RENDER — Quickstart

The shortest path that shows rendering working.

1. Build the package: `pnpm run build`.
2. Run the served proofs on both backends: `pnpm run test:e2e -- --project=webgpu --project=webgl2 render photo`.
3. The scenario `e2e/render.browser.ts::both_backends_render_the_reference_cameras` compares the 5 reference cameras across backends.
4. The scenario `e2e/render.browser.ts::a_day_of_sky_weather_and_water` runs one game day at speed 4 with forced rain and fog.
5. The scenario `e2e/photo.browser.ts::photo_mode_composes_and_saves_a_png` saves one PNG.
6. The scenario `e2e/render.browser.ts::day_with_fog_and_storm` runs a day with fog and a storm.
7. The scenario `e2e/render.browser.ts::effect_chain_per_tier` counts post-processing passes per tier.
8. The scenario `e2e/render.browser.ts::lod_walk_has_no_pop` moves the camera from 10 m to 800 m.
9. The scenario `e2e/render.browser.ts::particle_cap_and_batches` checks the particle cap and draw count.
10. The scenario `e2e/vfxTrial.browser.ts::effect_runtime_against_particles` runs the effect-runtime trial and writes its verdict.
11. The scenario `e2e/clusters.browser.ts::culling_cuts_triangles_without_costing_frames` measures meshlet culling on the globe-to-street route.
