# Concepts in arbora-city

This document is the reference for twelve concepts the city relies on — game
feel, perceived latency, UI honesty, and formal system properties. Each entry
gives the definition, what this codebase promises today (with code references,
honestly — nothing is claimed that is not in the tree), and what this pass adds.

Nothing here is a new spec row. The primitives are deliberately small, pure and
un-wired; wiring them into the tick, the movement systems, the HUD, the audio
engine or the transport is spec work with its own rows. The city's rule stands:
no behavior appears here ahead of its owning row.

---

## Game feel

### Coyote time

**Definition.** A grace window after a jump leaves the ground in which a jump
input is still honored. It exists so the player can still act on a ledge edge
rather than punishing a one-frame-late tap.

**Where the city uses it.** The city has gravity
(`src/game/physics/gravity/apply.ts`, `applyGravity`) and a jump animation
(`src/game/animations/character/jump.ts`, which plays `jump` and sets the
animation state), but no movement system that senses ground contact yet. So
today coyote time is *not* a lived mechanic — it was missing, and this pass
adds the primitive.

**What this pass adds.** `src/engine/core/feel.ts` — `CoyoteWindow`. The API:
`leaveGround(nowMs)`, `land(nowMs)`, `grounded()`, `remainingGraceMs(nowMs)`,
`allowsJump(nowMs)`. Grace defaults to 100 ms and is configurable. The
`grounded() || remainingGraceMs > 0` rule is the whole mechanic.
**Tested** in `tests/engine/feel.test.ts` — the default before landing, the
inside/edge/outside of the window, the remaining-grace countdown, re-arm after
landing, and the zero-grace closure.

### Hitstop

**Definition.** A short freeze of the simulation at the moment of impact —
the game pauses so the hit reads. Hitstop is what makes a landed hit *land*
instead of looking like a frame lost in a blur of movement.

**Where the city uses it.** The simulation ticks at a fixed 50 ms
(`src/engine/runtime/replay.ts`, `TICK_MS = 50`, `createSimTicker`) and
`tickSim` advances the world; nothing freezes it. Impacts happen in the
weapons layer (`src/game/weapons/weapons/explosives/rocket.ts` detonates on
impact) and in any future combat, but no freeze exists.

**What this pass adds.** `src/engine/core/feel.ts` — `Hitstop`, the freeze
authority. The API: `impact(atFrame, nowMs)` opens the freeze at the impact
frame; `isFrozen(nowMs)` reports the freeze; `untilMs()` returns the release
timestamp; `impactFrame()` returns the frame the impact landed at; `release()`
cancels a freeze. The freeze must be wired into the caller (the sim skips its
advance while `isFrozen(nowMs)`) — see `docs/concepts.md` § Impact frame.
**Tested** in `tests/engine/feel.test.ts` — freeze opens at the impact frame
and releases after `freezeMs`, release clears state, a later impact replaces a
pending one, and impact frames are never silently dropped.

### Impact frame

**Definition.** The frame on which the freeze opens — the frame the player
sees as the moment the impact lands. Without naming it, hitstop has no
anchor; the freeze reads as a bug with no cause.

**Where the city uses it.** The frame is the granularity the ticker advances
at (`createSimTicker`, one `onTick` per completed tick in
`src/engine/runtime/replay.ts`). No implementation anchors the impact at a
frame today.

**What this pass adds.** `Hitstop.impact(atFrame, nowMs)` records the frame
the impact landed at (`impactFrame()`), so the impact is a first-class,
readable point in the tick — not a moment in time that has no anchor. The
freeze then releases after `freezeMs`. **Tested** alongside hitstop in the
same file, including the case where a second impact replaces the first
pending freeze.

---

## Perception and UI

### Perceived latency

**Definition.** The latency the player actually feels — the time from an
input to the frame the player sees the change, not the time the system takes.

