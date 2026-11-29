# GAME-NPC-FACTION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Faction system manages NPC factions. The system handles faction types, faction membership, faction interactions, and faction conflicts.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: NPC AI. Reputation.
- **Storage**: In-memory NPC state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: NPC subsystem.
- **Performance Goals**: Interaction within one second.
- **Constraints**: Simple factions at MVP. No complex politics.
- **Scale/Scope**: Up to ten factions.

## Project Structure

```
src/npc/faction/
├── define.ts             # Faction definition (new)
├── assign.ts             # NPC assignment (new)
├── relationship.ts       # Relationship (new)
├── conflict.ts           # Conflict (new)
├── join.ts               # Player joining (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Factions must compile. Relationships must work.

## Production caller chain

Entry: `src/npc/faction/define.ts`. Used by NPC AI.

## Cross-repo seams

None.
