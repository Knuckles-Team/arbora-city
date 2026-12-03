# CITY-INTERIORS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Templates are data. `generateInterior` lays out rooms from a template and seed; `renderInterior` applies the cutaway.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: generate and render an interior under 50 ms
- **Constraints**: no secret value on any prop
- **Scale/Scope**: 14 templates

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. Interior props show data and write nothing.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Interiors generate from the seed and the building id.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
kit/stage07_interiors.py           (moved)
src/engine/interiors/templates.json (new)
src/engine/interiors/templates.ts  (new)
src/engine/interiors/generate.ts   (new)
src/engine/interiors/render.ts     (new)
src/engine/interiors/nav.ts        (kept work in progress)
src/engine/interiors/data.ts       (new)
src/engine/interiors/entry.ts      (new)
src/engine/interiors/doors.ts      (new)
src/game/buildings/doors/          (kept: close, lock, unlock, jam, destroy, autoclose, sound; new: open)
src/game/buildings/interiors/      (kept: rooms, furniture, navigate; new: interact, lighting, npcs, visibility)
src/game/buildings/stairs/         (kept)
src/game/buildings/interior-types.ts (kept)
```

## Phase 0: Research

No unknowns.

## Phase 1: Design

1. **Owner.** This repository.
2. **Cohesion.** Templates and the kit change together; look rules change with the renderer.
3. **Dependency direction.** Interiors depend on the kit catalog and `CitySource`; the avatar depends on the entry machine.
4. **Interface depth.** `enterBuilding`. Caller: the avatar controller.
5. **Special cases.** Every template uses one generator and one renderer.
6. **State.** `InteriorEntryMachine` (`R007`).
7. **Environment.** Environment. The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Kit pieces first, then templates, generation, look rules, navigation, entry and data props.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`avatar.send(EnterBuilding)` -> `entry.transition` -> `generateInterior` -> `generateRooms` -> `furnishRoom` -> `lightInteriorRoom` -> `renderInterior` -> `bindInteriorData`; the door verb -> `openDoor` -> `interiorNav.resolve`.

## Cross-repo seams

none

