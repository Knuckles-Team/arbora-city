# GAME-SCALE-AI-PLAYERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI players simulation supports up to 512 AI-driven players in a single game session alongside 512 human players. Each AI player has full behavior: movement, combat, driving, flying, NPC interaction, mission participation, and social interaction. AI players simulate human-like behavior for multiplayer filler and training.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Scale architecture. AI play system. All game systems.
- **Storage**: In-memory AI state distributed across servers.
- **Testing**: Vitest contract tests with mock simulation.
- **Target Platform**: Game servers.
- **Project Type**: AI simulation.
- **Performance Goals**: AI tick within fifty milliseconds per AI player.
- **Constraints**: 512 AI players with full behavior tree simulation.
- **Scale/Scope**: 512 AI players per game instance.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/scale/scale/ai-players/create.ts
src/game/scale/scale/ai-players/spawn.ts
src/game/scale/scale/ai-players/move.ts   (planned)
src/game/scale/scale/ai-players/combat.ts   (planned)
src/game/scale/scale/ai-players/drive.ts   (planned)
src/game/scale/scale/ai-players/fly.ts   (planned)
src/game/scale/scale/ai-players/npc.ts   (planned)
src/game/scale/scale/ai-players/mission.ts   (planned)
src/game/scale/scale/ai-players/social.ts   (planned)
src/game/scale/scale/ai-players/join.ts   (planned)
src/game/scale/scale/ai-players/leave.ts   (planned)
src/game/scale/scale/ai-players/respawn.ts   (planned)
src/game/scale/scale/ai-players/profile.ts   (planned)
src/game/scale/scale/ai-players/simulate.ts   (planned)
src/game/scale/scale/ai-distribute.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/scale/scale/ai-players/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/scale/scale/ai-players/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/scale/scale/ai-players/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/scale/scale/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

AI players must compile. 512 concurrent AI simulations must be performant.

## Production caller chain

Entry: `src/game/scale/scale/ai-players/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SCALE-AI-PLAYERS-R001` runs in `src/game/scale/scale/ai-players/create.ts`.

## Cross-repo seams

None.
