# GAME-ITEMS-STACK-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Stack display system manages item stack counts in the HUD. The system handles stack count rendering, stack number positioning on item icon, and stack overflow warning display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple display at MVP.
- **Scale/Scope**: All item stacks display count.

## Project Structure

```
src/items/stack-display/
├── count.ts            # Stack count (new)
├── position.ts         # Stack position (new)
├── warn.ts             # Overflow warning (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Stack display must compile. Counting must work.

## Production caller chain

Entry: `src/items/stack-display/count.ts`. Used by items.

## Cross-repo seams

None.
