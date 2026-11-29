# GAME-JOIN-IP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

IP join system enables direct connection to game servers by IP address, like classic COD4 PC. Players enter an IP and port to connect. The system handles NAT punch-through, port forwarding, and server list by IP.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking module. Authentication.
- **Storage**: In-memory connection state.
- **Testing**: Vitest contract tests with network mock.
- **Target Platform**: Web browser with WebSocket or WebRTC.
- **Project Type**: Join subsystem.
- **Performance Goals**: IP connect within five seconds.
- **Constraints**: Direct IP is the primary join method. Lobby system optional.
- **Scale/Scope**: Unlimited IP connections.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/join/ip/connect.ts
src/game/types/join.ts
src/game/join/ip/validate.ts
src/game/join/ip/blocklist.ts
src/game/join/ip/punchthrough.ts
src/game/types/recent.ts   (planned)
src/game/types/import.ts   (planned)
src/game/types/saved.ts   (planned)
src/game/types/remove.ts   (planned)
src/game/types/timeout.ts   (planned)
src/game/types/error.ts   (planned)
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/types/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/types/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/types/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/join/ip/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

IP join must compile. NAT punch-through must work for common NAT types.

## Production caller chain

Entry: `src/game/types/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-JOIN-IP-R001` runs in `src/game/join/ip/connect.ts`.

## Cross-repo seams

None.
