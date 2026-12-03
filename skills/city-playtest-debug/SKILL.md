---
name: city-playtest-debug
skill_type: skill
description: >-
  How to run, drive and debug the arbora-city game: the local dev page on the demo source, the
  one-command launch against a local micro Arbora or the live Arbora, the play command that lets an
  agent observe, act, capture and read the console of a running game, the dev model-context tools,
  the debug views and keys, recorded runs, replays and bug-report bundles, the headless playtest,
  and a debugging checklist. Use when you need to see the game working, reproduce a bug, drive the
  game as an agent, or explain a replay digest mismatch. Do NOT use for writing renderer or game
  rule code (use city-engine-threejs or city-game-systems) or for fixing a budget regression (use
  city-performance).
license: MIT
tags: [arbora-city, playtest, debugging, replay]
metadata:
  version: '0.1.0'
---

# Playtest and debug the city

You can run the game in a browser on fake demo data, on a small local copy of Arbora, or on the
real Arbora. An agent can drive a running game from the shell with one command and read what it
sees. Every run is deterministic, so a bug report bundle replays to the same result anywhere.

## When to use

- You changed something and want to see it work in the real game, not only in tests.
- A bug needs reproducing, or a replay reports a digest mismatch.
- An agent must play: observe, send commands, capture a frame, read the console.

## When NOT to use

- Writing the code itself: `city-engine-threejs` or `city-game-systems`.
- A slow frame or a memory budget failure: `city-performance`.

## What exists today and what is planned

The rows below are the contract. Several are not built yet; check before you rely on one
(`ls scripts/`, `grep '"dev' package.json`).

| Command or tool | Row | State |
|---|---|---|
| `pnpm run playtest:headless` | (existing script) | exists |
| `pnpm run playtest:planet` | (existing script) | exists |
| `pnpm dev` | [CITY-PACKAGE-R004.1](../../specs/package/requirements.md) | planned |
| URL parameters | [CITY-PACKAGE-R004.2](../../specs/package/requirements.md) | planned |
| `pnpm dev:sandbox` | [CITY-PACKAGE-R009.2](../../specs/package/requirements.md) | planned |
| `pnpm dev:live` | [CITY-PACKAGE-R009.3](../../specs/package/requirements.md) | planned |
| `node scripts/play.mjs` | [CITY-PACKAGE-R009.4](../../specs/package/requirements.md) | planned |
| Dev model-context tools | [CITY-PACKAGE-R009.5](../../specs/package/requirements.md) | planned |
| Bug report and `scripts/replay.mjs` | [CITY-RUNTIME-R002.4](../../specs/runtime/requirements.md) | planned |
| `record=1`, `replay=<path>` | [CITY-RUNTIME-R002.7](../../specs/runtime/requirements.md) | planned |

## Files

| Path | Role |
|---|---|
| `scripts/playtest-headless.mjs` | Runs the simulation with no browser for a number of ticks |
| `src/embed/main.ts`, `src/embed/index.html` | The page every launch serves |
| `vite.dev.config.ts`, `scripts/dev-host.mjs` | Dev server and dev host (planned) |
| `scripts/dev-sandbox.mjs`, `scripts/dev-live.mjs` | The two launches (planned) |
| `scripts/play.mjs` | The agent play command (planned) |
| `src/embed/devTools.ts` | Dev model-context tools (planned) |

## Usage

### Run the game

```bash
pnpm run playtest:headless --seed 42 --ticks 240   # no browser, prints one JSON result
pnpm dev                     # demo source, loopback only, hot reload
pnpm dev:sandbox             # local micro Arbora with local connectors, then the page
pnpm dev:live                # signs you in to the live Arbora, then the page
pnpm dev:live -- --logout    # forget the stored sign-in
```

`pnpm dev` mounts the demo source. `dev:sandbox` and `dev:live` serve the page through a dev host
that keeps any credential on the server side; the page never sees a token
([CITY-PACKAGE-R009.1](../../specs/package/requirements.md)).

Page URL parameters ([CITY-PACKAGE-R004.2](../../specs/package/requirements.md)): `seed`,
`scenario`, `speed`, `time`, `quality`, `source`. Pass-through names: `hud`, `renderer`, `record`,
`replay`. A bad value shows the banner `Bad query: <param>` and mounts no city. Demo-only names
are refused with `source=host`.

### Drive a running game as an agent

```bash
node scripts/play.mjs serve --url <page URL printed by pnpm dev>
node scripts/play.mjs observe                  # what the player can see now
node scripts/play.mjs actions                  # the verbs available, with constraints
node scripts/play.mjs command '{"family":"world","verb":"focus", ...}'
node scripts/play.mjs debug '{"type":"stepPaused","ticks":10}'
node scripts/play.mjs perf                     # the performance sample
node scripts/play.mjs state                    # the state snapshot
node scripts/play.mjs capture shot.png         # PNG of the canvas
node scripts/play.mjs report bug.json          # bug report bundle
node scripts/play.mjs console                  # console messages and errors since last call
node scripts/play.mjs stop
```

