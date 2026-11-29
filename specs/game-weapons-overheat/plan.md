# GAME-WEAPONS-OVERHEAT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Overheat system manages weapon temperature. The system handles heat generation per shot, heat gauge display, cooldown mechanics, and overheat consequences.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapon damage. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Heat update within one frame.
- **Constraints**: Simple heat model at MVP. No complex thermal simulation.
- **Scale/Scope**: Select weapons track heat.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/overheat/
├── increase.ts           # Heat increase (new)
├── decrease.ts           # Heat decrease (new)
├── gauge.ts              # Heat gauge (new)
├── overheat.ts           # Overheat trigger (new)
├── prevent.ts            # Firing prevention (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Overheat must compile. Heat gauge must be accurate.

## Production caller chain

Entry: `src/game/weapons/overheat/increase.ts`. Used by weapon damage.

## Cross-repo seams

None.
