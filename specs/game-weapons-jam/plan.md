# GAME-WEAPONS-JAM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Jam system manages weapon malfunction. The system handles jam chance per weapon, jam state management, and jam clearing procedure.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Animations.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Jam check within one second.
- **Constraints**: Simple jam at MVP. No complex malfunctions.
- **Scale/Scope**: Select weapons can jam.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/jam/
├── check.ts              # Jam check (new)
├── jam.ts                # Jam state (new)
├── clear.ts              # Jam clearing (new)
├── block.ts              # Fire blocking (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Jam must compile. Clearing must work.

## Production caller chain

Entry: `src/game/weapons/jam/check.ts`. Used by weapons.

## Cross-repo seams

None.
