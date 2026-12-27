# CITY — Research

## Grounding

- The backend and material rows: `CITY-RENDER-R001.1` to `CITY-RENDER-R001.5`.
- The environment rows: `CITY-RENDER-R002.1` to `CITY-RENDER-R002.7`.
- The photo rows: `CITY-RENDER-R003.1` to `CITY-RENDER-R003.4`.
- The atmospheric rows: `CITY-RENDER-R004.1` to `CITY-RENDER-R004.12`.
- The light and fog rows: `CITY-RENDER-R005.1` to `CITY-RENDER-R005.8`.
- The shadow rows: `CITY-RENDER-R006.1` to `CITY-RENDER-R006.5`.
- The post-pipeline rows: `CITY-RENDER-R007.1` to `CITY-RENDER-R007.11`.
- The LOD rows: `CITY-RENDER-R008.1` to `CITY-RENDER-R008.5`.
- The particle rows: `CITY-RENDER-R009.1` to `CITY-RENDER-R009.6`.
- The wind and foliage rows: `CITY-RENDER-R010.1` to `CITY-RENDER-R010.4`.
- The cluster culling row: `CITY-RENDER-R012`.
- The splat planet renderer rows: `CITY-RENDER-R019.1` to `CITY-RENDER-R019.6`.
- The far field, cave light and space sky rows: `CITY-RENDER-R020.1` to `CITY-RENDER-R022.6`.
- The bound suites carry `CITY-RENDER-R001.1` to `CITY-RENDER-R022.6` under `tests/engine/render/`, `tests/game/` and `e2e/`.

## Assumptions

- A-1: Thirty-three rows are landed; twenty-seven are planned. Status: resolved-by-fact `CITY-RENDER-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The weather and photo machines raise in camelCase. Status: resolved-by-fact `CITY-RENDER-R002.3`. Decision: the clauses carry ILLEGAL_WEATHER_TRANSITION and ILLEGAL_PHOTO_TRANSITION in UPPER_SNAKE.
- A-3: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-RENDER-R001.2`. Decision: those clauses carry none.
- A-4: The cluster row already holds its clauses. Status: resolved-by-fact `CITY-RENDER-R012`. Decision: they stay as written.
- A-5: The splat figures (bricks of 16 by 16 by 16 cells, two gradient steps, one splat for each surface cell) are design values. Status: decided D-5. Decision: the bench of `CITY-PERF-R017.1` and the reference scenes judge them.
- A-6: Every target browser offers a compute device with 8 storage buffers for each stage. Status: decided D-6. Decision: the gate tests the limits, and a device that fails gets the hand-off class.
- A-7: The cloud pass fits its share at one quarter of the size with a 16 frame pattern. Status: decided D-7. Decision: the scene `clouds` judges it, and the governor cuts the steps first.

## Gap sweep

- crud: `CITY-RENDER-R005.1` (the light registry adds, replaces and removes).
- consumers: `CITY-RENDER-R007.10` (the render host consumes the pipeline).
- config: `CITY-RENDER-R001.1` (the backend reads the startup setting).
- docs: n/a: the row text names the figures.
- observability: `CITY-RENDER-R001.4` (the perf run reports its backend).
- security-privacy: n/a: the family holds no private data.
- performance: `CITY-RENDER-R001.5` (the program budget guards growth).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the renderer never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the seam keeps three.js types out of the game code.
- ecosystem-boundaries: none found; the family owns the renderers in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One backend seam serves both render threads.
- D-3: The splat planet renderer ports the reference techniques into this code base and never depends on the reference engine; the attribution lands in THIRD-PARTY-NOTICES.
- D-4: The splat planet renderer requires a WebGPU device with the limits of `CITY-RENDER-R019.6`; without it the embed page keeps its non-planet views and hands the planet to the understory app.
- D-5: One splat for each surface cell and no sort. The atomic depth write costs the same for any order.
- D-6: The 64-bit store is an option and no requirement. It is a proposal that some browsers ship under a feature name, so two 32-bit passes stay the base path.
- D-7: Clouds have few pixels for each frame and a long history. A full march of each pixel costs many times the share.
- D-8: The far ground is marched. Splats below one pixel cost memory and add flicker.
- D-9: Volumes share one marcher and one list with a cap. Each new effect is a record and no new pass.
- D-10: Caves have no ambient floor. The accessibility setting is the only way to lift the dark.
- D-11: Bounce light takes one step on the charts. Hardware ray tracing is not in the browser interface.

