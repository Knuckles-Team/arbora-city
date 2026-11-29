# GAME-WEAPONS-EMPTY-CLICK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Empty click system manages firing when the magazine is empty. The system handles empty click sound detection, sound playback, and firing prevention.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Audio system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Click update within one frame.
- **Constraints**: Simple click at MVP.
- **Scale/Scope**: All weapons make empty click.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/empty-click/
├── detect.ts             # Empty detection (new)
├── click.ts              # Click sound (new)
├── prevent.ts            # Firing prevention (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Empty click must compile. Sound must play.

## Production caller chain

Entry: `src/game/weapons/empty-click/detect.ts`. Used by weapons.

## Cross-repo seams

None.
