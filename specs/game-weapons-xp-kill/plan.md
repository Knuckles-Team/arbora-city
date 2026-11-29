# GAME-WEAPONS-KILL-XP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Kill XP system manages XP rewards for weapon kills. The system handles XP award on kill, XP display notification, and XP accumulation for weapon progression.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Progression. HUD system.
- **Storage**: In-memory weapon state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Award within one hundred milliseconds.
- **Constraints**: Simple XP at MVP.
- **Scale/Scope**: All weapon kills grant XP.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/kill-xp/
├── award.ts            # XP awarding (new)
├── display.ts          # XP display (new)
├── accumulate.ts       # XP accumulation (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Kill XP must compile. Awards must be accurate.

## Production caller chain

Entry: `src/game/weapons/kill-xp/award.ts`. Used by weapons.

## Cross-repo seams

None.
