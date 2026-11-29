# GAME-MODES-KING-OF-HILL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

King of the hill mode implements KOTH gameplay. The system handles hill spawn, capture progress, hold timer, scoring, and multiple hills.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple capture at MVP. No complex hill layouts.
- **Scale/Scope**: Up to three simultaneous hills.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/modes/index.ts
src/game/modes/king-of-hill/index.ts
src/game/modes/king-of-hill/start.ts
src/game/modes/king-of-hill/hill.ts
src/game/modes/king-of-hill/capture.ts
src/game/modes/king-of-hill/hold.ts
src/game/modes/king-of-hill/score.ts
src/game/modes/king-of-hill/switch.ts
src/game/modes/king-of-hill/end.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/modes/king-of-hill/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/modes/king-of-hill/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/modes/king-of-hill/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/modes/arena/`, `src/game/modes/battle-royale/`, `src/game/modes/ctf/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

KOTH must compile. Capture must work.

## Production caller chain

Entry: `src/game/modes/king-of-hill/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-MODES-KING-OF-HILL-R001` runs in `src/game/modes/index.ts`.

## Cross-repo seams

None.
