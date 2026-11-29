# GAME-PROGRESSION-MILESTONE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Milestone system manages player achievement milestones. The system handles milestone definitions, milestone tracking, milestone rewards, and milestone notifications.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. Economy rewards. UI notifications.
- **Storage**: In-memory progression state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Check within one second.
- **Constraints**: Simple milestones at MVP.
- **Scale/Scope**: Up to fifty milestones.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/milestone/
├── define.ts             # Milestone definition (new)
├── track.ts              # Progress tracking (new)
├── grant.ts              # Reward granting (new)
├── notify.ts             # Milestone notification (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Milestone must compile. Tracking must work.

## Production caller chain

Entry: `src/game/progression/milestone/define.ts`. Used by milestones.

## Cross-repo seams

None.
