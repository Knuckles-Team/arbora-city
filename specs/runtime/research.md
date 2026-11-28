# CITY-RUNTIME — Research

Findings that support the decisions in [plan.md](plan.md), stated in this platform's terms.

## Tick rate

Decision: 20 Hz with 3 physics substeps (60 Hz effective for vehicles and the walker).

- A fixed tick makes the step independent of the display rate, so replay and saves need no frame data.
- 20 Hz keeps one step under 10 ms with 400 vehicles, 2000 pedestrians and 16384 snapshot slots on the reference laptop. 60 Hz would triple worker load for motion the render already smooths.
- Interpolation shows the world one tick (50 ms) behind. The camera look runs on the render side every frame, so first-person view has no tick delay; only body motion has it.
- Rejected: a variable step tied to the frame. It breaks determinism and makes replay depend on the machine.
- Rejected: 30 Hz. It buys little over 20 Hz with substeps and costs 50% more worker time.

## Snapshot transport

Decision: transferable buffers by default; shared memory when the page is cross-origin isolated.

- A transferred buffer moves with no copy and works on every page. A pool of 3 buffers lets the worker write while the render holds the two it interpolates.
- Shared memory needs the page isolation headers. With them, one shared buffer of 3 slots and two atomic words avoids every post.
- Both paths fill one layout, so consumers never branch.
- Rejected: structured-clone objects per entity. Cloning 16384 entities at 20 Hz costs several milliseconds of main-thread time.
- Rejected: shared memory only. Hosts without the headers would lose the city.

## Render thread

Decision: render in a worker on an offscreen canvas when the browser supports it; otherwise on the main thread; with no GPU, the 2D schematic.

- A render worker keeps the main thread free for DOM panels, input and the source poll.
- The DOM HUD stays on the main thread, so screen readers and keyboard focus work unchanged.
- Picking is a message round trip; one frame of latency is acceptable for a click.
- Rejected: a second, worker-only renderer. Both threads run the same render module.

## Determinism

Decision: one seeded generator in the state, no clock in a step, sorted iteration, positions hashed at 1 mm.

- Rounding before hashing keeps the digest stable across engines that differ in the last float bit.
- A lint block enforces the rule at the source, not only in tests.

## Live saves

Decision: a live city saves no world state of its own.

- The live world is a projection of platform facts; the revisioned snapshot of `fleet.city.presence` is the durable state.
- The viewer's own avatar persists through the presence heartbeat, which already writes a fenced, revisioned record per subject.
- Rejected: a separate city save store. It would be a second store for state the platform already holds.
