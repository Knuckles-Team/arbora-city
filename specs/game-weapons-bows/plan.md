# GAME-WEAPONS-BOWS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Bow system manages all bow-type weapons. The system handles bow types, arrow physics, draw mechanics, arrow types, and bow attack patterns.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Ballistics. Player inventory.
- **Storage**: In-memory weapon data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Bow draw within one hundred milliseconds.
- **Constraints**: Simple arrow physics at MVP. No complex trajectory.
- **Scale/Scope**: Up to five bow types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/bows/
├── define.ts             # Bow definition (new)
├── draw.ts               # Bow draw (new)
├── release.ts            # Arrow release (new)
├── flight.ts             # Arrow flight (new)
├── hit.ts                # Arrow hit detection (new)
├── stick.ts              # Arrow sticking (new)
├── scale.ts              # Draw scaling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Bows must compile. Arrow physics must be correct.

## Production caller chain

Entry: `src/game/weapons/bows/define.ts`. Used by FPS shooting.

## Cross-repo seams

None.
