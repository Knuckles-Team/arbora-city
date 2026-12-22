# CITY-PLANET — Research

## Grounding

- The system and planet rows: `CITY-PLANET-R001.1` to `CITY-PLANET-R001.9`.
- The frame and globe rows: `CITY-PLANET-R002.1` to `CITY-PLANET-R002.6`.
- The colonization rows: `CITY-PLANET-R003.1` to `CITY-PLANET-R003.6`.
- The terraforming rows: `CITY-PLANET-R004.1` to `CITY-PLANET-R004.4`.
- The colony and star rows: `CITY-PLANET-R005.1` to `CITY-PLANET-R006.3`.
- The space-view rows: `CITY-PLANET-R007.1` to `CITY-PLANET-R007.4`.
- The camera and record rows: `CITY-PLANET-R008.1` to `CITY-PLANET-R009.2`.
- The weather rows: `CITY-PLANET-R010.1` to `CITY-PLANET-R010.5`.
- The biome rows: `CITY-PLANET-R011.1` to `CITY-PLANET-R011.7`.
- The archetype rows: `CITY-PLANET-R012.1` to `CITY-PLANET-R012.6`.
- The season rows: `CITY-PLANET-R013.1` to `CITY-PLANET-R013.5`.
- The local-weather rows: `CITY-PLANET-R014.1` to `CITY-PLANET-R014.14`.
- The noise-graph rows: `CITY-PLANET-R015.1` to `CITY-PLANET-R015.7`.
- The editable-planet rows: `CITY-PLANET-R019.1` to `CITY-PLANET-R019.13`.
- The scale, grid, geology, cave and snow rows: `CITY-PLANET-R020.1` to `CITY-PLANET-R024.6`.
- The landed survey code: `drainGlobe` in `src/engine/planet/drainage.ts:14` and `erode` in `src/engine/planet/erosion.ts:13`.
- The landed claim check: `validateSettlement` in `src/engine/planet/settlement.ts:172`.
- The hydrology rows: `CITY-PLANET-R016.1` to `CITY-PLANET-R016.10`, on the hexagon grid of `CITY-PLANET-R021.1` and the field of `CITY-PLANET-R002.5`.
- The bound suites carry `CITY-PLANET-R001.1` to `CITY-PLANET-R024.6` under `tests/engine/planet/`, `tests/game/`, `planet-engine/` and `e2e/`.

## Assumptions

- A-1: Thirty rows are landed; fifty-two are planned. Status: resolved-by-fact `CITY-PLANET-R001.1`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: Some rows name constants rather than refusals. Status: resolved-by-fact `CITY-PLANET-R001.1`. Decision: STARTER_RECIPE, BIOME_BIAS, ARCHETYPE_BANDS, ARCHETYPE_BIAS and BASE_HABITABILITY stay out of the clauses.
- A-3: The noise-graph rows held backticked refusal codes with prose. Status: resolved-by-fact `CITY-PLANET-R015.1`. Decision: the clauses carry the bare codes NOISE_GRAPH_DIGEST, NOISE_GRAPH_UNSUPPORTED, NOISE_GRAPH_LIMIT, NOISE_GRAPH_MALFORMED, KERNEL_UNAVAILABLE and NOISE_GRAPH_MISMATCH.
- A-4: Two rows hold empty acceptance cells. Status: resolved-by-fact `CITY-PLANET-R003.1`. Decision: their clauses follow the row titles.
- A-5: The editable-planet numbers come from the owner standard, not from a measurement on this host. Status: resolved-by-fact `CITY-PLANET-R019.2`. Decision: the rows carry the numbers (16x16x16 bricks, brush radii 0.5 m to 50 km, a local edit visible within 50 ms, a 1 km brush converged within 5 s) and the implementation measures and reports.
- A-6: The hydrology numbers (1 m3/s river threshold, the 2 m sqrt-discharge width law, the 0–200 m water table, the 2 km window at 2 m cells, the 128-cell handoff band) come from the owner standard and standard hydraulic geometry, not from a measurement on this host. Status: resolved-by-fact `CITY-PLANET-R016.3`. Decision: the rows carry the numbers and CITY-PERF measures the survey, the recompute and the window on the reference host.
- A-7: A 1 cm leaf is fine enough for digging, tunnels and prints. Status: decided D-9. Decision: the recipe stores the leaf, so another world may use 4 mm at one level more.
- A-8: Generation constants of geology (plates, step count, uplift, ore widths, cave counts) are design values. Status: decided D-10. Decision: the rows state them, the tests check the laws and the reference scenes judge the look.
- A-9: Ice growth, ice load, degree-day melt and crater depth use published rules of thumb with one constant each. Status: decided D-11. Decision: they are play rules with a real scale and never advice for real ice.
- A-10: Digging yields 100 percent of rock and 90 of loose soil. Status: decided D-12. Decision: the economy may tune the table without a change of the field.

