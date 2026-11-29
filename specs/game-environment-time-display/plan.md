# GAME-ENVIRONMENT-TIME-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Time display system manages the in-game clock UI. The system handles clock rendering on HUD, 12/24 hour format selection, and clock placement on minimap.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment time. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Update within one second.
- **Constraints**: Simple display at MVP.
- **Scale/Scope**: One clock per player.

## Project Structure

```
src/environment/time-display/
├── display.ts          # Clock display (new)
├── format.ts           # Clock format (new)
├── position.ts         # Clock position (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Time display must compile. Clock must work.

## Production caller chain

Entry: `src/environment/time-display/display.ts`. Used by time.

## Cross-repo seams

None.
