# GAME-WEAPONS-KILLFEED-TEXT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Killfeed text system manages custom killfeed entries. The system handles custom killfeed text per kill type, killfeed icon display, and killfeed color coding.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. HUD killfeed.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Display within one hundred milliseconds.
- **Constraints**: Simple text at MVP.
- **Scale/Scope**: All kills show in killfeed.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/killfeed-text/
├── text.ts             # Killfeed text (new)
├── icon.ts             # Killfeed icon (new)
├── color.ts            # Killfeed coloring (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Killfeed text must compile. Display must work.

## Production caller chain

Entry: `src/game/weapons/killfeed-text/text.ts`. Used by weapons.

## Cross-repo seams

None.