## Gap sweep

- crud: `CITY-PLANET-R009.1` (a planet record round-trips through save and load); `CITY-PLANET-R019.5` (the edit log and the brick snapshots round-trip through the city data contract).
- consumers: `CITY-PLANET-R015.4` (the terrain kernel consumes the graphs).
- config: `CITY-PLANET-R015.1` (the graph registry is committed data).
- docs: n/a: the row text names the figures.
- observability: `CITY-PLANET-R015.6` (the verifier records the largest error). The performance spec owns the panel for time and memory of the planet.
- security-privacy: `CITY-PLANET-R019.5` (an entry holds an opaque actor id and no name); `CITY-PLANET-R019.9` (rights and rate limits).
- performance: `CITY-PLANET-R001.8` (generation stays under 500 ms per system); `CITY-PLANET-R020.8` (a fixed share for each frame).
- deploy: `CITY-PLANET-R015.5` (the build refuses bad graphs).
- non-goals: n/a: the planet engine never edits another tenant's facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups. The cube-face heightmap rows of the `R002` family are rewritten in place to the density-field model, so no row cites the retired model. `CITY-COSMOS-R007` and `CITY-COSMOS-R011.2` read this field and hold no height grid of their own.
- same-repo cross-package: `CITY-PLANET-R002.2` states the whole ground is one continuous density field, while `CITY-PERF-R012.1` keeps the seeded island heightfield for the city chunks; decided D-8: the island stays the ground of the standalone embed, and a settlement on a planet uses the field for ground, water, roads and paths.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the pinned WebAssembly binary keeps the floats stable.
- ecosystem-boundaries: none found; the family owns surface generation in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: One committed graph registry feeds every terrain sample.
- D-3: Hard cutover: the `R002` family keeps its row IDs and is rewritten to the density-field model; no compatibility row or alias survives.
- D-4: The edit log is append-only and the world authority assigns `seq`; overlapping edits resolve by replay order, not by a special-case conflict rule.
- D-5: Determinism is specified float behaviour (scalar `f32`, integer brick addressing, `seq` order), not fixed point.
- D-6: Hydrology and biomes share the hexagon grid of `R021.1` (one equal-area grid, no second convention) and the survey is a pure deterministic function of the seed, the field, the sea level and the climate; an edit recomputes only the basins it touches plus their downstream flow closure.
- D-7: The transient water that is drawn is a bounded GPU window near the player (1024 by 1024 cells at 2 m), handed off to the equilibrium survey through a 128-cell linear blend band that conserves the planet's water volume; the equilibrium survey, not the window, is the planet's water authority.
- D-8: A settlement on a planet stands on the density field. The seeded island serves the standalone embed and the views without a compute device.
- D-9: The leaf cell is 1 cm. The level count follows from it and from the radius.
- D-10: The committed graphs carry only the macro field. Fine detail is integer lattice noise for each level, because a 32-bit direction resolves half a metre at an Earth radius.
- D-11: Physical laws set the shape of a rule and design constants set its strength.
- D-12: An edit is an exact shape on the signed distance. A clamped density has no inverse, so undo revokes the entry.
- D-13: Edits fold when a brick is needed. The cost follows the view, and a 50 km brush costs one entry.
- D-14: The world authority orders the edits and the store only checks the order. A store that orders would add its delay to each dig.
- D-15: Play reads water and ground from the CPU form alone. GPU results may differ between devices by rounding.
- D-16: The hexagon grid has aperture 4. Its spacing halves for each level like the brick tree, so each cell level has one matching brick level.
- D-17: Water has a dedicated surface and is no splat. A clear, moving and refracting surface needs an ordered layer behind and in front of it.

