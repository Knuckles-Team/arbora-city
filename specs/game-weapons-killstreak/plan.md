# GAME-WEAPONS-KILLSTREAK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Killstreak system tracks consecutive kills. The system handles killstreak counter, killstreak damage multiplier, and killstreak bonus reward.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Economy rewards. HUD.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple streak at MVP.
- **Scale/Scope**: All weapons track killstreak.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/killstreak/
├── count.ts            # Killstreak counting (new)
├── multiplier.ts       # Streak multiplier (new)
├── reward.ts           # Streak reward (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Killstreak must compile. Counting must be accurate.

## Production caller chain

Entry: `src/game/weapons/killstreak/count.ts`. Used by weapons.

## Cross-repo seams

None.
