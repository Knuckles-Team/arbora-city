---
name: city-client-server
skill_type: skill
description: >-
  Who is authoritative in arbora-city and what crosses each boundary: single player versus the
  session server, what goes on the wire and what is regenerated from the seed, the codec, channels,
  bandwidth cap and connection machine, the one Node server process and its RecordStore, and the
  Arbora boundary through CitySource and a host-injected transport. Use when a row touches
  src/server, src/net, src/source, the embed host object, replication or saves on the server
  (specs/online, specs/source, CITY-ARCH-R019). Do NOT use for game rules themselves (use
  city-game-systems), drawing (use city-engine-threejs), or the local dev launch commands (use
  city-playtest-debug).
license: MIT
tags: [arbora-city, multiplayer, networking, arbora]
metadata:
  version: '0.1.0'
---

# City client and server

The game can run alone in a browser, or with friends on one session server. It can also show live
data from Arbora, the platform it belongs to. These three things have strict boundaries: who owns
the truth, what is sent, and who is allowed to open a connection. This skill explains each boundary
and the rows that fix it.

## When to use

- A row under [specs/online](../../specs/online/requirements.md) or
  [specs/source](../../specs/source/requirements.md).
- A row that names `src/server/`, `src/net/`, `src/source/` or the host object of the embed page.
- Any question of the form "should this be sent, or computed on each side?".

## When NOT to use

- The rule that runs inside a tick: `city-game-systems`.
- Starting the dev server, the sandbox or the live launch: `city-playtest-debug`.

## Authority in plain words

