# GAME-WANTED-LEVELS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Wanted level system tracks player criminal activity. The system handles wanted level increase, decrease, law enforcement response, and wanted star display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Core mechanics. NPC AI system.
- **Storage**: In-memory wanted state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Wanted system.
- **Performance Goals**: Wanted level update within one second.
- **Constraints**: No dynamic law enforcement at MVP. Simple law spawn system.
- **Scale/Scope**: Up to five wanted levels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/wanted/levels/increase.ts   (planned)
src/game/wanted/levels/decrease.ts   (planned)
src/game/wanted/levels/display.ts   (planned)
src/game/wanted/levels/spawn.ts   (planned)
src/game/wanted/levels/clear.ts   (planned)
src/game/wanted/levels/calculate.ts   (planned)
src/game/wanted/levels/decay.ts   (planned)
src/game/wanted/levels/query.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/wanted/levels/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/wanted/levels/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/wanted/levels/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Wanted levels must compile. Level changes must be visible immediately.

## Production caller chain

Entry: `src/game/wanted/levels/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-WANTED-LEVELS-R001` runs in `src/game/wanted/levels/increase.ts` (planned).

## Cross-repo seams

None.
