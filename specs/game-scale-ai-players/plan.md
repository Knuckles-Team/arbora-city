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

```
src/game/scale/ai-players/
├── create.ts             # AI player creation (new)
├── spawn.ts              # AI player spawn (new)
├── move.ts               # AI movement (new)
├── combat.ts             # AI combat (new)
├── drive.ts              # AI driving (new)
├── fly.ts                # AI flight (new)
├── npc.ts                # AI NPC interaction (new)
├── mission.ts            # AI missions (new)
├── social.ts             # AI social (new)
├── join.ts               # AI join (new)
├── leave.ts              # AI leave (new)
├── respawn.ts            # AI respawn (new)
├── profile.ts            # AI profile (new)
├── simulate.ts           # AI simulation (new)
├── distribute.ts         # AI distribution (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

AI players must compile. 512 concurrent AI simulations must be performant.

## Production caller chain

Entry: `src/game/scale/ai-players/create.ts`. AI player manager creates and simulates.

## Cross-repo seams

None.
