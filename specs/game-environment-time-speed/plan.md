# GAME-ENVIRONMENT-TIME-SPEED — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Time speed system manages the in-game time progression rate. The system handles day/night cycle speed, day-to-night ratio adjustment, and accelerated time mode.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment time. World system.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Update within one second.
- **Constraints**: Simple time at MVP.
- **Scale/Scope**: One time speed per server.

## Project Structure

```
src/environment/time-speed/
├── speed.ts            # Time speed (new)
├── ratio.ts            # Day/night ratio (new)
├── accelerate.ts       # Acceleration (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Time speed must compile. Cycle must work.

## Production caller chain

Entry: `src/environment/time-speed/speed.ts`. Used by time.

## Cross-repo seams

None.
