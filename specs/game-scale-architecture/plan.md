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

```
src/game/scale/
├── mesh.ts               # Server mesh (new)
├── shard.ts              # City sharding (new)
├── route.ts              # Player routing (new)
├── sync.ts               # State sync (new)
├── cross-shard.ts        # Cross-shard handling (new)
├── npc-distribute.ts     # NPC distribution (new)
├── ai-distribute.ts      # AI distribution (new)
├── human-distribute.ts   # Human distribution (new)
├── monitor.ts            # Mesh monitoring (new)
├── failover.ts           # Mesh failover (new)
├── dynamic.ts            # Dynamic scaling (new)
├── bus.ts                # Message bus (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Scale architecture must compile. Message bus must deliver within fifty milliseconds.

## Production caller chain

Entry: `src/game/scale/mesh.ts`. Server mesh is the core of 1024-player support.

## Cross-repo seams

None.
