# GAME-BUILDINGS-INTERIORS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Interior system manages all building interiors. The system handles room generation, room navigation, furniture, interactable objects, and interior lighting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City buildings. Rendering engine.
- **Storage**: In-memory room data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: City engine.
- **Performance Goals**: Interior load within two seconds.
- **Constraints**: Simple room geometry at MVP. No full interior detail.
- **Scale/Scope**: Up to five hundred buildings with interiors.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/buildings/interiors/
├── rooms.ts              # Room generation (new)
├── navigate.ts           # Interior navigation (new)
├── furniture.ts          # Furniture placement (new)
├── interact.ts           # Interior interaction (new)
├── doors.ts              # Door management (new)
├── lighting.ts           # Interior lighting (new)
├── npcs.ts               # NPC spawn (new)
├── visibility.ts         # Interior visibility (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Interiors must compile. Navigation must work within rooms.

## Production caller chain

Entry: `src/game/buildings/interiors/rooms.ts`. Called from city buildings.

## Cross-repo seams

None.
