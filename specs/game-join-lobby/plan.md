# GAME-JOIN-LOBBY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lobby join system enables connection via lobby-based sessions. Players create a lobby, share a lobby code or link, and friends join. The system handles lobby creation, sharing, discovery, and lobby state management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking module. Authentication.
- **Storage**: In-memory lobby state.
- **Testing**: Vitest contract tests with network mock.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Lobby connect within three seconds.
- **Constraints**: Lobby code is a short alphanumeric string. Lobby link is a URL.
- **Scale/Scope**: Unlimited lobbies.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/join/lobby/
├── create.ts             # Lobby creation (new)
├── share.ts              # Lobby sharing (new)
├── join.ts               # Lobby join (new)
├── browse.ts             # Lobby browsing (new)
├── update.ts             # Lobby update (new)
├── password.ts           # Lobby password (new)
├── leave.ts              # Lobby leave (new)
├── destroy.ts            # Lobby destroy (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lobby join must compile. Lobby codes must be unique.

## Production caller chain

Entry: `src/game/join/lobby/create.ts`. Player creates lobby, shares code.

## Cross-repo seams

None.
