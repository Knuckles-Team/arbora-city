# GAME-RENDERING-FX — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rendering effects system manages post-processing effects. The system handles bloom, motion blur, depth of field, color grading, vignette, and chromatic aberration.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine. World system.
- **Storage**: In-memory effect state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Rendering subsystem.
- **Performance Goals**: Effect render within one frame.
- **Constraints**: Post-processing at MVP. No complex shaders.
- **Scale/Scope**: Up to eight simultaneous effects.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/rendering/fx/bloom.ts
src/game/rendering/fx/blur.ts
src/game/rendering/fx/dof.ts
src/game/rendering/fx/grading.ts
src/game/rendering/fx/vignette.ts
src/game/rendering/fx/aberration.ts
src/game/rendering/fx/combine.ts
src/game/rendering/fx/toggle.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/rendering/fx/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/rendering/fx/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/rendering/fx/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/rendering/bloom/`, `src/game/rendering/color-grade/`, `src/game/rendering/depth-focus/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Effects must compile. Post-processing must be performant.

## Production caller chain

Entry: `src/game/rendering/fx/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-RENDERING-FX-R001` runs in `src/game/rendering/fx/bloom.ts`.

## Cross-repo seams

None.
