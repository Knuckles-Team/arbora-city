# GAME-PROGRESSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Progression system tracks player experience and level. The system handles XP gain, level-up events, level requirements, and progression display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player profiles.
- **Storage**: Cloud-stored progression data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Level calculation within one second.
- **Constraints**: No tiered progression at MVP. Single progression track only.
- **Scale/Scope**: Up to one hundred player levels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/
├── award.ts              # XP awarding (new)
├── calculate.ts          # Level calculation (new)
├── levelup.ts            # Level-up event (new)
├── progress.ts           # Progress display (new)
├── requirements.ts       # Level requirements (new)
├── rewards.ts            # Level rewards (new)
├── history.ts            # Level history (new)
├── reset.ts              # Progression reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Progression must compile. Level calculations must be accurate.

## Production caller chain

Entry: `src/game/progression/award.ts`. Called from game engine after actions.

## Cross-repo seams

None.
