# GAME-COMPASS-BEARING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Compass bearing system manages bearing display. The system handles bearing numbers, bearing direction indicators, and heading display on the compass.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Compass. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple bearing at MVP. No complex compass features.
- **Scale/Scope**: One compass bearing per player.

## Project Structure

```
src/compass/bearing/
├── number.ts             # Heading number (new)
├── direction.ts          # Direction bearing (new)
├── objective.ts          # Objective bearing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Bearing must compile. Display must be clear.

## Production caller chain

Entry: `src/compass/bearing/number.ts`. Used by compass.

## Cross-repo seams

None.
