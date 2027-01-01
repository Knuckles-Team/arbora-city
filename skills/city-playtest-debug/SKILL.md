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
| `pnpm dev` | [CITY-PACKAGE-R004.1](../../specs/package/requirements.md) | built |
| URL parameter `seed`; the others are planned | [CITY-PACKAGE-R004.2](../../specs/package/requirements.md) | partly built |
| `pnpm dev:sandbox` | [CITY-PACKAGE-R009.2](../../specs/package/requirements.md) | built |
| `pnpm dev:live` | [CITY-PACKAGE-R009.3](../../specs/package/requirements.md) | built |
| The play command | [CITY-PACKAGE-R009.4](../../specs/package/requirements.md) | planned |
| Dev model-context tools | [CITY-PACKAGE-R009.5](../../specs/package/requirements.md) | planned |
| Bug report and its replay | [CITY-RUNTIME-R002.4](../../specs/runtime/requirements.md) | planned |
| `record=1`, `replay=<path>` | [CITY-RUNTIME-R002.7](../../specs/runtime/requirements.md) | planned |

## Files

| Path | Role |
|---|---|
| `scripts/playtest-headless.mjs` | Runs the simulation with no browser for a number of ticks |
| `src/embed/world.ts`, `src/embed/index.html` | The page every launch serves |
| `vite.dev.config.ts`, `scripts/dev-host.mjs` | Dev server and dev host |
| `scripts/dev-sandbox.mjs`, `scripts/dev-live.mjs` | The two launches |

## Usage

### Run the game

```bash
pnpm run playtest:headless --seed 42 --ticks 240   # no browser, prints one JSON result
pnpm dev                     # the page alone, loopback only, hot reload
pnpm dev:sandbox             # local micro Arbora with local connectors, then the page
pnpm dev:live                # signs you in to the live Arbora, then the page
pnpm dev:live -- --logout    # forget the stored sign-in
```

`pnpm dev` serves the page without a host; run `pnpm run kit:build` and `pnpm run planet:build` first. `dev:sandbox` and `dev:live` serve the page through a dev host
that keeps any credential on the server side; the page never sees a token
([CITY-PACKAGE-R009.1](../../specs/package/requirements.md)).

The page reads `seed`, `terrain` and `instance` from its address. Without a seed it opens the last
world of the browser, or a random one. Use `instance` for a separate save. A malformed seed is
refused with `BAD_QUERY`.

### Drive the page as an agent

Use a browser test: `e2e/world.browser.ts` and `e2e/planet.browser.ts` show how to found a
settlement, walk it and read the state the page puts on its canvas. Run them with
`pnpm exec playwright test --config=e2e/world.config.ts`. The play command, the debug keys, and
recording and replay are planned rows.

## Debugging checklist

Work down the list; stop at the first step that explains the bug.

1. **Console.** An uncaught error usually names the file.
2. **State.** Read the canvas data attributes: is the page in the state you expect?
3. **Simulation alone.** Run `pnpm run playtest:headless` with the same seed. If the fault shows
   there, write a failing test from that seed. If two runs differ, look for a clock read,
   `Math.random`, `Math.sin`, or a `Map` iterated in insertion order
   ([CITY-RUNTIME-R002.1](../../specs/runtime/requirements.md),
   [CITY-ARCH-R015](../../specs/arch/requirements.md)).
4. **Picture.** Take a screenshot: is the thing drawn, hidden or culled?

## Rules that must not be broken

- The dev server binds loopback only; any other host exits `DEV_HOST_NOT_LOOPBACK`
  ([CITY-PACKAGE-R004.1](../../specs/package/requirements.md)).
- No token reaches the page, a log line or stdout ([CITY-PACKAGE-R009.1](../../specs/package/requirements.md),
  [CITY-PACKAGE-R009.3](../../specs/package/requirements.md)).
- Debug commands never appear in the player action list.
- A bug fix lands with a test that reproduces it from a seed, not only a manual check.

## Examples

A settlement shows different stock after the same number of days:

```bash
pnpm run playtest:headless --seed 42 --ticks 30
pnpm run playtest:headless --seed 42 --ticks 30
```

The two results differ, so the step is not deterministic. Find the unordered iteration or the clock
read, and add a test that steps the same seed twice and compares the results.

## Common mistakes

- Debugging on the live Arbora first. Reproduce on `pnpm dev` with a fixed seed.
- Pasting a bug report with live data into a public issue. Live bundles strip secret attribute
  names, but check before sharing.

## Stop and ask when

- A planned command you need does not exist yet and no row you are building adds it.
- The sandbox launch exits with `SANDBOX_CLI_MISSING` or `SANDBOX_START_FAILED` and the summary
  does not say why.
- A replay diverges in one browser engine and matches in another.
