# GAME-CITY-PARKS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Park system manages city parks. The system handles park placement, park objects, park activities, and park NPCs.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City tilemap. NPC AI.
- **Storage**: In-memory city data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Park update within one second.
- **Constraints**: Simple parks at MVP. No complex layouts.
- **Scale/Scope**: Up to thirty city parks.

## Project Structure

```
src/city/parks/
├── place.ts              # Park placement (new)
├── objects.ts            # Park objects (new)
├── activities.ts         # Activities (new)
├── npcs.ts               # NPC spawn (new)
├── render.ts             # Rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Parks must compile. Objects must be placed.

## Production caller chain

Entry: `src/city/parks/place.ts`. Used by city tilemap.

## Cross-repo seams

None.
