# GAME-SERVER-ADMIN-CMDS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Admin commands system manages server administration. The system handles admin command definitions, admin permission checks, command execution, and command logging.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management. Auth security.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Command execution within one second.
- **Constraints**: Simple commands at MVP. No complex command trees.
- **Scale/Scope**: Up to thirty admin commands.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/admin-commands/
├── define.ts             # Command definition (new)
├── check.ts              # Permission check (new)
├── execute.ts            # Command execution (new)
├── log.ts                # Command logging (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Commands must compile. Permissions must be enforced.

## Production caller chain

Entry: `src/game/server/admin-commands/define.ts`. Used by server management.

## Cross-repo seams

None.