- D-12: The inside of a body is a function of the point and not a picture. It needs no memory, and two faces agree at their edge. The node function is our own, because raw shaders are not allowed.
- D-13: A candidate renderer is adopted only by a recorded trial on the bench scenes: the numbers, the verdict and the rejection shape go into the upstream section, and the first party stays the default until the trial passes (`CITY-RENDER-R028`).
- D-14: The atmosphere numbers are design values until their bench records confirm or correct them; a candidate implementation is measured against the same records and the same pins (`CITY-RENDER-R029`).

## Alternatives

- Per-thread renderer constructors. Rejected: one seam in the backend module serves both threads.
- Raw ShaderMaterial passes. Rejected: node materials from the style keep the kit swappable.
- Depend on the reference splat engine as a package. Rejected: it is an app, not a library, and constitution R-XIII keeps upstream types out of the game code, so the techniques are ported.
- A WebGL2 splat fallback. Rejected: the pipeline needs compute passes with atomics, and that backend has none; the hand-off covers these devices.
- Meshes from the field by surface extraction. Rejected: each edit would rebuild meshes with seams between levels, and fine detail needs many triangles.
- A stored sky for each hour. Rejected: the air, the sun and the height differ for each planet and moment.
- Flat cloud pictures. Rejected: the player flies through the clouds.
- A sort of all splats for each frame. Rejected: opaque ground needs only the nearest one.

## External sources

Each source was looked up on 2026-12-21. The text of the first, the feature proposal and the two browser pages was read. The others support the choice of a technique, and the numbers beside them are design values.

| Subject | Source | Used for |
|---|---|---|
| Sky, air and multiple scattering tables for any planet | [doi 10.1111/cgf.14050](https://doi.org/10.1111/cgf.14050) | `CITY-RENDER-R004.5` |
| Precomputed scattering with the planet shadow | [doi 10.1111/j.1467-8659.2008.01245.x](https://doi.org/10.1111/j.1467-8659.2008.01245.x) | `CITY-RENDER-R004.6` |
| Phase function of forward scattering | [doi 10.1086/144246](https://doi.org/10.1086/144246) | `CITY-RENDER-R004.8` |
| Fast multiple scattering in volumes | [doi 10.1145/2504459.2504518](https://doi.org/10.1145/2504459.2504518) | `CITY-RENDER-R004.8` |
| Level of detail for splat scenes | [doi 10.1145/3658160](https://doi.org/10.1145/3658160) | `CITY-RENDER-R019.2` |
| 64-bit atomic store, min and max for shaders | [feature proposal](https://raw.githubusercontent.com/gpuweb/gpuweb/main/proposals/atomic-64-min-max.md) | `CITY-RENDER-R019.3`, `CITY-RENDER-R019.6` |
| Browser release notes for that feature | [release notes](https://developer.chrome.com/blog/new-in-webgpu-157-160) | `CITY-RENDER-R019.6` |
| Splat renderer with paging, LOD and dynamic splats | [spark](https://github.com/sparkjsdev/spark) | `CITY-RENDER-R028` |
| Precomputed scattering, tiling and geodetic math | [three-geospatial](https://github.com/takram-design-engineering/three-geospatial) | `CITY-RENDER-R029`, `CITY-EARTH-R007` |

The first source reports 0.31 ms for its sky and air on an older desktop GPU at 1280 by 720. This supports the share of 0.5 ms and does not prove it.

The two candidate sources were looked up on 2026-12-27: the README, the licence file and the package docs were read; nothing was run, so their numbers are their own statements.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- Reviewer: independent review lane (spec-red-team), review before merge.
- R-1: Twenty-seven rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 70 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 8 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-RENDER-R002. Closed by: CITY-RENDER-R002