## Alternatives

- Fixed terrain layers in the kernel. Rejected: the committed graphs replace them with one evaluator.
- Runtime graph fetch. Rejected: the registry is committed and digest-pinned.
- Cube-face heightmap tiles. Rejected: the density-field cutover replaces them; one continuous field serves globe, ground, collision and edits, and the splat renderer draws it.
- Fixed-point edit arithmetic. Rejected: the scalar `f32` rules of `R015.3` already pin bit-stable behaviour per kernel version, and the edit kernels are pure functions of their parameters.
- A grid of longitude and latitude for biomes and hydrology. Rejected: it has two poles and unequal neighbours, and it has no levels for claims and tiles.
- Full-planet resurvey on every edit. Rejected: the field changes only inside the brush, so only the touched basins and their downstream flow closure can change; the budget mirrors the edit layer's (50 ms local, 5 s per 1 km brush).
- A planet-wide real-time fluid simulation. Rejected: the equilibrium survey is the water authority and is deterministic; only the near-player window is simulated, bounded to 2 km by 2 km, and hands its volume back through a conservative blend band.
- A fixed level count. Rejected: it wastes levels on small bodies and fails on larger ones.
- Distance rings for detail. Rejected: they ignore the field of view, the output size and the size of the feature.
- 64-bit positions on the GPU. Rejected: shaders have no 64-bit float, and camera-relative values are exact where it matters.
- Storing edited bricks and no log. Rejected: one large brush touches millions of leaf bricks, and undo and audit would be lost.
- Water, rock and light from one general voxel fluid. Rejected: the cost grows with the volume and not with the surface.
- A hexagon grid of aperture 7 or 3. Rejected: their levels turn against each other and do not halve the spacing.

## External sources

Each source was looked up on 2026-12-21 by its registry record. The text of the crater scaling source was read, and its equations 21, 22, 48 and the blanket rule are in the rows. The other sources support the choice of a technique, and the numbers beside them are design values.

