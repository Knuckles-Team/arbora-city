# GAME-AI-EXPLORATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

AI exploration system manages AI city exploration. The system handles exploration pathfinding, area discovery, area coverage tracking, and map sharing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: AI play core. Pathfinding.
- **Storage**: In-memory AI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: AI subsystem.
- **Performance Goals**: Exploration update within one second.
- **Constraints**: Simple exploration at MVP. No complex map generation.
- **Scale/Scope**: All AI players explore.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ai/exploration/
├── explore.ts            # Exploration (new)
├── discover.ts           # Area discovery (new)
├── track.ts              # Coverage tracking (new)
├── share.ts              # Area sharing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Exploration must compile. Discovery must work.

## Production caller chain

Entry: `src/game/ai/exploration/explore.ts`. Used by AI play.

## Cross-repo seams

None.
