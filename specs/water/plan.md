# CITY-WATER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One node material draws every water body. `updateWaves` feeds it a wind-driven wave set, `oceanMaterial` gives depth colour and glint, rivers and lakes are built from the planet drainage, and the shore pass adds foam and tide. The underwater pass adds fog, caustics and the surface window. Reflection reads the one probe and refraction reads the opaque scene on mid and high tiers. A budget module bounds draws and cost. Play rules for zones, buoyancy and drowning read the same surface height.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer) with `three/webgpu` and `three/tsl`; dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: lake state and tide derive from the seed and the world clock; the swimming state serializes with the player (CITY-RUNTIME-R003.1)
- **Testing**: Vitest suites under `tests/engine/water/`, `tests/engine/physics/water.test.ts` and `tests/game/hazards/`; Playwright scenarios in `e2e/water.browser.ts`
- **Target Platform**: Evergreen browsers with WebGPU or WebGL2, including iPhone 14 and Galaxy S20 class mobile browsers
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: water pass at most 0.8 ms and 4 draw calls on the reference touch profile; node graph at most 100 instructions
- **Constraints**: no raw shader material; no planar or screen-space reflection; wave heights seen by physics never change with the tier; no terrain change from shore erosion
- **Scale/Scope**: 4 waves, 4 water body kinds, 3 tiers, up to 120 lakes in view, 10 m maximum zone depth

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Water bodies come from planet drainage and basins, never from names.
- R-III Live and demo never mix unlabelled: pass. No row reads live data.
- R-IV Generated assets are built, never committed: pass. The caustics texture is baked at load time.
- R-V Budgets are gates: pass. `R007.1` binds the pass to `CITY-PERF-R010.1`.
- R-VI Every lifecycle is an explicit machine: pass. Lake state is derived from climate (liquid, ice, dry) with no stored flag, and the drowning state follows the existing hazard manager.
- R-VII Original identity: pass. Colours and thresholds are this platform's own values.
- R-VIII Combat is play, never signal: pass. Drowning (`R008.3`) harms only the player character, and a difficulty setting can turn it off.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-X Demo is never a fallback: pass. A missing tier feature drops to a plainer water look, never to demo data.
- R-XI The simulation is deterministic: pass. Tide and lake state derive from the seed and the clock, and no row reads an unseeded random value.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/water/waves.ts, ocean.ts, rivers.ts, lakes.ts, shore.ts, tide.ts   (new)
src/engine/water/caustics.ts, underwater.ts, waterfall.ts, reflection.ts      (new)
src/engine/water/budget.ts, surface.ts                                       (new)
src/engine/physics/water.ts                                                  (new)
src/game/hazards/water/water.ts                                              (existing)
src/engine/core/waves.ts                                                     (existing, CITY-RENDER-R002.4)
tests/engine/water/, tests/engine/physics/water.test.ts                       (new)
e2e/water.browser.ts                                                         (new)
```

## Phase 0: Research

No unknowns. The wave amplitude table, depth colour ramp, visibility table and budget numbers are starting defaults; a measurement on the reference touch profile replaces them. The pinned `three` release supplies node materials for both backends, so water needs no shader language of its own.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/water/` owns water presentation and `src/game/hazards/water/` owns the play rules. Drainage and sea level stay with CITY-PLANET.
2. **Cohesion.** Waves, ocean and shore change with the wind. Rivers and lakes change with the drainage. Caustics and underwater fog change with the camera state. Swimming rules change for play reasons and stay apart.
3. **Dependency direction.** Water modules read planet data, the probe, the wind and the clock. No planet or render module imports a water module except the tile builder and the frame loop.
4. **Interface depth.** `updateWaves`, `oceanMaterial`, `buildRiverRibbons`, `drawWater`, `surfaceHeight`. `waveHeight` has two call sites: `src/engine/water/waves.ts` and `src/engine/physics/boat.ts`. `surfaceHeight` has two: `src/engine/physics/water.ts` and `src/game/hazards/water/water.ts`. Other helpers use concrete code with one caller.
5. **Special cases.** A body with no water, no moon or no atmosphere returns zero or an empty set through the same code path, so no branch names a planet.
6. **State.** Water state derives from the seed, the clock and the climate. The drowning state is the existing hazard record. No new flag or timer is stored.
7. **Environment.** Tier gates and the budget are configuration of the render host; no environment variable changes a row.

## Phase 2: Task approach

Waves first, then the ocean material, then rivers, lakes, shore and tide, then the underwater view, then reflection and refraction, then the budget, and last the play rules and the browser proofs.

## Complexity Tracking

- R-VIII needs no exception since constitution 1.2.0: drowning (`R008.3`) is a play hazard on the player character with a difficulty switch.

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the `nodeMaterialsOnly` block), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- --project=webgpu --project=webgl2 water`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). The water pass budget is 0.8 ms and 4 draw calls on the reference touch profile.

## Production caller chain

`createCityRuntime` (`src/engine/core/runtime.ts`) -> `startRenderHost` -> `buildScene` (`src/engine/render/scene.ts`) -> `oceanMaterial` -> each frame `frameEnvironment` -> `updateWaves`, `drawWater`, `cameraSubmerged`. Tiles: `buildSurfaceTile` (`src/engine/render3d/space.ts`) -> `buildRiverRibbons`, `buildLake`, `shoreFoam`, `causticsPass`. Play: `stepSimulation` (`src/engine/core/sim.ts`) -> `tideLevel`, `WaterHazardManager.tick`, `stepPhysics` -> `applyBuoyancy`.

## Cross-repo seams

none
