# GAME-ANTICHEAT-BEHAVIOR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Behavior analysis system monitors player behavior. The system handles behavior pattern tracking, behavior threshold checking, behavior flagging, and behavior review.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Anticheat core.
- **Storage**: In-memory player state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Anticheat subsystem.
- **Performance Goals**: Analysis within one second.
- **Constraints**: Simple behavior at MVP. No complex pattern matching.
- **Scale/Scope**: All player behavior monitored.

## Project Structure

```
src/anticheat/behavior/
├── track.ts              # Behavior tracking (new)
├── check.ts              # Threshold check (new)
├── flag.ts               # Suspicious flag (new)
├── review.ts             # Behavior review (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Behavior anticheat must compile. Tracking must be accurate.

## Production caller chain

Entry: `src/anticheat/behavior/track.ts`. Used by anticheat.

## Cross-repo seams

None.