| Subject | Source | Used for |
|---|---|---|
| Depression filling | [doi 10.1016/j.cageo.2013.04.024](https://doi.org/10.1016/j.cageo.2013.04.024) | `CITY-PLANET-R016.2` |
| Virtual pipe water on the GPU | [doi 10.1109/PG.2007.15](https://doi.org/10.1109/PG.2007.15) | `CITY-PLANET-R016.6`, `CITY-PLANET-R016.10` |
| Pipes with thermal erosion and plants | [doi 10.1007/s00371-022-02496-0](https://doi.org/10.1007/s00371-022-02496-0) | `CITY-PLANET-R022.2` |
| Terrain from river networks | [doi 10.1145/2461912.2461996](https://doi.org/10.1145/2461912.2461996) | `CITY-PLANET-R016.3`, `CITY-PLANET-R022.2` |
| Uplift with stream power erosion | [doi 10.1111/cgf.12820](https://doi.org/10.1111/cgf.12820) | `CITY-PLANET-R022.1` |
| Implicit linear-time stream power solver | [doi 10.1016/j.geomorph.2012.10.008](https://doi.org/10.1016/j.geomorph.2012.10.008) | `CITY-PLANET-R022.1` |
| Folds and faults in modelled mountains | [doi 10.1109/tvcg.2017.2689022](https://doi.org/10.1109/tvcg.2017.2689022) | `CITY-PLANET-R022.3` |
| Tectonic planets | [doi 10.1111/cgf.13614](https://doi.org/10.1111/cgf.13614) | `CITY-PLANET-R022.1` |
| Dunes and desert forms | [doi 10.1111/cgf.13815](https://doi.org/10.1111/cgf.13815) | `CITY-PLANET-R022.2` |
| Implicit volume features in terrain | [doi 10.1145/3342765](https://doi.org/10.1145/3342765) | `CITY-PLANET-R019.2`, `CITY-PLANET-R023.1` |
| Cave networks by anisotropic paths | [doi 10.1111/cgf.14420](https://doi.org/10.1111/cgf.14420) | `CITY-PLANET-R023.1` |
| Lava flow by cell automata | [doi 10.1016/j.cageo.2007.10.008](https://doi.org/10.1016/j.cageo.2007.10.008) | `CITY-PLANET-R022.5` |
| Crater scaling law and its constants | [doi 10.1111/j.1945-5100.2005.tb00157.x](https://doi.org/10.1111/j.1945-5100.2005.tb00157.x) | `CITY-PLANET-R022.7` |
| Impact cratering overview | [doi 10.1146/annurev.ea.21.050193.002001](https://doi.org/10.1146/annurev.ea.21.050193.002001) | `CITY-PLANET-R022.7` |
| Ejecta thickness by distance | [doi 10.1016/0012-821X(73)90162-3](https://doi.org/10.1016/0012-821X%2873%2990162-3) | `CITY-PLANET-R022.7` |
| Degree-day melt | [doi 10.1016/s0022-1694(03)00257-9](https://doi.org/10.1016/s0022-1694%2803%2900257-9) | `CITY-PLANET-R024.1` |
| Ice growth | [doi 10.1016/j.coldregions.2011.05.004](https://doi.org/10.1016/j.coldregions.2011.05.004) | `CITY-PLANET-R024.3` |
| Load on floating ice | [doi 10.1139/t71-018](https://doi.org/10.1139/t71-018) | `CITY-PLANET-R024.3` |
| Discrete global grids | [doi 10.1559/152304003100011090](https://doi.org/10.1559/152304003100011090) | `CITY-PLANET-R021.1` |
| Equal-area projection of a polyhedral globe | [doi 10.3138/27H7-8K88-4882-1752](https://doi.org/10.3138/27H7-8K88-4882-1752) | `CITY-PLANET-R021.1` |
| Nested detail levels for terrain | [doi 10.1145/1186562.1015799](https://doi.org/10.1145/1186562.1015799) | `CITY-PLANET-R020.4` |
| Level of detail for splat scenes | [doi 10.1145/3658160](https://doi.org/10.1145/3658160) | `CITY-PLANET-R020.4` |

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- Reviewer: independent review lane (spec-red-team), review before merge.
- R-1: Fifty-two rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 97 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Seven rollup rows (CITY-PLANET-R001/R003/R004/R005/R006/R007/R009) cited `tests/engine/planet/*.test.ts` files that do not exist (generation, colonization, terraforming, multicolony, solarSystem, spaceView, identity); the children cite the files that do ship, with `(planned)`. Marked the rollup cites `(planned)`. Closed by: CITY-PLANET-R001
- R-3: Author self-check: the level count, the brick key, the scale of a stored density, the order of folds and the undo rule were open or in conflict. Closed by: CITY-PLANET-R020.1, CITY-PLANET-R020.2, CITY-PLANET-R019.6 and CITY-PLANET-R019.4.
- R-4: Author self-check: a survey cell of 30 km could not see a dug channel. Closed by: CITY-PLANET-R016.9.
