# GAME-BUILDING-PIECES-SUPPORT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Support system defines load-bearing pieces.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Support Pieces

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/building/pieces-support/place-pillar.ts   (planned)
src/game/building/pieces-support/place-beam.ts   (planned)
src/game/building/pieces-support/place-stilt.ts   (planned)
src/game/building/pieces-support/place-brace.ts   (planned)
src/game/building/pieces-support/place-foundation.ts   (planned)
src/game/building/pieces-support/place-thruster.ts   (planned)
src/game/building/pieces-support/place-anchor.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/building/pieces-support/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/building/pieces-support/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/building/pieces-support/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: `src/game/building/pieces-support/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-BUILDING-PIECES-SUPPORT-R001` runs in `src/game/building/pieces-support/place-pillar.ts` (planned).

## Cross-repo seams

None.
