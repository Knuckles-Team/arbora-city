# GAME-DEPLOY-UPDATE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Update system manages server updates. The system handles patch detection, version distribution, update scheduling, update verification, and rollback.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Deploy automation.
- **Storage**: In-memory update state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Deploy subsystem.
- **Performance Goals**: Update within ten minutes.
- **Constraints**: Simple update at MVP. No canary deployment.
- **Scale/Scope**: All game servers auto-updated.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/deploy/update/
├── check.ts              # Update check (new)
├── download.ts           # Download (new)
├── apply.ts              # Application (new)
├── verify.ts             # Verification (new)
├── rollback.ts           # Rollback (new)
├── schedule.ts           # Scheduling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Updates must compile. Patches must be applied cleanly.

## Production caller chain

Entry: `src/game/deploy/update/check.ts`. Used by deploy automation.

## Cross-repo seams

None.
