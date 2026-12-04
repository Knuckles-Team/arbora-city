---
name: city-game-systems
skill_type: skill
description: >-
  How to write a game rule under src/game in arbora-city: one GameSystem per domain joined through
  the GAME_SYSTEMS list on the step host, player commands routed through applyPlayerCommand, seeded random numbers and
  detmath for bit-exact simulation, fixed-size pools with no allocation per tick, and the headless
  boundary that lets the same rule run in the browser worker and on the session server. Use when a
  row adds or changes a rule, a command family or the tick under src/game or src/engine/runtime.
  Do NOT use for drawing (use city-engine-threejs), the wire or the server process (use
  city-client-server), or Rust kernels (use city-planet-rust).
license: MIT
tags: [arbora-city, simulation, determinism, game-rules]
metadata:
  version: '0.1.0'
---

# City game systems

A game rule (combat, vehicles, citizens, crafting and so on) is plain TypeScript that changes the
simulation state once per tick. It runs in the simulation worker in single player and in the
session server in multiplayer, so it must give the same result on every machine. This skill shows
how a rule joins the tick, how commands reach it, and the rules that keep it deterministic and fast.

## When to use

- A row under `src/game/<domain>/`, or one that names `step`, `GAME_SYSTEMS` or `applyPlayerCommand`.
- A row in a gameplay spec: combat, driving, npc, craft, progression, empire and similar.

## When NOT to use

- Drawing the result: `city-engine-threejs`. Game rules never import `three`.
- The server process, replication or the wire: `city-client-server`.
- A numeric kernel in Rust: `city-planet-rust`.

## Key ideas for a beginner

- **Tick**: one fixed step of simulated time. The simulation advances in ticks, never by the
  screen's frame rate ([CITY-RUNTIME-R001.1](../../specs/runtime/requirements.md)).
- **`GameSystem`**: an object with an `id`, a `step` and optional command handlers.
  Each domain exports at most one ([CITY-ARCH-R014](../../specs/arch/requirements.md)).
- **`GAME_SYSTEMS`**: the frozen, ordered list of every system, set on `StepHost.systems` by the worker. `step` calls each one in that order.
  A domain is wired only when its system is in this list.
- **Command family**: a group of player verbs (`vehicle`, `npc`, `world`...). Exactly one system
  handles each family ([CITY-CONTROL-R004.2](../../specs/control/requirements.md)).
- **Determinism**: the same seed and the same inputs give the same bits on every browser and on
  Node. This makes replays, bug reports and multiplayer possible
  ([CITY-ARCH-R015](../../specs/arch/requirements.md),
  [CITY-RUNTIME-R002.1](../../specs/runtime/requirements.md)).

## Files

| Path | Role | State |
|---|---|---|
| `src/game/<domain>/system.ts` | The one `GameSystem` of the domain | per row |
| `src/engine/runtime/gameSystems.ts` | `GameSystem`, `createGameSystems`, `GAME_SYSTEMS`, `commandOwner` | planned (ARCH-R014) |
| `src/engine/runtime/step.ts` | `step(state, inputs, tickMs, host)`, `StepHost` and `SimState` | built (RUNTIME-R001.1) |
| `src/engine/control/playerCommands.ts` | `PlayerCommand`, `applyPlayerCommand` | built (CONTROL-R004.2) |
| `src/engine/core/prng.ts` | The seeded generator | exists |
| `src/engine/arch/detmath.ts` | `dsin`, `dcos`, `datan2`, `dexp`, `dlog`, `dpow` | planned (ARCH-R015) |
| `src/engine/arch/pool.ts` | `createPool(size, make, reset)` | planned (ARCH-R017) |
| `eslint.config.ts` | The `boundaries` and `simDeterminism` blocks | partly planned |

## Usage

### Add a rule to a domain

1. Read the row and its `Depends:` rows. Note the domain folder, the state fields and the test.
2. Write the test first under `tests/` at the row's `path::name`. Drive the system through
   `step`, never through the browser.
3. Edit `src/game/<domain>/system.ts`. Put the per-tick logic in `step` and the verb logic in
   `commands[<family>]`.
4. If the domain is new, add its system to `GAME_SYSTEMS` at the position the join row fixes.
   Do not invent a new position.
5. Run the checks:

```bash
pnpm run lint          # boundaries and determinism rules
pnpm run typecheck
pnpm exec vitest run tests/game/<domain>
pnpm test
```

### How a command travels

`CityHandle.command(cmd)` or an agent's play command -> `applyPlayerCommand(cmd)` -> a `command` input to the worker -> the handler
of the one system that registered `cmd`'s family inside `step` -> the state change lands on that tick. A
repeated `requestId` returns the first result and changes nothing. A command never writes to
Arbora; platform writes go through the control flow ([CITY-CONTROL-R001](../../specs/control/requirements.md)).

