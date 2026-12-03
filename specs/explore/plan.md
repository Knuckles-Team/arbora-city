# CITY-EXPLORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Each loop is a small machine stepped by the simulation: discovery and scan, anomalies, mining, refining and haul. The loops read the cosmos catalog and the ship stats and write the catalogue, charts and ledger entries.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; saves go through the city save of `CITY-RUNTIME-R003.1`, and Arbora and the engine of record hold every platform fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including the iPhone 14 and Galaxy S20 mobile browsers; a 4 GB server hosts shared worlds
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: all explore steps for 64 active objects under 1 ms per frame
- **Constraints**: at most 64 active drones and 25 resident sectors on a 4 GB server; deterministic per seed
- **Scale/Scope**: 8 capabilities, about 30 rows

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. No row names a connector; play content is labelled play.
- R-III Live and demo never mix unlabelled: pass. These rows are play content; any live layer is `CITY-UNIVERSE` and `CITY-VOYAGE`.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/`.
- R-V Budgets are gates: pass. Each budget in a row names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, states and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. Pirate encounters are event records; the fight itself belongs to CITY-COMBAT.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; the game exposes player actions through `CITY-CONTROL` only.
- R-X Demo is never a fallback: pass. No row substitutes demo data for a failed live read.
- R-XI The simulation is deterministic: pass. Every generator takes a seeded PRNG and every step reads no clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/explore/discovery.ts   (new)
src/engine/explore/catalogue.ts   (new)
src/engine/explore/survey.ts      (new)
src/engine/explore/charts.ts      (new)
src/engine/explore/anomalies.ts   (new)
src/engine/explore/mining.ts      (new)
src/engine/explore/shaft.ts       (new)
src/engine/explore/miningRisks.ts (new)
src/engine/explore/refining.ts    (new)
src/engine/explore/transport.ts   (new)
e2e/explore.browser.ts            (new)
tests/engine/explore/             (new)
```

## Phase 0: Research

No unknowns. Scan time, confidence, tool rates, risk rates, recipes and prices are fixed numbers in the rows. Collapse follows a span rule that is simple enough to test with a seeded random draw.

## Phase 1: Design

1. **Owner.** This repository, `src/engine/explore/`; objects come from `CITY-COSMOS`, resources from `CITY-PLANET-R001.4`, ships from `CITY-SHIPBUILD-R009.8`.
2. **Cohesion.** Discovery, survey and charts change together; mining, refining and transport change together as the resource chain.
3. **Dependency direction.** Explore reads the catalog and stats and writes only its own records; the catalog never imports explore.
4. **Interface depth.** `DiscoveryMachine`, `finishScan`, `extract` and `settleHaul`; callers of `extract`: `src/engine/explore/mining.ts` and the drone and rover steps in `src/engine/ship/drones.ts` and `src/engine/ship/rover.ts`.
5. **Special cases.** Asteroid mining, rover mining and drone mining share one extraction routine; no branch names a tool.
6. **State.** `DiscoveryMachine`, `ScanMachine`, `AnomalyMachine`, `MiningMachine`, `RefineryMachine`, `HaulMachine`, each with named states and an edge test.
7. **Environment.** Rates and prices are row constants; no environment variable exists.

## Phase 2: Task approach

Discovery and the catalogue first, then survey, charts and anomalies, then mining, risks and refining, then transport and wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- explore`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The sim worker -> the step in `src/engine/core/sim.ts` -> `stepDiscovery` -> `stepMining`, `stepRefinery`, `stepHaul`; the atlas reads `catalogue` and `chartLayer`.

## Cross-repo seams

none
