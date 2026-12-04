# CITY-KIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-KIT-R001` | Unit | Parse `style.json`; scan `src/engine/**/*.ts` and `kit/**/*.py` for hex colour literals. | `tests/kit/style.test.ts::one_palette_source_and_no_literal_colours`: the only hex colour literals are in `style.json`; the engine palette equals the file palette entry for entry. |  |
| T-002 | `CITY-KIT-R002` | Unit | The built kit catalog. | `tests/kit/sockets.test.ts::every_building_has_a_door_socket_on_the_grid`: every `building.*` family has at least 1 `door` socket; every socket position is a multiple of 0.5 m; every `building.skyscraper-*` mid section has `stack_top` and `stack_bottom`. |  |
| T-003 | `CITY-KIT-R003` | Unit | The build report of the CI kit build. | `tests/kit/bevel.test.ts::every_object_has_its_class_bevel`: each object's recorded width and segments equal its class entry; no object with a non-zero class has 1 segment. |  |
| T-004 | `CITY-KIT-R004` | Unit | The built catalog with measured triangle counts. | `tests/kit/budgets.test.ts::every_family_lod_is_within_its_budget`: every family and LOD is at or under its cap; a fixture family over the cap fails with its name and count. |  |
| T-005 | `CITY-KIT-R005` | Unit | The built kit. | `tests/kit/lods.test.ts::every_family_has_three_levels_and_distances`: each non-interior GLB has three LOD nodes with falling triangle counts (equal only where the report marks `floor: true`) and the category distances in `extras`. |  |
| T-006 | `CITY-KIT-R006` | Unit | The built kit. | `tests/kit/ao.test.ts::every_mesh_has_baked_color_0_and_no_texture`: every mesh primitive has `COLOR_0`; every image in a GLB is a map listed in `build/kit/materials/maps.lock.json`; the engine scene has no SSAO pass. |  |
| T-007 | `CITY-KIT-R007` | Unit | The built kit and one hand-made fixture GLB. | `tests/kit/provenance.test.ts::every_glb_names_its_script_and_style`: every built GLB passes; the fixture fails with `PROVENANCE_MISSING`. |  |
| T-008 | `CITY-KIT-R008` | Integration | Two kit builds of one commit on the CI runner. | `tests/kit/reproducible.test.ts::two_builds_are_byte_identical`: every GLB has the same SHA-256 in both builds; the report state is `Passed`. |  |
| T-009 | `CITY-KIT-R009` | Unit | Parse the workflow. | `tests/package/ci.test.ts::kit_artifacts_untracked_job_exists`: the job runs the `git ls-files` command and fails on non-empty output. |  |
| T-010 | `CITY-KIT-R010` | Unit | The built kit and the engine loader in Node with the decoder. | `tests/kit/compress.test.ts::every_glb_uses_meshopt_and_loads_in_the_engine`: every GLB lists `EXT_meshopt_compression` in `extensionsRequired`; the engine loads each one. |  |
| T-011 | `CITY-KIT-R011` | Unit | The built kit and one fixture GLB with an out-of-range accessor. | `tests/kit/validator.test.ts::zero_errors_and_zero_warnings`: the kit passes; the fixture fails with the validator message. |  |
| T-012 | `CITY-KIT-R012` | Browser | The previous release golden set and the new build. | `e2e/golden.browser.ts::renders_match_the_previous_release_or_are_approved`: each render matches or is approved; a 2% change with no approval fails naming the family and camera. |  |
| T-013 | `CITY-KIT-R013` | Unit | Scan `kit/` and `scripts/` for `socket`, `9876` and `bpy.ops.wm.addon`. | `tests/kit/build.test.ts::no_build_step_opens_a_socket`: no match. |  |
| T-014 | `CITY-KIT-R014` | Unit | The fixture named by the test. | `tests/kit/catalog.test.ts::every_listed_family_is_in_the_catalog_with_its_category`: the rollup holds when every child row holds. |  |
| T-015 | `CITY-KIT-R014.1` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_1`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-016 | `CITY-KIT-R014.2` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_2`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-017 | `CITY-KIT-R014.3` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_3`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-018 | `CITY-KIT-R014.4` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_4`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-019 | `CITY-KIT-R014.5` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_5`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-020 | `CITY-KIT-R014.6` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_6`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-021 | `CITY-KIT-R014.7` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_7`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-022 | `CITY-KIT-R014.8` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_8`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-023 | `CITY-KIT-R014.9` | Unit | The built catalog. | `tests/kit/catalog.test.ts::families_r014_9`: every family id of the row is in the catalog with the row's category and passes validation. |  |
| T-024 | `CITY-KIT-R015` | Unit | Read the skill files. | `tests/kit/skill.test.ts::skill_routes_review_through_arbora`: the skill names `fleet.call` and `blender-connector`; it holds no `mcp-for-blender` command and no `opencode.json` reference; `recipes.md` has the five recipe headings, and each names its verifier row and at least one command in a fenced block. |  |
| T-025 | `CITY-KIT-R016` | Unit | The built kit. | `tests/kit/catalog.test.ts::catalog_and_lock_agree_with_the_files`: every catalog file exists with the locked digest and size; no file is unlisted. |  |
| T-026 | `CITY-KIT-R017` | Unit | The world of `CITY_WORLD_SEED` and one shore fixture footprint. | `tests/engine/worldgen/seating.test.ts::buildings_are_dry_on_the_rendered_ground_and_seated_on_plinths`: the placement height equals the rendered mesh; the shore fixture fails the dry check; every building is dry at every corner and sits on a plinth from `lowY - 0.1` m to `highY + 0.15` m. |  |
| T-027 | `CITY-KIT-R018` | Unit | The sources file (planned), a local fixture server and the tracked file list. | `tests/kit/sources.test.ts::sources_are_pinned_fetched_and_never_tracked`: the file parses; the fetcher writes once and skips the second run; a changed byte refuses `SOURCE_DIGEST_MISMATCH`; no tracked file has a mesh or `.blend` extension. |  |
| T-028 | `CITY-KIT-R019` | Integration | The tracked manifest and a temporary copy with one changed hash. | `tests/kit/sceneAssets.test.ts::check_passes_on_the_tracked_manifest_and_names_a_changed_hash`: `--check` exits 0 on the tracked manifest; the copy exits 1 naming the changed entry; `--write-hashes` restores it. |  |
| T-029 | `CITY-KIT-R020` | Unit | An empty kit directory with and without `CITY_KIT_REQUIRED=1`. | `tests/kit/kitGate.test.ts::a_required_missing_kit_fails_and_data_cases_run_without_a_kit`: the required import throws `KIT_MISSING`; otherwise `kitBuilt` is false; the data cases are not gated. |  |
| T-030 | `CITY-KIT-R021` | Unit | `.github/workflows/ci.yml`. | `tests/package/ci.test.ts::kit_suites_job_builds_the_kit_and_requires_it`: the job builds the kit before vitest, requires it, and lists every kit suite. |  |
| T-031 | `CITY-KIT-R022` | Browser | The fixture named by the test. | `e2e/golden.browser.ts::lod_chain_and_meshlets_load_in_the_engine`: the rollup holds when every child row holds. |  |
| T-032 | `CITY-KIT-R022.1` | Unit | The fixture named by the test. | `tests/kit/style.test.ts::lod_and_meshlet_knobs_are_read_once` (planned, unit): the engine and the build read equal values; a fixture with `maxTriangles` 600 refuses `BAD_ARGUMENT`. |  |
| T-033 | `CITY-KIT-R022.2` | Unit | The fixture named by the test. | `tests/kit/lods.test.ts::simplifier_meets_each_budget_with_the_lowest_error` (planned, unit): each LOD1 and LOD2 is at or under its budget; the recorded error is the first step that met it; border vertices of a road tile keep their positions. |  |
| T-034 | `CITY-KIT-R022.3` | Unit | The fixture named by the test. | `tests/kit/meshlets.test.ts::sidecar_covers_every_triangle_within_limits` (planned, unit): every LOD0 triangle appears in exactly one meshlet; no meshlet exceeds 64 vertices or 96 triangles; every bounds sphere contains its meshlet's vertices; a family under 2000 triangles has no sidecar. |  |
| T-035 | `CITY-KIT-R022.4` | Unit | The fixture named by the test. | `tests/kit/build.test.ts::steps_run_in_order` (planned, unit): the build report lists export, lod, meshlets, compress and catalog in that order for each family. |  |
| T-036 | `CITY-KIT-R022.5` | Unit | The fixture named by the test. | `tests/kit/lods.test.ts::unreachable_budget_fails_with_the_family` (planned, unit): a fixture of 50000 triangles in the `prop` category fails with `LOD_BUDGET_UNREACHED` naming it; the report state is `Failed`. |  |
| T-037 | `CITY-KIT-R022.6` | Unit | The fixture named by the test. | `tests/kit/validator.test.ts::lod_and_meshlet_sections_match_the_catalog` (planned, unit): every family with a sidecar has a matching digest; an altered sidecar refuses `KIT_DIGEST_MISMATCH`. |  |
| T-038 | `CITY-KIT-R022.7` | Browser | The fixture named by the test. | `e2e/golden.browser.ts::lod_chain_and_meshlets_load_in_the_engine` (planned, browser): visible triangles fall at each switch distance; the sidecar's meshlet count equals the catalog count. |  |
| T-039 | `CITY-KIT-R023` | Browser | The fixture named by the test. | `e2e/golden.browser.ts::material_balls_match_or_are_approved`: the rollup holds when every child row holds. |  |
| T-040 | `CITY-KIT-R023.1` | Unit | The fixture named by the test. | `tests/kit/materials.test.ts::catalog_shape_and_budget` (planned, unit): every entry has an existing `.ptex`; sizes are 512 or 1024; the catalog fits the budget; a size of 2048 refuses `BAD_ARGUMENT`. |  |
| T-041 | `CITY-KIT-R023.2` | Unit | The fixture named by the test. | `tests/kit/materials.test.ts::two_bakes_are_byte_identical` (planned, integration): two bakes of one graph give equal map digests; each map is `sizePx` square. |  |
| T-042 | `CITY-KIT-R023.3` | Unit | The fixture named by the test. | `tests/kit/materials.test.ts::bound_families_carry_three_ktx2_maps` (planned, unit): each bound GLB lists `KHR_texture_basisu` and three textures; an unbound GLB holds no image; the engine loads a bound family. |  |
| T-043 | `CITY-KIT-R023.4` | Unit | The fixture named by the test. | `tests/kit/materials.test.ts::bad_digest_missing_map_and_size_refuse` (planned, unit): a flipped archive byte refuses `MATERIAL_TOOL_DIGEST`; a fixture export without `_orm.png` refuses `MATERIAL_EXPORT_INCOMPLETE`; a 1000-pixel map refuses `MATERIAL_SIZE_MISMATCH`. |  |
| T-044 | `CITY-KIT-R023.5` | Browser | The fixture named by the test. | `e2e/golden.browser.ts::material_balls_match_or_are_approved` (planned, browser): each ball matches its reference or is approved; a changed graph with no approval fails naming the material. |  |
| T-045 | `CITY-KIT-R023.6` | Browser | The fixture named by the test. | `e2e/golden.browser.ts::textured_family_on_both_backends` (planned, browser): the two renders differ by at most 1% of pixels; neither shows the missing-texture colour. |  |
| T-046 | `CITY-KIT-R024` | Browser | The fixture named by the test. | `e2e/vfx.browser.ts::every_effect_loads_and_matches_its_frames`: the rollup holds when every child row holds. |  |
| T-047 | `CITY-KIT-R024.1` | Unit | The fixture named by the test. | `tests/kit/vfx.test.ts::catalog_shape_and_caps` (planned, unit): every entry's file and textures exist; every budget is within the caps; 3000 particles refuse `BAD_ARGUMENT`. |  |
| T-048 | `CITY-KIT-R024.2` | Unit | The fixture named by the test. | `tests/kit/vfx.test.ts::pack_copies_and_locks_every_effect` (planned, unit): each packed file's digest equals the lock; no file outside the catalog is packed. |  |
| T-049 | `CITY-KIT-R024.3` | Unit | The fixture named by the test. | `tests/kit/vfx.test.ts::missing_texture_and_overbudget_refuse` (planned, unit): a removed texture refuses `VFX_ASSET_MISSING`; a fixture measured at 2500 particles refuses `VFX_OVER_BUDGET`. |  |
| T-050 | `CITY-KIT-R024.4` | Browser | The fixture named by the test. | `e2e/vfx.browser.ts::every_effect_loads_and_matches_its_frames` (planned, browser): each effect loads with no missing resource; peaks stay within its budget; each frame matches or is approved. |  |
| T-051 | `CITY-KIT-R024.5` | Unit | The fixture named by the test. | `tests/kit/build.test.ts::effects_pack_before_the_catalog` (planned, unit): the build report lists `vfx` before `catalog`; the catalog lists every effect of `effects.json`. |  |
| T-052 | `CITY-KIT-R025` | Unit | The fixture named by the test. | `tests/kit/recipes.test.ts::validate_runs_every_recipe_verifier` (planned, unit): the report has the eight sections in order; removing the `noiseGraphs` verifier refuses `KIT_VERIFIER_MISSING`; every recipe in `recipes.md` names an existing section. |  |

## Negative and boundary cases

- A GLB over its category triangle budget at any LOD fails `kit:validate` with the family, the LOD and the measured count.
- A GLB with a glTF-Validator error or warning fails `kit:validate`.
- A golden render that differs beyond the threshold fails unless `kit/golden/approved.json` (planned) lists the new digest for that family and camera.
- A GLB without `asset.extras.arboraCity` provenance fails `kit:validate`.
- Two kit builds from one commit that differ in any byte fail the reproducibility job.
- A tracked `*.glb`, `*.gltf` or golden PNG fails the `kit-artifacts-untracked` check.
- A level that stays over budget at the largest simplification error fails with `LOD_BUDGET_UNREACHED`.
- A material export without one of its three maps fails with `MATERIAL_EXPORT_INCOMPLETE`.
- An effect over its particle or draw-call cap fails with `VFX_OVER_BUDGET`.
- A validation report without one of its eight verifier sections fails with `KIT_VERIFIER_MISSING`.

## Quality and release proof

`pnpm run kit:build` then `pnpm run kit:validate` on the CI runner with the pinned Blender. The validation report `build/kit/validation.json` lists every family with its triangle counts, validator result and golden digest. The release attaches the kit only after this job passes (`CITY-PACKAGE-R003.2`).
