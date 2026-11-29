# GAME-SCALE-ARCHITECTURE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Scale architecture enables the game to support 512 human players plus 512 AI players (1024 total) in a single game session. The system uses server mesh architecture where multiple servers handle different regions of the city, communicating through a message bus. Each physical server handles up to one hundred players, meaning at least ten physical servers mesh together.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking module. Server hosting. All game systems.
- **Storage**: Distributed in-memory state across servers.
- **Testing**: Vitest contract tests with mock servers.
- **Target Platform**: Multiple server nodes.
- **Project Type**: Scale subsystem.
- **Performance Goals**: Inter-server message delivery within fifty milliseconds.
- **Constraints**: Server mesh architecture. No single-server 1024-player limit.
- **Scale/Scope**: At least ten physical servers meshed (512 human + 512 AI each up to 1024).

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/scale/scale/mesh.ts
src/game/scale/scale/types.ts
src/game/scale/scale/shard.ts
src/game/scale/scale/route.ts
src/game/scale/scale/sync.ts
src/game/scale/scale/cross-shard.ts
src/game/scale/scale/npc-distribute.ts
src/game/scale/scale/ai-distribute.ts
src/game/scale/scale/human-distribute.ts
src/game/scale/scale/monitor.ts
src/game/scale/scale/failover.ts
src/game/scale/scale/dynamic.ts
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

Scale architecture must compile. Message bus must deliver within fifty milliseconds.

## Production caller chain

Entry: `src/game/scale/scale/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SCALE-ARCHITECTURE-R001` runs in `src/game/scale/scale/mesh.ts`.

## Cross-repo seams

None.
