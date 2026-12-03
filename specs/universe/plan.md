# CITY-UNIVERSE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

`deriveUniverse` turns one `UniverseFacts` snapshot into stars, systems, planets, moons and megastructures with pure rules. Event-driven forms (phase, heat, shipyard, elevator, colony, habitable zone) enter through the `CITY-MAPPING` catalog. The seed is a synchronous SHA-256 of the tenant IRI.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; no hashing dependency: `src/engine/universe/sha256.ts` is a pure function
- **Storage**: N/A: the engine keeps no durable state
- **Testing**: Vitest suites under `tests/engine/universe/`; one served suite under `tests/sandbox/`
- **Target Platform**: Evergreen browsers with WebGL 2
- **Project Type**: library module inside the one npm package
- **Performance Goals**: `deriveUniverse` for 200 machines, 50 tenants and 600 packs in under 10 ms
- **Constraints**: no randomness, no clock, no connector name in `src/engine/universe/`
- **Scale/Scope**: 25 rows; 6 star classes plus class U; up to 8 surface bands per planet

## Constitution Check

- R-I The engine shows; the host fetches: pass. The source composes reads; the engine holds no network code.
- R-II The city is a projection of classes: pass. Forms follow part kinds, class shares and event states.
- R-III Live and demo never mix unlabelled: pass. `R001.1` carries provenance.
- R-V Budgets are gates: pass. The derivation budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. `R005.1` names the descent machine and its edges.
- R-VIII Combat is play, never signal: pass. A degraded tenant drifts and cools; nothing is destroyed.
- R-X Demo is never a fallback: pass. A missing read shows its gap.
- R-XI The simulation is deterministic: pass. `R001.3`.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/universe/derive.ts      (new)
src/engine/universe/types.ts       (new)
src/engine/universe/stars.ts       (new)
src/engine/universe/systems.ts     (new)
src/engine/universe/planets.ts     (new)
src/engine/universe/moons.ts       (new)
src/engine/universe/seed.ts        (new)
src/engine/universe/sha256.ts      (new)
src/engine/universe/descent.ts     (new)
src/engine/universe/scenery.ts     (new)
src/engine/universe/catalog.json   (new)
tests/engine/universe/*.test.ts    (new)
```

## Phase 0: Research

No unknowns. Each read is served by the arbora rows `ARBORA-OPS-R963`, `ARBORA-OPS-R964` and `ARBORA-OPS-R965`.

## Phase 1: Design

1. **Owner.** This repository owns the forms; arbora owns the reads.
2. **Cohesion.** Star, planet and moon rules change with their own tables; the seed changes with nothing else.
3. **Dependency direction.** The universe depends on the mapping catalog and `CitySource`; nothing depends on it except the runtime.
4. **Interface depth.** `deriveUniverse` and `DescentMachine` are the two entry points.
5. **Special cases.** Unknown capacity, unknown size and unknown health each have one honest state.
6. **State.** `DescentMachine` holds the selection; everything else is derived.
7. **Environment.** No environment variable; the seed is a `MountOptions` field.

## Phase 2: Task approach

Types and derive first, then seed and SHA-256, stars, planets and moons, megastructures, then descent and scenery.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`.

## Production caller chain

`createCityRuntime` -> `deriveUniverse` -> `starClass`, `planetSeed`, `planetMoons`. `injectLive` -> `effectFor` -> the form modules of `R002.3`, `R002.4`, `R003.5`, `R004.1`, `R004.2` and `R004.4`.

## Cross-repo seams

- `ARBORA-OPS-R961`, `ARBORA-OPS-R963`, `ARBORA-OPS-R964`, `ARBORA-OPS-R965`, `ARBORA-FLEET-R088`, `ARBORA-FLEET-R090`, `ARBORA-OPS-R020.6.7`, `ARBORA-OPS-R020.4` and `ARBORA-OPS-R960` provide the data. Contract: [contracts/arbora-reads.md](contracts/arbora-reads.md).
