# CITY-PERF — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Chunked streaming with batched and instanced meshes keeps draw calls flat. Baked AO and cascaded shadows replace screen-space passes. Each pass has a budget, timed on the GPU. An 8 km seeded island streams through a worker queue, with impostors and terrain rings beyond the load radius. CI measures counts in software rendering and pass times on a GPU runner. A telemetry ring and a one-second sampler feed the HUD and one exportable report.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: 120 fps (8.3 ms) at tier `medium` on integrated graphics; 300 draw calls; 1.5 million triangles
- **Constraints**: no SSAO; no main-thread world generation
- **Scale/Scope**: 1024 island chunks, up to 49 loaded; impostors to 3000 m

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Terrain is a pure function of seed and chunk.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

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
src/engine/core/render3d/shadows.ts  (new)
src/engine/core/render3d/impostors.ts (new)
src/engine/core/render3d/terrainRings.ts (new)
src/engine/core/passTimer.ts         (new)
src/engine/core/gpuTimer.ts          (new)
src/engine/core/frameCapture.ts      (new)
src/engine/core/debug.ts             (new)
src/engine/core/terrain.ts           (new)
src/engine/core/genQueue.ts          (new)
e2e/perf.browser.ts, e2e/cameras.json (new)
src/engine/perf/telemetry.ts     (new)
src/engine/perf/activity.ts      (new)
src/engine/perf/report.ts        (new)
src/engine/core/governor.ts, gpuCensus.ts   (new, R019)
scripts/perf-planet.mjs, perf-scene.mjs, perf-water.mjs   (new, R017 to R019)
.github/workflows/perf-gpu.yml   (new, R019.9)
```

## Phase 0: Research

No unknowns. `BatchedMesh`, cascaded shadow nodes and timestamp queries ship in the pinned `three` release. The pass budgets, cascade distances and memory budgets are starting defaults; a measurement on the integrated-graphics reference replaces them.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Batching, chunks and LOD change together; tiers and HUD change with budgets.
3. **Dependency direction.** Render modules depend on the kit catalog; nothing depends on render modules but the runtime.
4. **Interface depth.** `updateChunks`, `updateLods`, `applyTier`, `samplePerf`, `passTimer`, `gpuTimer.resolve` and `generateTerrainChunk`. Callers: the frame loop and the render loop; `generateTerrainChunk` has two call sites, the generation worker and `heightAt` in `src/engine/physics/world.ts`, which samples the same terrain for collision.
5. **Special cases.** Every family uses the same batch, instance and LOD path.
6. **State.** The machines `quality-governor` and `planet-availability` of the [data model](data-model.md). The tier steps of the city are a pure function of measured frame time.
7. **Environment.** The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Batching and instancing first, then chunks, LOD, worker, tiers, HUD, leaks, then the CI budgets. Then island terrain and the queue, pass timing and shadows, memory budgets, impostors and rings, then debug tooling. Telemetry follows the HUD: the frame ring first, then the slow sampler, the activity log and the report. The planet frame budgets and their bench (`CITY-PERF-R017`) follow the splat renderer rows of `CITY-RENDER-R019`. The share table, the timing method and the memory table of `CITY-PERF-R019` come before the systems that use them; the scenes, the governor and the GPU gate follow. The water family budgets and their bench (`CITY-PERF-R018`) follow the hydrology survey and the transient window of `CITY-PLANET-R016`.

**Overrun honesty (`CITY-PERF-R021`).** The record path is the frame loop -> `build/bench/CITY-PERF-R021.json` -> the report of `CITY-PERF-R013.4`. The record is written per scene and per device class: the frame p95 against the share, the VRAM census against `CITY-PERF-R017.4` and the governor steps of `CITY-PERF-R019.2`. The record never softens a measured number. The state machine of one record is `Running` to `Recorded`, and `Recorded` to `Reported` when the maintainer report reads it.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). `pnpm run test:e2e -- perf` runs in CI; `pass_budgets_on_gpu` runs on the GPU runner.

## Production caller chain

Frame loop -> `updateChunks` (`src/engine/core/chunks.ts`) -> `genQueue.request` -> the world-generation worker -> `generateTerrainChunk`; then `batchChunk`, `instanceRepeats`, `impostors.update`, `terrainRings.update` -> `updateLods` -> `samplePerf` -> `checkLeaks` and `checkMemory`. `startRenderHost` -> the render loop -> `passTimer` -> `gpuTimer.resolve` -> `applyTier`. `createCityRuntime` -> `startWorldgen` -> the worker.

## Cross-repo seams

none
