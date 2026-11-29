# GAME-NPC-GOSSIPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Gossip system manages NPC social gossip. The system handles gossip generation based on player actions, gossip distribution through NPC networks, and gossip effects on reputation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Reputation.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Gossip update within one second.
- **Constraints**: Simple gossip at MVP. No complex social networks.
- **Scale/Scope**: All NPCs can generate and spread gossip.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/gossip/
├── generate.ts           # Gossip generation (new)
├── distribute.ts         # Gossip distribution (new)
├── reputation.ts         # Reputation modification (new)
├── decay.ts              # Gossip decay (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Gossip must compile. Distribution must work.

## Production caller chain

Entry: `src/game/npc/gossip/generate.ts`. Used by NPC AI.

## Cross-repo seams

None.
