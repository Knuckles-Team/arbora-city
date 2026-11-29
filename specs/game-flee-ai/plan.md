# GAME-FLEE-AI — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Flee AI system manages civilian escape behavior. The system handles panic response, escape pathfinding, and flee state management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Pathfinding system (GAME-PATHFINDING). NPC AI system.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Flee decision within one hundred milliseconds.
- **Constraints**: Simple flee logic at MVP. No complex crowd simulation.
- **Scale/Scope**: Up to five hundred fleeing citizens.

## Project Structure

```
src/flee/
├── detect.ts             # Threat detection (new)
├── flee.ts               # Flee state (new)
├── escape.ts             # Escape path (new)
├── move.ts               # Flee movement (new)
├── exit.ts               # State exit (new)
├── react.ts              # Violence reaction (new)
├── law.ts                # Law reaction (new)
├── recover.ts            # Panic recovery (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Flee AI must compile. Flee decisions must be fast.

## Production caller chain

Entry: `src/flee/detect.ts`. Called from NPC AI system.

## Cross-repo seams

None.
