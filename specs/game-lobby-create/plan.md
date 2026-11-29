# GAME-LOBBY-CREATE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lobby creation system manages lobby setup. The system handles lobby creation, lobby settings, lobby player limits, and lobby game mode selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Join lobby.
- **Storage**: In-memory lobby state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Join subsystem.
- **Performance Goals**: Creation within two seconds.
- **Constraints**: Simple lobby at MVP.
- **Scale/Scope**: Up to sixty-four players per lobby.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/lobby/create/
├── create.ts             # Creation (new)
├── name.ts               # Name setting (new)
├── limit.ts              # Player limit (new)
├── mode.ts               # Game mode (new)
├── code.ts               # Code generation (new)
├── link.ts               # Link generation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Creation must compile. Code must be unique.

## Production caller chain

Entry: `src/game/lobby/create/create.ts`. Used by lobby system.

## Cross-repo seams

None.
