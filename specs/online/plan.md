# CITY-ONLINE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

One session server process runs the shared `step` at 20 Hz for every session, replicates to each client by range, and keeps player records. Clients predict locally, interpolate others and reconnect through one connection machine. Modes, votes, voice and cloud saves sit on the same session.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6, a platform `WebSocket` and the browser compression, crypto and IndexedDB APIs; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64
- **Storage**: server data directory holding `bans.json`, `schedule.json`, `backups/` and player records; browser `localStorage` keys `arbora-city.recent` and `arbora-city.favourites`; the host `SaveStore` for cloud saves
- **Testing**: Vitest suites under `tests/server/` and `tests/net/`; Playwright suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebSocket and module workers; one Node 22 process on a 4 GiB machine for the server
- **Project Type**: library (one npm package with subpath exports) plus a headless server entry point
- **Performance Goals**: server tick p95 at or under 35 ms at 20 Hz; resident memory at or under 3072 MiB at the declared workload
- **Constraints**: no capacity number outside `src/server/budget.ts`; no custom authentication; no client trusted for position or damage
- **Scale/Scope**: 4 human and 4 AI players at the declared workload; cap 8; one active and one cold settlement

## Constitution Check

- R-I The engine shows; the host fetches: pass. The server and client open sockets only in `src/server/` and `src/net/`; `src/engine/` and `src/source/` stay network-free and receive a `connect` callback.
- R-II The city is a projection of classes: pass. No row names a connector or an agent.
- R-III Live and demo never mix unlabelled: pass. A session carries its mode, and a play session never shows platform facts.
- R-IV Generated assets are built, never committed: pass. No asset is added.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. No asset is added.
- R-VIII Combat is play, never signal: pass. Modes of `R007` and the AI `fighter` profile act only on play characters in play sessions.
- R-IX The city never decides; Arbora authorizes: pass. The server accepts only a host-issued token and runs no sign-in of its own.
- R-X Demo is never a fallback: pass. A failed join refuses by code and never falls back to a fake session.
- R-XI The simulation is deterministic: pass. The server steps the pure `step`, and prediction replays through it.
- R-XII A world has one authoritative server, and it fails small: pass. Hosted player records and snapshots go through `RecordStore` to object storage, and a world restarts from its newest snapshot.

## Project Structure

```text
src/server/budget.ts, session.ts, playerRecord.ts, replicate.ts, aiPlayer.ts, metrics.ts, main.ts, http.ts (new)
src/server/admission.ts, joinGuard.ts, lobby.ts, authority.ts, packetGuard.ts, behavior.ts, sanction.ts (new)
src/server/match.ts, teams.ts, spectate.ts, vote.ts, modes/ (new)
src/server/config.ts, capacity.ts, rules.ts, admin.ts, schedule.ts, lagcomp.ts, signal.ts (new)
src/net/codec.ts, channels.ts, bandwidth.ts, connection.ts, predict.ts, interpolate.ts (new)
src/net/joinAddress.ts, directory.ts, quickPlay.ts, voice.ts, cloudSave.ts (new)
bin/arbora-city-server.mjs (new)
tests/server/, tests/net/ (new)
e2e/online.browser.ts (new)
```

## Phase 0: Research

No unknowns that block a row. The capacity numbers are starting defaults taken from the declared workload; a soak on the target machine replaces them.

## Phase 1: Design

1. **Owner.** This repository; the session server and protocol are one capability and change together.
2. **Cohesion.** The protocol, channels and bandwidth change together; admission and join guards change together; modes change with the match machine.
3. **Dependency direction.** Server modules depend on the shared `step` and the codec; the codec depends on the quantisation of `CITY-ARCH-R001`; nothing in `src/engine/` depends on `src/server/`.
4. **Interface depth.** `runSessionServer`, `connect`, `admit`, `replicate`, `judgeHit` and `runCommand`. `decode` has two call sites: the client receive path and `PacketGuard`.
5. **Special cases.** Humans and AI sessions run the same session machine and the same `applyAction`, so no consumer branches on session kind.
6. **State.** `SessionMachine` (`R001.2`), `ConnectionMachine` (`R002.4`), `LobbyMachine` (`R004.2`), `MatchMachine` (`R007.1`), flag machine (`R007.5`) and cloud sync status (`R010.1`).
7. **Environment.** The host injects the transport, the token issuer and the directory. Server limits are `server.json` fields with stated defaults. No other environment variable exists.

## Phase 2: Task approach

The budget and session machine first, then the codec, channels and connection. Replication, prediction and rewind follow. Admission and joining come next, then authority, modes, votes, operations, voice and cloud saves.

## Complexity Tracking

None. Constitution 1.2.0 scopes R-VIII to the Arbora projection, so play modes need no exception.

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (including `networkFree` for `src/engine/` and `src/source/`), `pnpm test -- tests/server tests/net`, `pnpm run build`, `pnpm run test:e2e -- online`, `pipelines-hook spec-standard`. The soak holds resident memory at or under 3072 MiB and tick p95 at or under 35 ms for 4 humans and 4 AI players.

## Production caller chain

`bin/arbora-city-server.mjs` -> `runSessionServer` (`src/server/main.ts`) -> `admit` -> `SessionMachine` -> `serverTick` -> `replicate` -> `Channels`. Client: `mountCity` -> `createCityRuntime` -> `connect` (`src/net/connection.ts`) -> `Predictor` -> `RemoteBuffer`.

## Cross-repo seams

none in rows. The token verifier key, the `SessionDirectory` and the `SaveStore` are interfaces this repository defines and the host supplies. `CITY-CONTROL-R001` owns the action set that AI players use, and `CITY-PACKAGE-R006` owns the image that runs the server.
