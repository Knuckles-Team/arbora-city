# CITY-PERF — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Chunked streaming with batched and instanced meshes keeps draw calls flat. Baked AO replaces screen-space passes. CI measures counts in software WebGL and frame time on a GPU runner.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: 120 fps (8.3 ms) at tier `medium` on integrated graphics; 300 draw calls; 1.5 million triangles
- **Constraints**: no SSAO; no main-thread world generation
- **Scale/Scope**: up to 49 loaded chunks

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.

## Project Structure

```text
src/engine/core/render3d/batching.ts (new)
src/engine/core/render3d/lod.ts      (new)
src/engine/core/render3d/tiers.ts    (new)
src/engine/core/chunks.ts            (new)
src/engine/core/worldgen.worker.ts   (new)
src/engine/core/worldgenClient.ts    (new)
src/engine/core/perf.ts              (new)
src/engine/core/budgets.ts           (moved)
e2e/perf.browser.ts, e2e/cameras.json (new)
```

## Phase 0: Research

No unknowns. `BatchedMesh` ships in the pinned `three` release.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Batching, chunks and LOD change together; tiers and HUD change with budgets.
3. **Dependency direction.** Render modules depend on the kit catalog; nothing depends on render modules but the runtime.
4. **Interface depth.** `updateChunks`, `updateLods`, `applyTier` and `samplePerf`. Caller: the frame loop.
5. **Special cases.** Every family uses the same batch, instance and LOD path.
6. **State.** none: tier steps are a pure function of measured frame time.
7. **Environment.** Environment. The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Batching and instancing first, then chunks, LOD, worker, tiers, HUD, leaks, then the CI budgets.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). `pnpm run test:e2e -- perf` runs in CI.

## Production caller chain

Frame loop -> `updateChunks` -> `batchChunk`, `instanceRepeats` -> `updateLods` -> `samplePerf` -> `checkLeaks`. `createCityRuntime` -> `startWorldgen` -> the worker.

## Cross-repo seams

none