**Where the city uses it.** The city runs a fixed 20 Hz simulation
(`TICK_MS`, `src/engine/runtime/replay.ts`) and renders from the same world
state through the frame loop (`src/engine/core/runtime.ts`). The debug view
reads a fixed 120-frame lag window and a 5 s tick-rate window plus a bounded
event tail (`src/engine/core/perf.ts`: `NumberRing`, `LAG_FRAMES = 120`,
`TICK_RATE_WINDOW_MS = 5000`, `tickRate`, `eventTail`, `percentile`).

**What this pass adds.** No function — the concept is documented and named,
and it is deliberately *not* faked. The performance rings already measure the
lag honestly; a perceived-latency figure (input → visible frame) is real
work that needs its own row and is not claimed here.

### Optimistic UI

**Definition.** The player sees the effect of a command immediately, before
the engine confirms it, with a rollback if the engine refuses. The player
never sees a spinner; they see their intent, then the truth.

**Where the city uses it.** The control surface currently refuses actions
until they apply — every verb in `src/engine/control/descriptors.ts` carries a
constraints string and only the verbs in `APPLIES` are live ("Refuses
PREREQUISITE_UNMET until its game system lands"). The card is decided without
the confirmation.

**What this pass adds.** `src/engine/core/optimistic.ts` — `OptimisticAction`.
States: `idle → pending → applied | failed`. The API: `apply(preview)` (only
from idle/pending), `confirm()` (pending → applied; the preview becomes the
real value), `fail()` (pending → failed; the preview is discarded),
`reset()`, `preview()`. **Tested** in `tests/engine/optimistic.test.ts` —
preview visible before confirm, preview discarded on fail, illegal transitions
throw, reset to idle, stale preview replaced by a fresh pending one.

### Progressive disclosure

**Definition.** The UI shows the minimal honest information first and reveals
more on demand — a flat wall of data with no layer breaks focus; a reveal
gate makes the tool readable.

**Where the city uses it.** The debug view is the honest example today: it
admits a bounded event tail (`EVENT_TAIL = 20`, newest first, keys only,
values never — `src/engine/core/perf.ts` `eventTail`) and the 120-frame lag
window rather than an ever-growing log. The HUD panels (`src/game/hud/`) are
small focused widgets rather than one wall of state.

**What this pass adds.** No function — this is a design rule about the HUD
and the debug view, not a data structure, and it is not claimed to be
implemented everywhere. The rule: every view shows only what the player
needs, and reveals the rest on demand. **Enforced honestly:** the event tail
never grows (it is bounded at 20 and newest-first), so the debug section is
already progressive.

### Information scent

**Definition.** The UI signals, before the player touches it, what a control
is expected to do — information the player needs to form a correct
expectation before the action.

**Where the city uses it.** The control surface is the honest example: every
verb carries an `ActionDescriptor` (`name`, `family`, `inputSchema`,
`constraints`) in `src/engine/control/descriptors.ts`, so a host or a player
knows the verb's shape and constraints before sending it. The bounded
observation (`src/engine/control/observe.ts`, 200 entities within 500 m,
64 KiB, stable ids) refuses to show an entity the viewer cannot read — the
scent is a promise that the rest of the screen is honest.

**What this pass adds.** No function — the scent is a contract between the
control surface and its consumers, and it is already carried by the descriptor
list. The discipline this concept adds: a descriptor is never rendered or
registered without its constraints; a verb's constraints are never
"unknown".

### Graceful degradation

**Definition.** When a source fails, the system falls back through a known,
ordered list of tiers — it never goes fully dark for one failed piece.

**Where the city uses it.** The honest today: `src/game/networking/networking/disconnect.ts`
(`GracefulDisconnect`) performs a graceful disconnect and waits for the
connection to close; `src/game/networking/networking/connection.ts` closes a
WebSocket gracefully; `src/game/networking/networking/bandwidth/decompress.ts`
handles compressed and uncompressed data "gracefully". These are graceful
*disconnects*, but there is no ordered fallback *chain* — a failed audio
source does not yet select a fallback.

**What this pass adds.** `src/engine/core/degradation.ts` — `firstAvailable`.
Tiers run in order; the first success returns `{ ok, tier, value, errors }`;
failures are recorded by name and returned; the caller is never thrown. Zero
tiers is a valid empty result, not a crash. **Tested** in
`tests/engine/degradation.test.ts` — success at the first tier, fall-through
with the error recorded, total failure reports the full error list, and no
tier ever throws out of the chain.

---

## Formal properties

### Liveness

**Definition.** Something eventually happens — the system makes progress
rather than stopping. Liveness is the "eventually" half of correctness.

**Where the city uses it.** The city's progress is the tick: `createSimTicker`
(`src/engine/runtime/replay.ts`) completes ticks on every substep and calls
`onTick(tick)` exactly once per completed tick, so the sim always advances
toward 20 ticks per second at speed 1, enforced by the live runtime and the
offline replay on the same ticker. The lobby gives the same story in the
session layer: on a host leave, control is promoted to the earliest-joined
remaining member (`src/game/join/lobby/leave.ts`) and never stalls silently.

**What this pass adds.** No new function — the liveness property is
documented, and it is deliberately *not* claimed as tested beyond the tests
the ticker and lobby already carry. What the concept adds as a rule: the
city must never reach a state where the sim stops advancing while the game
is alive.

### Deadlock freedom

**Definition.** The system never reaches a state in which all parties wait
forever on each other. Deadlock freedom is the liveness-shaped property that
no two loops wait on each other.

**Where the city uses it.** The honest statement is by construction, not by
proof: the city has one writer to the world (the sim worker drives
`tickSim` through `world` — see `src/engine/runtime/replay.ts` and
`src/engine/core/sim.ts`), there are no locks to deadlock, no lock-ordering
rules to get wrong, and no two threads blocking on each other. The
worker-driven step is bounded (substep cap, `SIM_SUBSTEP_GAME_S`).

**What this pass adds.** No new function. The documented discipline for the
runtime: any future async step must have a response path and a bound, never
a waiter with no responder. The concept is named so a future change to the
worker cannot quietly introduce a deadlock.

### Linearizability

**Definition.** Every operation appears to take effect instantaneously at
some point between its invocation and its response — the memory model the
player experiences.

**Where the city uses it.** The city's world state is single-writer: the
sim step writes the world, the tick boundary is the atomic point at which
every read happens, and the control surface ticks at 20 Hz
(`CONTROL_TICK_S = 0.05`, `src/engine/control/inputBatch.ts`) so a batch of
samples is applied through one input path per tick. A read at any tick sees a
consistent state — an "as if" point at that tick — which is exactly the
linearizability contract.

**What this pass adds.** No new function — linearizability is the invariant
the single-writer sim already is, not a feature to add. The discipline: do
not introduce a second writer to the world; do not read the world at a
fractional tick.

### Vacuously true

**Definition.** A universal statement is true when its set is empty —
"every building has a door socket" is true because there are no buildings.
A vacuous pass is silent: it looks like a proof and proves nothing.

**Where the city uses it.** In the test discipline behind universal
assertions, e.g. tests that iterate over a list of objects and assert a
property of every one. The city has such rows: the kit sockets row
(`tests/kit/sockets.test.ts`-shaped, CITY-KIT-R002) asserts every building
has a door socket on the grid, and the lobby members test asserts every
member is present — both only meaningful when the set is non-empty.

**What this pass adds.** The discipline and an honest guard used by the new
tests: `nonVacuous(count, what)` in `tests/engine/feel.test.ts` asserts the
set is non-empty before the universal assertion runs, so a broken fixture
reports a visible failure instead of a silent pass. The rule for this
concept: every universal assertion in this repository asserts a non-empty
set first.

---

## Scope note

Eleven of the twelve concepts are properties of the codebase, deliberately
not implemented as new engines; three of them (coyote time, hitstop,
optimistic UI, graceful degradation) are deliberately new, pure and
un-wired primitives, each with unit tests. None of the new primitives is
wired into the tick, the movement systems, the HUD or the audio engine yet —
wiring is spec work with its own owning rows, and nothing here is claimed to
be more than it is.
