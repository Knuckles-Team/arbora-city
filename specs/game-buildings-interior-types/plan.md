# GAME-BUILDINGS-INTERIOR-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Interior types system manages room types within buildings. The system handles room type definitions, room connections, room furniture placement, and room interactivity.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Interior system. Rendering engine.
- **Storage**: In-memory building data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Building subsystem.
- **Performance Goals**: Room operation within one second.
- **Constraints**: Simple rooms at MVP. No complex layouts.
- **Scale/Scope**: Up to five room types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/buildings/interior-types/
├── define.ts             # Room type definition (new)
├── connect.ts            # Room connection (new)
├── furnish.ts            # Room furnishing (new)
├── interactive.ts        # Interactivity (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Types must compile. Connections must work.

## Production caller chain

Entry: `src/game/buildings/interior-types/define.ts`. Used by interiors.

## Cross-repo seams

None.
