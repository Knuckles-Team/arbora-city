# GAME-AI-WEAPON-SELECT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI weapon selection system manages AI weapon choices. The system handles weapon type selection based on range, weapon preference per situation, and automatic weapon switching.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. Weapon system.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Decision within one second.
- **Constraints**: Simple selection at MVP. No complex weapon comparison.
- **Scale/Scope**: All AI players select weapons.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/weapon-select/
├── select.ts             # Weapon selection (new)
├── range.ts              # Range preference (new)
├── switch.ts             # Weapon switching (new)
├── pick.ts               # Weapon pickup (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Selection must compile. Switching must work.

## Production caller chain

Entry: `src/game/ai/weapon-select/select.ts`. Used by AI play.

## Cross-repo seams

None.
