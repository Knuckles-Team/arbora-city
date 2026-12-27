# CITY-KIT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`kit/build.py` runs inside headless Blender and imports each stage module. Compression and validation run in Node after the build. Golden renders run in the browser suite.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer` (compression, simplifier, clusterizer), `gltf-validator`, `pixelmatch`; pinned tools: Blender 4.5.3, Material Maker 1.8, KTX-Software `toktx`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: full kit build under 30 minutes on the CI runner
- **Constraints**: no committed GLB; no add-on socket in any build step
- **Scale/Scope**: about 250 families over 9 groups

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No family models a weapon.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Kit outputs are seeded build artifacts.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
kit/style/style.json        (new)
kit/style.py, kitlib.py, export.py, catalog.py, validate.py (new)
kit/build.py                (new)
kit/stage*.py               (moved, gain build functions)
kit/families.json           (new)
kit/blender.lock.json       (new)
kit/compress.mjs            (new)
kit/lod.mjs, meshlets.mjs, materials.mjs
kit/materials/*.ptex, materials.json (new, committed graphs)
kit/material-maker.lock.json, ktx.lock.json
scripts/kit-materials.mjs   (new)
kit/golden/cameras.json, approved.json (new)
scripts/kit-build.mjs       (new)
src/engine/kit/style.ts, sockets.ts, load.ts (new)
skills/arbora-city-kit/     (new)
```

## Phase 0: Research

Unknown: whether the pinned material tool renders without a GPU. It does not; the measurements are in [research.md](research.md), and `R023.2` pins the baked maps as sources. The pinned Blender version, the compression library and the validator are recorded in the rows.

## Phase 1: Design

1. **Owner.** This repository owns the kit; the blender connector owns review tools.
2. **Cohesion.** Style and stage modules change together; gates change with budgets.
3. **Dependency direction.** The build depends on the style; the engine depends on the catalog; nothing depends on a live Blender.
4. **Interface depth.** `kit:build` and `kit:validate` are the two commands. Callers: developers and CI.
5. **Special cases.** Every family uses the same bevel, LOD, AO and export path; no family has its own exporter.
6. **State.** `KitBuildMachine` (`R008`): `Pending` to `Building`, `Building` to `Validating` or `Failed`, `Validating` to `Passed` or `Failed`.
7. **Environment.** Environment. The Blender cache directory is a command flag with the default `.cache/blender`. No environment variable exists.

**Grown materials (`CITY-KIT-R026`).** The live path is `pnpm run kit:build` -> `growMaterials` -> the growth engine in `planet-engine/src/grow/` -> the encoder of `CITY-KIT-R023.3` -> `MaterialStream` -> `materialFor`. The order is recipe model, engine, the four generators, the build step, the comparison, the fit, the first set, loading in two steps, the proof. The trial on the device comes last and holds nothing up. The state machine of one streamed material is `Tail` to `Loading`, `Loading` to `Full` or `Failed`, `Failed` to `Loading`, and `Full` to `Tail`.

**Generated, cleaned and imported assets (`CITY-KIT-R027` to `CITY-KIT-R029`).** The generation path is `pnpm run kit:generate` -> the pinned generator -> `kit/validate.py::check_provenance` -> the catalogue. The cleanup stage sits between the stage modules and `kit/compress.mjs` inside `kit/build.py`, and a mesh within its budget passes through unchanged. The import path is `pnpm run kit:import` -> the manifest check -> the catalogue of `CITY-KIT-R014`. The state machine of one generated asset is `Requested` to `Generating`, `Generating` to `Cleaning` or `Failed`, `Cleaning` to `Validating` or `Failed`, and `Validating` to `Passed` or `Failed`.

## Phase 2: Task approach

Style first, then the kit library helpers, the build driver, the gates and the families by group.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). The kit job runs `pnpm run kit:build` and `pnpm run kit:validate`.

## Production caller chain

`pnpm run kit:build` -> `scripts/kit-build.mjs` -> `blender --background --python kit/build.py` -> stage modules -> `kit/export.py` -> `kit/compress.mjs`. `pnpm run kit:validate` -> `kit/validate.py` -> `gltf-validator`; `e2e/golden.browser.ts`. Obsolete paths deleted: the socket drivers of `CITY-PACKAGE-R002.4`.

## Cross-repo seams

- `CONN-BLENDER-CONNECTOR-CONTENT-R008` provides the review functionality that `R013` and `R015` consume. Contract: [contracts/blender-review.md](contracts/blender-review.md).
