# GAME-SERVER-SCHEDULING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Scheduling manages recurring server events, maintenance windows, auto-restarts, and periodic backups based on cron-like expressions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management (GAME-SERVER-MANAGEMENT).
- **Storage**: Cloud storage via game cloud API.
- **Testing**: Vitest contract tests.
- **Target Platform**: Windows, Linux, macOS.
- **Project Type**: Scheduler engine.
- **Performance Goals**: Operations complete within one second.
- **Constraints**: Cron expressions use standard syntax.
- **Scale/Scope**: Up to one hundred scheduled tasks.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/scheduling/
├── scheduler.ts            # Task management (new)
├── history.ts              # Execution history (new)
└── index.ts                # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Scheduler must compile. Cron expressions must parse correctly.

## Production caller chain

Entry: `src/game/server/scheduling/scheduler.ts`. Called from admin panel.

## Cross-repo seams

None.
