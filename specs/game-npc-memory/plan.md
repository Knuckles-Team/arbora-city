# GAME-NPC-MEMORY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

NPC memory system manages NPC memories. The system handles memory storage, memory retrieval, memory decay, memory association, and memory-based behavior.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Dialogue system.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Memory operation within one hundred milliseconds.
- **Constraints**: Simple memory at MVP. No complex associations.
- **Scale/Scope**: All NPCs have memory.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/npc/memory/
├── store.ts              # Memory storage (new)
├── retrieve.ts           # Memory retrieval (new)
├── decay.ts              # Memory decay (new)
├── associate.ts          # Memory association (new)
├── modify.ts             # Behavior modification (new)
├── delete.ts             # Memory deletion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Memory must compile. Retrieval must be fast.

## Production caller chain

Entry: `src/game/npc/memory/store.ts`. Memory used by NPC AI.

## Cross-repo seams

None.
