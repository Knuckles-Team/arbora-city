# GAME-ECONOMY-REWARDS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reward system manages all in-game rewards. The system handles reward calculation, reward distribution, reward tables, and random reward selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Economy currency. Missions. Progression.
- **Storage**: Cloud-stored reward data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Economy subsystem.
- **Performance Goals**: Reward calculation within one second.
- **Constraints**: Simple reward model at MVP. No loot tables.
- **Scale/Scope**: All missions and activities can grant rewards.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/economy/rewards/
├── define.ts             # Reward definition (new)
├── roll.ts               # Reward roll (new)
├── currency.ts           # Currency reward (new)
├── item.ts               # Item reward (new)
├── xp.ts                 # XP reward (new)
├── display.ts            # Reward display (new)
├── daily.ts              # Daily bonus (new)
├── claim.ts              # Reward claiming (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Rewards must compile. Calculations must be deterministic.

## Production caller chain

Entry: `src/game/economy/rewards/define.ts`. Called from missions and progression.

## Cross-repo seams

None.
