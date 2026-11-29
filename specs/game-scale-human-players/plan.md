# GAME-SCALE-HUMAN-PLAYERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Human player system manages 512 concurrent human players per game instance. The system handles player connection, session management, position synchronization, state broadcasting, and player lifecycle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture. Networking module. Authentication.
- **Storage**: In-memory player state per server.
- **Testing**: Vitest contract tests with mock connections.
- **Target Platform**: Game servers.
- **Project Type**: Player subsystem.
- **Performance Goals**: Player state sync within one hundred milliseconds.
- **Constraints**: 512 human players per game instance.
- **Scale/Scope**: 512 concurrent human players.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/scale/scale/human-distribute.ts
src/game/scale/scale/spawn.ts   (planned)
src/game/scale/scale/sync.ts
src/game/scale/scale/broadcast.ts   (planned)
src/game/scale/scale/disconnect.ts   (planned)
src/game/scale/scale/inventory.ts   (planned)
src/game/scale/scale/stats.ts   (planned)
src/game/scale/scale/respawn.ts   (planned)
src/game/scale/scale/list.ts   (planned)
src/game/scale/scale/kick.ts   (planned)
src/game/scale/scale/ban.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/scale/scale/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/scale/scale/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/scale/scale/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Human players must compile. Sync must be efficient for 512 players.

## Production caller chain

Entry: `src/game/scale/scale/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SCALE-HUMAN-PLAYERS-R001` runs in `src/game/scale/scale/human-distribute.ts`.

## Cross-repo seams

None.
