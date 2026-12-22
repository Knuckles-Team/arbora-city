# CITY-ECOLOGY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One pure placement function gives the plants of a cell from the seed, the ground and the log. Views, physics, fire and animals read that list. Detail follows the size on screen in four forms. Wildfire and populations are cell automata in the simulation tick.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; WGSL through the node materials of the scene library
- **Primary Dependencies**: `three` 0.186 (peer); no new dependency
- **Storage**: `plant` entries in the planet edit log; stand states and animal counts in the city save
- **Testing**: Vitest suites under `tests/engine/ecology/`; Playwright suite `e2e/ecology.browser.ts` (new); scenes `vista`, `wildfire` and `fauna` of the GPU bench
- **Target Platform**: the device classes of `CITY-PERF-R019.7`; the session server runs the simulation parts without a GPU
- **Project Type**: library (one npm package)
- **Performance Goals**: 1 million visible plants in at most 3 ms p95; ecology step at most 3 ms p95; fauna at most 0.5 ms p95
- **Constraints**: deterministic step; no stored list of untouched plants; no name-keyed branch; no network code
- **Scale/Scope**: 60 or more plant species; 512 land animals and 2048 birds and fish as bodies; 65536 active fire cells

## Constitution Check

- R-I The engine shows; the host fetches: pass. Entries leave through the injected source only.
- R-II The city is a projection of classes: pass. Species, layers and fuels are catalog records.
- R-III Live and demo never mix unlabelled: pass. Plants and animals carry no platform data and are listed as scenery.
- R-IV Generated assets are built, never committed: pass. Meshes and impostors are built at run time.
- R-V Budgets are gates: pass. Three bench scenes gate the plant, fire and animal passes.
- R-VI Every lifecycle is an explicit machine: pass. `plant`, `fire-cell` and `animal` have edge tables.
- R-VII Original identity: pass. The grammars and tints are this project's own.
- R-VIII Combat is play, never signal: pass. Fire and animal damage act on play bodies only.
- R-IX The city never decides; Arbora authorizes: pass. Plant entries run under the confirmed grant of the planet log.
- R-X Demo is never a fallback: pass. No row reads live data.
- R-XI The simulation is deterministic: pass. All chances come from seeded streams of the cell and the tick.
- R-XII A world has one authoritative server, and it fails small: pass. The world authority steps fire and animals; a missing species is replaced and reported.
- R-XIII Upstream engines stay behind seams: pass. Falling trees use the physics adapter and herds the navigation adapter.

## Project Structure

```text
src/engine/ecology/index.ts                                        (new, R001.7, R005.4, R008)
src/engine/ecology/site.ts, placement.ts, succession.ts            (new, R001)
src/engine/ecology/species.ts, grammar.ts, plant.ts, season.ts, plantMaterial.ts   (new, R002, R009)
src/engine/ecology/plantView.ts, canopy.ts                         (new, R003)
src/engine/ecology/plantWind.ts, pressMap.ts                       (new, R004)
src/engine/ecology/harvest.ts, plantLog.ts                         (new, R005)
src/engine/ecology/fuel.ts, wildfire.ts, fireView.ts               (new, R006)
src/engine/ecology/population.ts, groups.ts, fish.ts, animal.ts, faunaView.ts      (new, R007)
tests/engine/ecology/, e2e/ecology.browser.ts                      (new)
```

## Phase 0: Research

The techniques, their sources and the decisions are in [research.md](research.md).

## Phase 1: Design

1. **Owner.** This repository, in `src/engine/ecology/`. CITY-PLANET owns the ground and the climate, CITY-RENDER the volumes and the light.
2. **Cohesion.** Placement, stage and log entries change together. Fuel, fire and regrowth change together. Counts, groups and animal states change together.
3. **Dependency direction.** Ecology reads planet facts and never writes them. The planet edit path calls `replantBricks` through a registered listener, so no planet module imports ecology.
4. **Interface depth.** `placePlants` has four call sites: the view, the physics, the fire and the populations. `applyPlantEntry` has three: the harvest, the fire and the load. `stageOf` has two: the placement and the regrowth. `fadeForms` has two: the plants and the animals.
5. **Special cases.** A world without life has an empty catalog result, so no branch asks for the kind of world.
6. **State.** The machines `plant`, `fire-cell` and `animal`. An untouched plant has no stored state.
7. **Environment.** Quality classes and world rules are configuration. No environment variable changes a row.

## Phase 2: Task approach

Species and site facts first, then placement, then the forms and the plant pass, then wind, then the log entries with harvest, then fuel and fire, then the animals, then wiring and the browser proofs.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint` (with the `simDeterminism` block), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- ecology`, `pipelines-hook spec-standard`. The scenes `vista`, `wildfire` and `fauna` run on the GPU runner of `CITY-PERF-R019.9`.

## Production caller chain

Generation: `stepPlanet` -> `placePlants` in the generation workers. Tick: `step` (`src/engine/runtime/step.ts:223`) -> `ecologySystem` -> `stepFuel`, `stepWildfire`, `stepPopulations`, `stepGroups`. Frame: `createCityRuntime` (`src/engine/core/runtime.ts:296`) -> `frameSplatPlanet` -> `drawPlants`, `drawWildfire`, `drawFauna`. Player: `PlayerAction` -> `fellTree`, `plantSeed` -> `proposeEdit` -> the planet log.

## Cross-repo seams

none
