# CITY-CHARACTER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

A `CharacterSpec` (parts, colours, morph values, name, traits) is the one source of the mayor. The creator edits it over the live world, `commitCharacter` stores it in the colony state, and `spawnMayor` builds the mesh from it. Name, trait and profile rules are plain functions over the spec.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vitest` 5, `@playwright/test` 1.64
- **Storage**: N/A: the engine keeps no durable state; the colony save of `CITY-RUNTIME-R003` holds the spec
- **Testing**: Vitest suites under `tests/engine/character/`; Playwright suite `e2e/character.browser.ts`
- **Target Platform**: Evergreen browsers with WebGL 2; iPhone 14 and Galaxy S20 class mobile browsers
- **Project Type**: library (one npm package with subpath exports)
- **Performance Goals**: a slider change re-skins the mesh within one frame; the character stays within 3000 triangles
- **Constraints**: at most 3000 triangles and 50 animation frames per clip; no network code
- **Scale/Scope**: 13 rows, 12 morph targets, 16 hair styles, 8 traits, 4 detail levels

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code.
- R-II The city is a projection of classes: pass. Parts come from catalog entries.
- R-IV Generated assets are built, never committed: pass. Character parts come from the kit build.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VII Original identity: pass. Every part comes from a kit script of this repository.
- R-VIII Combat is play: pass. Combat gear is a visual outfit only.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform.
- R-XI The simulation is deterministic: pass. Names, randomize and trait results are seeded.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/character/body.ts, face.ts, skin.ts, hair.ts   (new)
src/engine/character/preview.ts, creator.ts, commit.ts      (new)
src/engine/character/outfit.ts, names.ts, traits.ts          (new)
src/engine/character/lod.ts, persist.ts, profile.ts, portrait.ts (new)
tests/engine/character/                                      (new)
e2e/character.browser.ts                                     (new)
```

## Phase 0: Research

No unknowns. Morph-target blending, seeded syllable tables and four detail levels are standard techniques; the constants are fixed in the rows.

## Phase 1: Design

1. **Owner.** This repository; `src/engine/character/` owns the layer.
2. **Cohesion.** Body, face, skin and hair change together in the preview; names and traits change with the profile.
3. **Dependency direction.** The creator depends on the catalog and renderer; nothing depends on the character layer but the runtime, the HUD and the avatar.
4. **Interface depth.** `buildCharacter`, `commitCharacter`, `validateName` and `traitModifier`. `traitModifier` has several call sites: work, inspection, design and task systems.
5. **Special cases.** Every part uses the same slot table; NPC names use the same generator as the player's.
6. **State.** none: the spec is a value; the creator steps are a rail of panels, not a lifecycle.
7. **Environment.** The creator layout follows `CITY-HUD-R032`; no environment variable exists.

## Phase 2: Task approach

Body, face, skin and hair first, then the preview and creator overlay, clothing, names, traits and their modifiers, scale levels, persistence and profiles.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- character`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The new-game flow -> `openCreator` (`src/engine/character/creator.ts`) -> `previewCharacter` -> `commitCharacter` -> `spawnMayor`. The render loop -> `characterLod`. Work and inspection systems -> `traitModifier`.

## Cross-repo seams

none
