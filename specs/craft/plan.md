# CITY-CRAFT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Pieces, recipes and items are data. One build dispatcher runs every placement and edit, one inventory store serves every item system, and one step ticks load, utilities and craft jobs.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: state saves with the city save of `CITY-RUNTIME-R003.1`; the engine keeps no other durable state
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including a phone browser on an iPhone 14 and a Galaxy S20; an optional server within a 4 GB budget
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: a 500-piece structure places, validates its load and ticks its utilities in 4 ms or less per frame on the phone profile; the inventory menu opens in 16 ms or less
- **Constraints**: no tile grid addresses a piece; every random draw is seeded; no network code in `src/engine/craft/`
- **Scale/Scope**: 5 rollups; about 50 rows; 9 piece families; 7 equipment slots; 40 inventory slots

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Play rows add game content and no name-keyed branch.
- R-III Live and demo never mix unlabelled: pass. Play state carries the provenance of its save and is labelled as play.
- R-IV Generated assets are built, never committed: pass. Rows commit data and code, not built assets.
- R-V Budgets are gates: pass. Each budget names its test in the performance spec.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every piece, item and recipe is original content of this repository.
- R-VIII Combat is play, never signal: pass for the harness city. Play rows act only on fictional game entities, are labelled as play and never act on an Arbora entity.
- R-IX The city never decides; Arbora authorizes: pass. Every write enters through the control verbs and the host-provided source.
- R-X Demo is never a fallback: pass. No row changes the source.
- R-XI The simulation is deterministic: pass. Every random draw uses the seeded generator and every clock is the simulation clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/craft/pieces.json       (new)
src/engine/craft/pieces.ts         (new)
src/engine/craft/place.ts          (new)
src/engine/craft/transform.ts      (new)
src/engine/craft/buildAction.ts    (new)
src/engine/craft/structure.ts      (new)
src/engine/craft/utility.ts        (new)
src/engine/craft/recipes.json      (new)
src/engine/craft/recipes.ts        (new)
src/engine/craft/engine.ts         (new)
src/engine/craft/inventory.ts      (new)
src/engine/craft/equipment.ts      (new)
src/engine/craft/step.ts           (new)
tests/engine/craft/                (new)
e2e/craft.browser.ts               (new)
e2e/crafting.browser.ts            (new)
e2e/items.browser.ts               (new)
```

## Phase 0: Research

No unknowns.

## Phase 1: Design

1. **Owner.** This repository, `src/engine/craft/`.
2. **Cohesion.** Pieces and recipes change together with the catalog; the dispatcher changes with the tools; the item systems change with the store.
3. **Dependency direction.** Crafting depends on the inventory and the catalog; the structure code depends on the catalog; the avatar and the control verbs depend on the dispatcher. Nothing points back at them.
4. **Interface depth.** `buildAction` for builds and `inventory` for items. Callers: the avatar controller and the control verbs.
5. **Special cases.** Every piece family is one catalog entry shape; every item action is one store call; every build tool is one dispatcher call.
6. **State.** A craft job is `CraftJob` (`CITY-CRAFT-R004.4`); a trade is a session machine (`CITY-CRAFT-R005.6`); build history is a list of actions.
7. **Environment.** Environment. The host injects the transport; tier, seed and tick rate are `MountOptions` fields with stated defaults. No environment variable exists.

## Phase 2: Task approach

Catalog first, then placement and editing, structure and utilities, recipes and jobs, and last the item systems that read the inventory store.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

`CITY-AVATAR` build input -> `buildAction` -> `placePiece` -> `validateSupport`; the crafting menu -> `startCraft` -> `stepCraft` -> `advanceProgress`; the inventory menu -> `addItem`.

## Cross-repo seams

none
