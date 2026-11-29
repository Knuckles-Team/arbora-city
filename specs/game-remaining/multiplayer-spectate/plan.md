# GAME-MULTIPLAYER-SPECTATE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spectate system manages spectator view in multiplayer. The system handles spectate mode, view switching, spectator controls, and spectator list.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Camera system.
- **Storage**: In-memory spectate state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Multiplayer subsystem.
- **Performance Goals**: View switch within one hundred milliseconds.
- **Constraints**: Simple spectate at MVP. No replay integration.
- **Scale/Scope**: Up to sixteen spectators per session.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/multiplayer/spectate/
├── enter.ts              # Spectate entry (new)
├── switch.ts             # Spectate switch (new)
├── free.ts               # Free camera (new)
├── list.ts               # Spectator list (new)
├── follow.ts             # Player follow (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Spectate must compile. View switching must be smooth.

## Production caller chain

Entry: `src/multiplayer/spectate/enter.ts`. Spectate used by multiplayer.

## Cross-repo seams

None.
