# GAME-AI-COVER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI cover system manages AI cover behavior. The system handles cover detection, cover placement, cover decision-making, and cover transition.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI combat. Pathfinding.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Cover decision within one second.
- **Constraints**: Simple cover at MVP. No complex cover selection algorithms.
- **Scale/Scope**: All AI players use cover.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/cover/
├── detect.ts             # Cover detection (new)
├── choose.ts             # Cover choice (new)
├── move.ts               # Cover movement (new)
├── leave.ts              # Cover leaving (new)
├── re-eval.ts            # Re-evaluation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Cover must compile. Movement must be smooth.

## Production caller chain

Entry: `src/game/ai/cover/detect.ts`. Used by AI combat.

## Cross-repo seams

None.
