# CITY-PACKAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-PACKAGE-R001` | Unit | The fixture named by the test. | `tests/package/exports.test.ts::every_subpath_resolves_after_build`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-PACKAGE-R001.1` | Integration | `pnpm pack` of a built tree, installed into a temporary directory with `three`. | `tests/package/exports.test.ts::every_subpath_resolves_after_build`: each of the seven subpaths resolves from the installed tarball; an eighth subpath such as `arbora-city/engine/core/sim` refuses with `ERR_PACKAGE_PATH_NOT_EXPORTED`. |  |
| T-003 | `CITY-PACKAGE-R001.2` | Integration | A clean `pnpm run build`. | `tests/package/build.test.ts::engine_bundle_externalizes_three_and_embed_bundles_it`: `dist/engine/index.js` imports `three` as a bare specifier; `dist/embed/arbora-city.js` holds no bare `three` import and no second chunk file. |  |
| T-004 | `CITY-PACKAGE-R001.3` | Unit | ESLint `Linter` API over four fixture sources with `fetch`, `new WebSocket`, `import React` and a clean module. | `tests/package/lint.test.ts::network_globals_are_refused_in_engine_and_source`: the first three fixtures report one error each under `src/engine/`; the same text under `src/bin/` reports none; the clean module reports none. |  |
| T-005 | `CITY-PACKAGE-R001.4` | Integration | jsdom container, the demo source, a stub WebGL context that refuses, then a headless WebGL context in the browser suite. | `tests/engine/mount.test.ts::mount_runs_with_demo_source_and_dispose_releases_gpu_resources`: the refused context mounts the 2D renderer; `dispose()` leaves `renderer.info.memory.geometries` and `.textures` at 0 and no pending animation frame. |  |
| T-006 | `CITY-PACKAGE-R001.5` | Browser | The built `dist/embed/` served on a loopback port; one run with no host, one with a stub transport injected before load, one with the event after 500 ms. | `e2e/embed.browser.ts::embed_page_boots_demo_without_host_and_live_with_injected_transport`: the first run shows the `DEMO` badge after 2000 ms; the second and third call the stub transport with `fleet.catalog.list` and show the `LIVE` badge. |  |
| T-007 | `CITY-PACKAGE-R001.6` | Unit | Parse `.github/workflows/ci.yml` and `.config/pre-commit.yaml` as YAML. | `tests/package/ci.test.ts::ci_runs_every_gate_job`: the workflow calls the shared npm lane with the four gate inputs set and defines the `e2e`, `kit` and `kit-artifacts-untracked` jobs; the pre-commit file lists the six hooks. |  |
| T-008 | `CITY-PACKAGE-R002` | Unit | The fixture named by the test. | `tests/package/extraction.test.ts::moved_files_exist_and_no_glb_is_tracked`: the rollup holds when every child row holds. |  |
| T-009 | `CITY-PACKAGE-R002.1` | Integration | The merged tree. | `tests/package/extraction.test.ts::moved_files_exist_and_no_glb_is_tracked`: `src/engine/core/sim.ts`, `src/engine/scene3d/roads.ts`, `tests/engine/sim.test.ts` and `kit/kitlib.py` exist, and the moved world spec exists under the world directory; `git ls-files '*.glb'` is empty; `git log --follow src/engine/core/sim.ts` reaches a commit older than the merge. |  |
| T-010 | `CITY-PACKAGE-R002.2` | Unit | Scan every `.ts` file under `src/` and `tests/` for import specifiers. | `tests/package/extraction.test.ts::engine_imports_resolve_inside_the_package`: no specifier starts with `@/`; no specifier names `react`; `pnpm run typecheck` exits 0. |  |
| T-011 | `CITY-PACKAGE-R002.3` | Unit | Parse `.config/spec-aliases.toml` and every `specs/*/requirements.md`. | `tests/package/specs.test.ts::superseded_overstory_rows_alias_to_their_owner`: each superseded ID in the plan table has an exact alias whose target is an active row; no `OVERSTORY-CITY-` ID remains in `specs/`; `pipelines-hook spec-standard` exits 0. |  |
| T-012 | `CITY-PACKAGE-R002.4` | Unit | List tracked files. | `tests/package/extraction.test.ts::no_interactive_kit_driver_remains`: none of the four files is tracked; `kit/build.py` is tracked. |  |
| T-013 | `CITY-PACKAGE-R003` | Unit | The fixture named by the test. | `tests/package/release.test.ts::release_workflow_calls_the_shared_npm_lane_on_tags_only`: the rollup holds when every child row holds. |  |
| T-014 | `CITY-PACKAGE-R003.1` | Unit | Parse `.github/workflows/release.yml` and `.bumpversion.cfg`. | `tests/package/release.test.ts::release_workflow_calls_the_shared_npm_lane_on_tags_only`: the trigger is `push: tags: ['v*']` only; the lane input `publish` is true; `.bumpversion.cfg` names `package.json`. |  |
| T-015 | `CITY-PACKAGE-R003.2` | Integration | Two `pack-kit.mjs` runs over one fixture `build/kit/` tree, 2 seconds apart. | `tests/package/kitArtifact.test.ts::pack_is_byte_reproducible_and_kit_json_matches`: both tarballs have the same SHA-256; `dist/kit.json` `sha256` and `bytes` equal the tarball's. |  |
| T-016 | `CITY-PACKAGE-R003.3` | Unit | A fixture tarball, one copy with a flipped byte in the archive, one with a flipped byte in a member file. | `tests/package/fetchKit.test.ts::refuses_a_tampered_tarball_and_a_tampered_file`: the clean tarball exits 0 with every file present; both tampered copies exit 3 and leave no output directory. |  |

## Negative and boundary cases

- An import of `@knuckles-team/arbora-city/engine` from a host with no `three` installed fails at install time with the unmet peer dependency, never at run time.
- A `fetch`, `WebSocket`, `EventSource` or `XMLHttpRequest` reference in `src/engine/` or `src/source/` fails `pnpm run lint`.
- The extraction refuses to finish while `git ls-files '*.glb'` lists any file.
- `arbora-city-kit` exits 3 on a tarball digest mismatch and on a file digest mismatch, and leaves no partial output directory.
- `arbora-city-kit` exits 4 when the download fails, and writes nothing.
- The release workflow publishes nothing for a tag whose commit has no green CI run.

## Quality and release proof

`pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, `pnpm run test:e2e` and `pipelines-hook spec-standard` pass on the commit. The release proof is the npm provenance statement of the published version and the GitHub release that holds the kit tarball and `assets.lock.json`.