Each verb prints one JSON line. The exact command shapes come from `actions` and from
[CITY-CONTROL-R004.2](../../specs/control/requirements.md); the JSON above is illustrative. A verb
whose handle method is missing returns `HANDLE_METHOD_MISSING`. A verb with no server running
exits with `PLAY_SERVER_DOWN`. Debug commands work only in the sandbox
([CITY-CONTROL-R004.4](../../specs/control/requirements.md)).

In the dev page, a browser with model-context support also gets the tools `city_observe`,
`city_actions`, `city_command`, `city_debug`, `city_perf` and `city_state`, which call the same
handle methods ([CITY-PACKAGE-R009.5](../../specs/package/requirements.md)).

### Debug views and keys

| Key or query | Shows | Row |
|---|---|---|
| `F3`, `?hud=perf` | Performance HUD and pass breakdown | [CITY-PERF-R007](../../specs/performance/requirements.md) |
| `F4`, `?hud=debug` | Tick rate, worker lag, event tail, selection mapping | [CITY-PERF-R011.6](../../specs/performance/requirements.md) |
| `F9` | Frame capture to a file | [CITY-PERF-R011.2](../../specs/performance/requirements.md) |
| `?renderer=webgl2` | Force a backend | [CITY-RENDER-R001.1](../../specs/render/requirements.md) |
| `?profile=phone` | Force a device profile | [CITY-ARCH-R016](../../specs/arch/requirements.md) |

### Record, report and replay

1. Open the page with `record=1` to keep the whole run.
2. Press `Export report` in the HUD (or `play.mjs report`). The bundle holds the seed, the start
   save, the input log, the digests, the perf sample and the last frame capture
   ([CITY-RUNTIME-R002.4](../../specs/runtime/requirements.md)).
3. Replay offline with `node scripts/replay.mjs bug.json`. Exit 0 means every digest matched; a
   divergence prints its first tick; a malformed bundle exits with its own code.
4. Or replay in the page with `replay=<same-origin path>`: the badge `REPLAY` shows and the page
   reports `Matched` or the first divergent tick
   ([CITY-RUNTIME-R002.7](../../specs/runtime/requirements.md)).

## Debugging checklist

Work down the list; stop at the first step that explains the bug.

1. **Console tail.** `play.mjs console`. An uncaught error usually names the file.
2. **State.** `play.mjs state` and `observe`: is the entity there, in the state you expect?
3. **Perf sample.** `play.mjs perf`: is the tick rate normal? A stalled worker looks like a logic bug.
4. **Frame capture.** `F9` or `play.mjs capture`: is the thing drawn, hidden or culled?
5. **Debug view.** `F4`: did the event that should have changed it arrive (event tail)?
6. **Replay.** Export a report and replay it in Node. If it matches, the bug is deterministic:
   write a failing test from the same seed and inputs. If it diverges, find the first divergent
   tick, then look for a clock read, `Math.random`, `Math.sin`, or a `Map` iterated in insertion
   order in the code that ran at that tick
   ([CITY-RUNTIME-R002.1](../../specs/runtime/requirements.md),
   [CITY-ARCH-R015](../../specs/arch/requirements.md)).
7. **Backend.** Retry with `?renderer=webgl2`. A bug on one backend only is a renderer bug.

## Rules that must not be broken

- The dev server binds loopback only; any other host exits `DEV_HOST_NOT_LOOPBACK`
  ([CITY-PACKAGE-R004.1](../../specs/package/requirements.md)).
- No token reaches the page, a log line or stdout ([CITY-PACKAGE-R009.1](../../specs/package/requirements.md),
  [CITY-PACKAGE-R009.3](../../specs/package/requirements.md)).
- `window.arboraCityHandle` and the dev tools exist only in a dev build
  ([CITY-PACKAGE-R004.3](../../specs/package/requirements.md)).
- Demo is never a fallback: a missing host refuses `HOST_MISSING` (constitution R-X).
- Debug commands never appear in the player action list.
- A bug fix lands with a test that reproduces it from a seed, not only a manual check.

## Examples

A car vanishes at an intersection, but only sometimes:

```bash
pnpm dev
node scripts/play.mjs serve --url <page URL>
node scripts/play.mjs console      # -> no errors
node scripts/play.mjs report car.json
node scripts/replay.mjs car.json   # -> diverges, prints the first divergent tick
```

The replay diverges, so the simulation is not deterministic. At that tick the traffic step picks
the next car from a `Set` in insertion order. Sort by id before iterating, add a test that steps
the same seed twice and compares digests, and replay the bundle again until it matches.

## Common mistakes

- Debugging on the live Arbora first. Reproduce on `pnpm dev` with a fixed seed.
- Reading `state` while the game runs and expecting the same numbers twice. Use
  `debug stepPaused` in the sandbox for exact steps.
- Forgetting `stop`. The headless browser keeps running.
- Pasting a bug report with live data into a public issue. Live bundles strip secret attribute
  names, but check before sharing.

## Stop and ask when

- A planned command you need does not exist yet and no row you are building adds it.
- The sandbox launch exits with `SANDBOX_CLI_MISSING` or `SANDBOX_START_FAILED` and the summary
  does not say why.
- A replay diverges in one browser engine and matches in another.