## Rules that must not be broken

- One `GameSystem` per domain, exported from `system.ts`, joined only through `GAME_SYSTEMS`. No other
  code advances game state ([CITY-ARCH-R014](../../specs/arch/requirements.md)).
- Commands enter only through `applyPlayerCommand`. Two systems claiming one family fail at load
  with `SYSTEM_FAMILY_CONFLICT` ([CITY-ARCH-R014](../../specs/arch/requirements.md),
  [CITY-CONTROL-R004.2](../../specs/control/requirements.md)).
- Headless: `src/game/**` (except `ui/`, `hud/`, `renderer/`) imports no `three`, nothing from the
  render folders and no `src/source/**`, and touches no `document`, `window` or `HTMLElement`
  ([CITY-ARCH-R013](../../specs/arch/requirements.md)).
- No clock and no unseeded randomness inside a step: no `Math.random`, `Date`, `performance.now`,
  `setTimeout`. Time is the tick count times the tick length. Random numbers come from the
  seeded generator carried in the state ([CITY-RUNTIME-R002.1](../../specs/runtime/requirements.md)).
- Only IEEE-exact math in the simulation. Use `detmath` for trigonometry, powers, exponentials and
  logarithms; never `Math.sin`, `Math.pow` or the `**` operator
  ([CITY-ARCH-R015](../../specs/arch/requirements.md)).
- Iterate a `Map` or `Set` in id order, never insertion order.
- No allocation per tick: scratch values at module level, typed arrays for large entity sets,
  pools for short-lived things ([CITY-ARCH-R017](../../specs/arch/requirements.md)).
- Every lifecycle (a mission, a craft job, a match) is an explicit state machine with one
  `transition` function and a test for every edge (constitution R-VI).

## Examples

A small `fuel` rule in the vehicles domain, written to the rules above:

```ts
// spec: CITY-DRIVING-R0xx (use the real row id)
import type { GameSystem } from '../../engine/runtime/gameSystems'
import { dsin } from '../../engine/arch/detmath'

const FAMILY = 'vehicle' as const

export const vehiclesSystem: GameSystem = {
  id: 'vehicles',
  step(state, tickMs) {
    const { fuel, throttle, count } = state.vehicles
    for (let i = 0; i < count; i++) {        // no closures, no new arrays
      fuel[i] = Math.max(0, fuel[i] - throttle[i] * BURN_PER_MS * tickMs)
    }
    state.vehicles.sway = dsin(state.tick * SWAY_RATE)  // detmath, not Math.sin
  },
  commands: {
    [FAMILY]: (state, cmd) => enterOrExit(state, cmd),   // runs inside `step` for a `command` input
  },
}
```

`BURN_PER_MS` and `SWAY_RATE` come from the row; never pick them yourself. The test steps the
system a fixed number of ticks from a fixed seed and asserts the exact fuel values, then runs the
same steps twice and asserts equal digests.

A pool for projectiles:

```ts
// spec: CITY-ARCH-R017
const projectiles = createPool(PROJECTILE_POOL_SIZE, makeProjectile, resetProjectile)
const p = projectiles.acquire()   // never `new Projectile()` inside step
// ... later, when it hits:
projectiles.release(p)
```

## Physics and navigation engines

Game rules never call the physics or navigation engine directly. Rays, overlaps, contacts, characters
and vehicles go through `CollisionWorld` and the other types of `src/engine/physics/types.ts`
([CITY-AVATAR-R009](../../specs/avatar/requirements.md)). Paths and crowds go through
`hierRoute.find` and `stepCrowd` ([CITY-TRAFFIC-R008](../../specs/traffic/requirements.md)). Only
`src/engine/physics/jolt/` imports Jolt and only `src/engine/nav/recast/` imports Recast, and no
engine type may appear under `src/game/` (constitution R-XIII, lint block `upstream-seams`).

## Common mistakes

- Importing a helper that imports `three`. Lint catches it; move the math into a headless module.
- Using `Math.random()` "just for a little variation". Replays then diverge at that tick.
- Using `array.map` or `filter` inside `step`. Each call allocates a new array.
- Keeping state in a module variable instead of `SimState`. The server runs many sessions and
  the replay starts from a save, so hidden state breaks both.
- Handling a verb by reading DOM input directly. Input arrives as tick-stamped `SimInput`.
- Writing the code before the test. The test is the contract; write it first.

## Stop and ask when

- The rule needs a value (a speed, a cost, a limit) the row does not state.
- Two domains both seem to own the same command family.
- The rule needs a math function that `detmath` does not provide.
- The rule seems to need the network, the DOM or Arbora data inside a step.
