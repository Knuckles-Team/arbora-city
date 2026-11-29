# GAME-UI-DEATH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Death screen system manages the death UI. The system handles death screen display, death stats, respawn options, and continue options.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Save/load system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Screen transition within one second.
- **Constraints**: Simple screen at MVP.
- **Scale/Scope**: One death screen.

## Project Structure

```
src/ui/death/
├── show.ts               # Showing (new)
├── stats.ts              # Death stats (new)
├── respawn.ts            # Respawn option (new)
├── checkpoint.ts         # Checkpoint option (new)
├── quit.ts               # Quit option (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Death screen must compile. Options must work.

## Production caller chain

Entry: `src/ui/death/show.ts`. Used by UI system.

## Cross-repo seams

None.
