# GAME-VEHICLE-DOORS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Door system manages vehicle doors. The system handles door open/close animation, door state tracking (open/closed/locked), and door collision with the world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Physics engine.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Door operation within one second.
- **Constraints**: Simple doors at MVP.
- **Scale/Scope**: All vehicles have doors.

## Project Structure

```
src/vehicle/doors/
├── open.ts             # Door opening (new)
├── close.ts            # Door closing (new)
├── state.ts            # Door state tracking (new)
├── collision.ts        # Door collision (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Doors must compile. State tracking must work.

## Production caller chain

Entry: `src/vehicle/doors/open.ts`. Used by vehicle.

## Cross-repo seams

None.
