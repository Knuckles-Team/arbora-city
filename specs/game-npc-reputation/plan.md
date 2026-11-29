# GAME-NPC-REPUTATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reputation system manages NPC trust. The system handles trust levels per NPC, reputation scoring, faction reputation, and reputation effects.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Dialogue system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Reputation update within one second.
- **Constraints**: Simple trust at MVP. No complex faction system.
- **Scale/Scope**: All NPCs have trust levels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/reputation/
├── define.ts             # Trust definition (new)
├── increase.ts           # Trust increase (new)
├── decrease.ts           # Trust decrease (new)
├── query.ts              # Trust query (new)
├── effect.ts             # Reputation effect (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reputation must compile. Effects must work.

## Production caller chain

Entry: `src/game/npc/reputation/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
