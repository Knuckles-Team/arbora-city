# GAME-SERVER-RULES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server rules system manages game rules. The system handles rule definitions, rule enforcement, rule customization per server, and rule display to players.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management. Game mechanics.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Rule check within one hundred milliseconds.
- **Constraints**: Simple rules at MVP.
- **Scale/Scope**: Up to twenty customizable rules.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/rules/
├── define.ts             # Rule definition (new)
├── enforce.ts            # Rule enforcement (new)
├── customize.ts          # Rule customization (new)
├── display.ts            # Rule display (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Rules must compile. Enforcement must be consistent.

## Production caller chain

Entry: `src/game/server/rules/define.ts`. Used by server management.

## Cross-repo seams

None.
