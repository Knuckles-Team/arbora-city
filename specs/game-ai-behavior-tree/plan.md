# GAME-AI-BEHAVIOR-TREE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Behavior tree system manages AI behavior trees. The system handles behavior tree execution, node types, tree composition, and tree debugging.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP NPC. NPC AI.
- **Storage**: In-memory behavior state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Tick within one hundred milliseconds.
- **Constraints**: Simple tree at MVP. No complex decorators.
- **Scale/Scope**: All AI characters have behavior trees.

## Project Structure

```
src/ai/behavior-tree/
├── define.ts             # Tree definition (new)
├── tick.ts               # Tree tick (new)
├── run.ts                # Node run (new)
├── sequence.ts           # Sequencing (new)
├── selector.ts           # Selection (new)
├── debug.ts              # Debugging (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Behavior tree must compile. Execution must be fast.

## Production caller chain

Entry: `src/ai/behavior-tree/tick.ts`. Used by MCP NPC.

## Cross-repo seams

None.
