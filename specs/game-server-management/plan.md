# GAME-SERVER-MANAGEMENT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server management provides administrative tools including a control panel, server commands, player management, ban management, and scheduling. Administrators control all server aspects through management tools.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server hosting (GAME-SERVER-HOSTING). Authentication.
- **Storage**: Both in-memory and cloud persistence.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Administrative tools.
- **Performance Goals**: Operations complete within one second.
- **Constraints**: Admin access requires verified credentials.
- **Scale/Scope**: Up to one hundred servers per admin.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/management/
├── auth.ts                 # Admin auth (new)
├── server-list.ts          # Server list (new)
├── commands.ts             # Commands (new)
├── players.ts              # Player management (new)
├── bans.ts                 # Ban management (new)
├── schedule.ts             # Scheduling (new)
├── config.ts               # Config management (new)
├── audit.ts                # Activity logging (new)
├── remote.ts               # Remote access (new)
├── roles.ts                # Role management (new)
└── index.ts                # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Admin management must compile. Commands must be validated before execution.

## Production caller chain

Entry: `src/game/server/management/auth.ts`. Called from admin panel UI.

## Cross-repo seams

None.
