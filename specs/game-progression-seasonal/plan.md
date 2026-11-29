# GAME-PROGRESSION-SEASONAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Seasonal progression system manages seasonal content. The system handles seasonal event definition, seasonal content unlock, seasonal battle pass, and seasonal rewards.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. Economy rewards. Season system.
- **Storage**: Cloud-stored seasonal data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Event start within one second.
- **Constraints**: Simple seasonal at MVP. No complex battle pass.
- **Scale/Scope**: Four seasons per year.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/seasonal/
├── define.ts             # Definition (new)
├── unlock.ts             # Unlock (new)
├── track.ts              # Tracking (new)
├── reward.ts             # Reward (new)
├── end.ts                # Ending (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Seasonal must compile. Content must be relevant.

## Production caller chain

Entry: `src/game/progression/seasonal/define.ts`. Used by progression.

## Cross-repo seams

None.