Read the Authority section of [the foundation](../../specs/arch/spec.md#authority).

- **Single player**: the simulation worker in the browser is the authority. Nothing leaves the
  device unless the host gives the engine a place to send it.
- **Multiplayer**: the session server is the authority for every entity. A client predicts only
  its own avatar or vehicle, then corrects itself to the server's snapshot
  ([CITY-ONLINE-R003](../../specs/online/requirements.md)).
- **Seeded content is never sent.** The galaxy, systems, terrain, city layout and kit placement
  are generated from the seed on each side. The wire carries only edits, actions, events and
  snapshots of moving entities.
- **Arbora decides, the city shows.** Facts and permissions come from Arbora through the host.
  The city never authorizes a write itself (constitution R-I and R-IX,
  [CITY-CONTROL-R001](../../specs/control/requirements.md)).

## Files

| Path | Role | State |
|---|---|---|
| `src/source/citySource.ts` | The `CitySource` interface | exists |
| `src/source/arbora.ts` | `createArboraSource(transport)` over an injected transport | exists |
| `src/source/operations.json` | The closed list of Arbora operations the city may call | exists |
| `src/source/demo/` | The demo source, labelled as demo everywhere | exists |
| `src/net/codec.ts`, `channels.ts`, `bandwidth.ts`, `connection.ts` | The wire | planned (ONLINE-R002) |
| `src/server/main.ts`, `wsServer.ts`, `recordStore.ts`, `budget.ts` | The server process | planned (ARCH-R019, ONLINE-R001) |
| `bin/arbora-city-server.mjs` | The server entry point | planned (ARCH-R019) |

## Usage

### The wire, layer by layer

| Layer | What it does | Row |
|---|---|---|
| Codec | One binary envelope for every message kind; refuses bad or oversized input by name and never throws | [CITY-ONLINE-R002.1](../../specs/online/requirements.md) |
| Channels | Reliable ordered (actions, events) and unreliable sequenced (snapshots) | [CITY-ONLINE-R002.2](../../specs/online/requirements.md) |
| Bandwidth | Delta, batching, compression and a per-client token bucket | [CITY-ONLINE-R002.3](../../specs/online/requirements.md) |
| Connection | One state machine with backoff, an outgoing queue and resync | [CITY-ONLINE-R002.4](../../specs/online/requirements.md) |
| Socket | Binary frames only on a minimal WebSocket endpoint | [CITY-ARCH-R019](../../specs/arch/requirements.md) |

The client and the server share one codec and one schema table. Positions are quantised as
[CITY-ARCH-R001](../../specs/arch/requirements.md) says; never send a raw double.

### The server process

One Node process serves one world ([CITY-ARCH-R019](../../specs/arch/requirements.md)). It has one
tick thread, one persistence worker and the generation pool, and no database. World state lives in
memory; snapshots and player records go through `RecordStore`, which writes to object storage in
hosted mode or to files in self-host and dev modes. A restarted process loads the newest snapshot
(constitution R-XII). Capacity numbers live in [CITY-ONLINE-R001.1](../../specs/online/requirements.md).

Game rules are headless modules joined through `GAME_SYSTEMS`, so the browser worker steps them
([CITY-ARCH-R014](../../specs/arch/requirements.md)); where the server steps the world is the
session rows' business.

### The Arbora boundary

1. The host page sets a host object with a `transport` (an `invoke(op, params)` function) and a
   `kitBaseUrl`.
2. The engine wraps that transport in `createArboraSource`. Each call names an operation from
   `operations.json`; anything else is refused.
3. Without a host object, the page mounts the demo source, which is labelled as demo and never
   used as a fallback for a failed live source (constitution R-III and R-X).

```bash
pnpm exec vitest run tests/source
pnpm exec vitest run tests/net tests/server   # once those rows land
```

## Rules that must not be broken

- No `fetch`, `WebSocket`, `EventSource` or `XMLHttpRequest` in `src/engine/` or `src/source/`.
  The host injects the transport ([CITY-PACKAGE-R001.3](../../specs/package/requirements.md)).
  The client socket lives in `src/net/`.
- Arbora data reaches the game only through `CitySource`, never from a worker or the server
  ([CITY-ARCH-R012](../../specs/arch/requirements.md)).
- The engine never branches on a connector, product or tenant name; it maps classes and roles
  (constitution R-II).
- Never put seeded content on the wire. If both sides can compute it from the seed, they do.
- `src/server/**` imports no `three` and uses no DOM global
  ([CITY-ARCH-R013](../../specs/arch/requirements.md)).
- One authority per world; scale by adding worlds, never by sharing one world across processes
  (constitution R-XII).
- In hosted mode the server keeps no durable state on its own disk; the `file` store is refused
  there ([CITY-ARCH-R019](../../specs/arch/requirements.md)).
- Every connection, session and match is an explicit state machine with a test for every edge.
- Admission accepts a host-issued token and nothing else
  ([CITY-ONLINE-R004.5](../../specs/online/requirements.md)).
- The engine never sends telemetry by itself; only through a sink the host supplies
  ([CITY-PERF-R013.4](../../specs/performance/requirements.md)).

## Examples

Deciding what to send when a player places a building in multiplayer:

1. The client sends one `Action` on the reliable channel: the command and its arguments, stamped
   with the tick it saw.
2. The server validates it, applies it through `applyPlayerCommand` in its tick, and records the
   edit.
3. The server sends one `Event` to clients in range. Each client applies the edit to its own
   seeded city. Nobody sends the building mesh, the road layout or the terrain.
4. If the link drops, the client queues the action, reconnects with backoff, sends `Hello` with
   its last acknowledged sequence, and the server answers with a full snapshot and the missed
   events ([CITY-ONLINE-R002.4](../../specs/online/requirements.md)).

A test for step 3 asserts that the encoded event is small and holds no geometry, and that two
clients from the same seed reach equal state digests after applying it.

## Common mistakes

- Sending the whole world state "to be safe". The bandwidth cap fails, and it breaks the
  seed rule.
- Calling Arbora from the server or a worker. Only the host talks to Arbora.
- Adding a WebSocket library. The endpoint is built on Node built-ins only.
- Letting the client decide a hit. The server judges with rewind
  ([CITY-ONLINE-R003.3](../../specs/online/requirements.md)).
- Falling back to the demo source when the live source fails. Show the failure instead.
- Using JSON text frames. The socket refuses text frames.

## Stop and ask when

- A feature seems to need sending data that the seed could produce.
- A row asks the engine or the source to open a connection.
- A row would give one world two authoritative processes.
- A new Arbora operation is needed; that is a change to `operations.json` and its source row first.
