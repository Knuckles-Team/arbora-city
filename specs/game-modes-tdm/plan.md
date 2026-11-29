# GAME-MODES-TDM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Team deathmatch mode implements TDM gameplay. The system handles team assignment, team scoring, teamwork, and team-based objectives.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Shooting. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple team system at MVP. No complex formations.
- **Scale/Scope**: Up to sixteen players per team (thirty-two total).

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/modes/tdm/index.ts
src/game/modes/tdm/start.ts
src/game/modes/tdm/assign.ts
src/game/modes/tdm/kills.ts
src/game/modes/tdm/scores.ts
src/game/modes/tdm/spawn.ts
src/game/modes/tdm/chat.ts
src/game/modes/tdm/end.ts
src/game/modes/tdm/scoreboard.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/modes/tdm/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/modes/tdm/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/modes/tdm/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

TDM must compile. Teams must be assigned correctly.

## Production caller chain

Entry: `src/game/modes/tdm/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-MODES-TDM-R001` runs in `src/game/modes/tdm/index.ts`.

## Cross-repo seams

None.
