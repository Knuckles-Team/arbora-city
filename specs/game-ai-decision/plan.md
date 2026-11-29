# GAME-AI-DECISION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI decision system manages NPC decision making. The system handles decision trees, decision evaluation, priority-based decisions, and decision randomness.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. Behavior tree.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Decision within one hundred milliseconds.
- **Constraints**: Simple decision at MVP. No complex utility AI.
- **Scale/Scope**: All NPCs make decisions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/decision/
├── evaluate.ts           # Evaluation (new)
├── choose.ts             # Choice (new)
├── prioritize.ts         # Prioritization (new)
├── random.ts             # Randomness (new)
├── override.ts           # Override (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Decision must compile. Choices must be correct.

## Production caller chain

Entry: `src/game/ai/decision/evaluate.ts`. Used by AI play.

## Cross-repo seams

None.
