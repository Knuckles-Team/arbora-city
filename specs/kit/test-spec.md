# CITY-KIT — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-KIT-R001` | Unit | Parse `style.json`; scan `src/engine/**/*.ts` and `kit/**/*.py` for hex colour literals. | `tests/kit/style.test.ts::one_palette_source_and_no_literal_colours`: the only hex colour literals are in `style.json`; the engine palette equals the file palette entry for entry. |  |
| T-002 | `CITY-KIT-R002` | Unit | The built kit catalog. | `tests/kit/sockets.test.ts::every_building_has_a_door_socket_on_the_grid`: every `building.*` family has at least 1 `door` socket; every socket position is a multiple of 0.5 m; every `tower.*` mid section has `stack_top` and `stack_bottom`. |  |
| T-003 | `CITY-KIT-R003` | Unit | The build report of the CI kit build. | `tests/kit/bevel.test.ts::every_object_has_its_class_bevel`: each object's recorded width and segments equal its class entry; no object with a non-zero class has 1 segment. |  |
| T-004 | `CITY-KIT-R004` | Unit | The built catalog with measured triangle counts. | `tests/kit/budgets.test.ts::every_family_lod_is_within_its_budget`: every family and LOD is at or under its cap; a fixture family over the cap fails with its name and count. |  |
| T-005 | `CITY-KIT-R005` | Unit | The built kit. | `tests/kit/lods.test.ts::every_family_has_three_levels_and_distances`: each non-interior GLB has three LOD nodes with falling triangle counts and the category distances in `extras`. |  |
| T-006 | `CITY-KIT-R006` | Unit | The built kit. | `tests/kit/ao.test.ts::every_mesh_has_baked_color_0_and_no_texture`: every mesh primitive has `COLOR_0`; no GLB holds an image; the engine scene has no SSAO pass. |  |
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
| T-024 | `CITY-KIT-R015` | Unit | Read the skill files. | `tests/kit/skill.test.ts::skill_routes_review_through_arbora`: the skill names `fleet.call` and `blender-connector`; it holds no `mcp-for-blender` command and no `opencode.json` reference. |  |
| T-025 | `CITY-KIT-R016` | Unit | The built kit. | `tests/kit/catalog.test.ts::catalog_and_lock_agree_with_the_files`: every catalog file exists with the locked digest and size; no file is unlisted. |  |
| T-026 | `CITY-KIT-R017` | Unit | The world of `CITY_WORLD_SEED` and one shore fixture footprint. | `tests/engine/worldgen/seating.test.ts::buildings_are_dry_on_the_rendered_ground_and_seated_on_plinths`: the placement height equals the rendered mesh; the shore fixture fails the dry check; every building is dry at every corner and sits on a plinth from `lowY - 0.1` m to `highY + 0.15` m. |  |
| T-027 | `CITY-KIT-R018` | Unit | The sources file (planned), a local fixture server and the tracked file list. | `tests/kit/sources.test.ts::sources_are_pinned_fetched_and_never_tracked`: the file parses; the fetcher writes once and skips the second run; a changed byte refuses `SOURCE_DIGEST_MISMATCH`; no tracked file has a mesh or `.blend` extension. |  |
| T-028 | `CITY-KIT-R019` | Integration | The tracked manifest and a temporary copy with one changed hash. | `tests/kit/sceneAssets.test.ts::check_passes_on_the_tracked_manifest_and_names_a_changed_hash`: `--check` exits 0 on the tracked manifest; the copy exits 1 naming the changed entry; `--write-hashes` restores it. |  |
| T-029 | `CITY-KIT-R020` | Unit | An empty kit directory with and without `CITY_KIT_REQUIRED=1`. | `tests/kit/kitGate.test.ts::a_required_missing_kit_fails_and_data_cases_run_without_a_kit`: the required import throws `KIT_MISSING`; otherwise `kitBuilt` is false; the data cases are not gated. |  |
| T-030 | `CITY-KIT-R021` | Unit | `.github/workflows/ci.yml`. | `tests/package/ci.test.ts::kit_suites_job_builds_the_kit_and_requires_it`: the job builds the kit before vitest, requires it, and lists every kit suite. |  |

## Negative and boundary cases

- A GLB over its category triangle budget at any LOD fails `kit:validate` with the family, the LOD and the measured count.
- A GLB with a glTF-Validator error or warning fails `kit:validate`.
- A golden render that differs beyond the threshold fails unless `kit/golden/approved.json` (planned) lists the new digest for that family and camera.
- A GLB without `asset.extras.arboraCity` provenance fails `kit:validate`.
- Two kit builds from one commit that differ in any byte fail the reproducibility job.
- A tracked `*.glb`, `*.gltf` or golden PNG fails the `kit-artifacts-untracked` check.

## Quality and release proof

`pnpm run kit:build` then `pnpm run kit:validate` on the CI runner with the pinned Blender. The validation report `build/kit/validation.json` lists every family with its triangle counts, validator result and golden digest. The release attaches the kit only after this job passes (`CITY-PACKAGE-R003.2`).

