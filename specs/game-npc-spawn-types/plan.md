# GAME-NPC-SPAWN-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spawn types system manages different NPC spawn behaviors. The system handles spawn point definitions, spawn type assignment, spawn rate limiting, and dynamic spawn point selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC spawning.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Spawn within one second.
- **Constraints**: Simple spawn at MVP. No complex spawn logic.
- **Scale/Scope**: Up to fifty spawn points.

## Project Structure

```
src/npc/spawn-types/
├── define.ts             # Spawn point definition (new)
├── assign.ts             # Spawn type assignment (new)
├── rate.ts               # Spawn rate limit (new)
├── select.ts             # Point selection (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Spawn types must compile. Rate limiting must work.

## Production caller chain

Entry: `src/npc/spawn-types/define.ts`. Used by spawning.

## Cross-repo seams

None.
