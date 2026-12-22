# CITY-ARCH — Spatial simulation and streaming architecture

The campaign tells one story across atlas inspection, city management, driving, flight and first-person play. Those views query the same entities, clock and save. Renderer memory, resource downloads, generation work and detailed simulation stay bounded when the world grows.

The [game vision](../VISION.md) defines the experience, and the [release profiles](../../docs/vision-reconciliation.md#release-gates) define measurable performance. CITY-MULTISCALE owns transitions, CITY-COSMOS owns the astronomical catalog, CITY-PLANET owns terrain and CITY-RUNTIME owns the clock and persistence.


## Delivery mapping

Component: Arbora City spatial architecture
Part: city.game — Open-ended game
Depends-on: CITY-RUNTIME-R001.1, CITY-RUNTIME-R003.1

## User Scenarios & Testing

### User Story 1 - The world stays continuous from globe to doorstep (Priority: P1)

A player zooms from a fully framed planet to the same city hall entrance, and lands from orbit and walks in, with no jump in identity or position.

**Acceptance Scenarios**:

1. **Given** a founded site, **When** the player zooms from city hall to the whole globe and back, **Then** the same entrance is in frame with the same ids.
2. **Given** a saved position in orbit, **When** the player lands and restarts from the save, **Then** body, site, building and avatar ids match at every step.

### User Story 2 - Work stays bounded as the world grows (Priority: P1)

A player on a phone and a host on a small server keep a steady frame and tick while streaming and remote settlements run.

**Acceptance Scenarios**:

1. **Given** 100 queued tile requests, **When** the camera jumps, **Then** 64 stay queued, 2 run and expired work is discarded.
2. **Given** one colony demoted to a summary, **When** a day runs, **Then** ledger totals equal the active run.

### User Story 3 - A moving interior stays one place (Priority: P2)

A player walks a turning ship, sits, stands and exits at a berth with one owner of the character at all times.

**Acceptance Scenarios**:

1. **Given** a ship turning at 0.2 rad/s, **When** the player exits at a berth, **Then** the inherited velocity matches the berth within 1%.

### User Story 4 - An implementer never chooses a language, a thread or a budget (Priority: P1)

A developer picking up any row finds the language, the place the code runs, the module it may import, the way it joins the tick and the budget it must meet already decided.

**Acceptance Scenarios**:

1. **Given** a row under `src/game/`, **When** the developer wires it, **Then** its system joins `StepHost.systems` through `GAME_SYSTEMS` and its commands route through `applyPlayerCommand` and a `command` input with no new entry point.
2. **Given** a `three` import added to a game rule, **When** lint runs, **Then** it fails with the boundary rule.
3. **Given** a phone, **When** the city mounts, **Then** the `phone` profile sets the backend, the tier and every budget.

### Edge Cases

- A missing collision tile leaves the actor in `Degraded` with the last valid frame.
- A newer travel request supersedes a queued older one by request id.
- A graphics context loss rebuilds from the authoritative frame.
- A dismount without clearance data is refused and the player stays seated.
- An upstream module whose digest differs refuses `KERNEL_UNAVAILABLE`, and the modes that need it refuse.

## Requirements

- **FR-001**: Identifiers, random streams and serialised records follow the state contracts. Rows: `CITY-ARCH-R001`.
- **FR-002**: Large positions are addresses and frame offsets, never float32 vertex data. Rows: `CITY-ARCH-R002`.
- **FR-003**: Local frames rebase at tick boundaries and attach to moving vessels. Rows: `CITY-ARCH-R003`.
- **FR-004**: Travel hands one actor between frames through one machine. Rows: `CITY-ARCH-R004`.
- **FR-005**: Streaming work is prioritised, bounded and discardable. Rows: `CITY-ARCH-R005`.
- **FR-006**: Simulation runs at fixed rates and demotes remote areas to summaries. Rows: `CITY-ARCH-R006`, `CITY-ARCH-R007`.
- **FR-007**: Six acceptance scenarios prove the continuous path, frames under stress and scale. Rows: `CITY-ARCH-R008`, `CITY-ARCH-R009`, `CITY-ARCH-R010`.
- **FR-008**: The toolchain and languages are closed, and every kind of work has one place to run. Rows: `CITY-ARCH-R011`, `CITY-ARCH-R012`.
- **FR-009**: Module boundaries are lint errors, and game systems join the worker's fixed tick and the player command union through the step host. Rows: `CITY-ARCH-R013`, `CITY-ARCH-R014`.
- **FR-010**: Simulation math is bit-identical across engines, and hot paths allocate nothing. Rows: `CITY-ARCH-R015`, `CITY-ARCH-R017`.
- **FR-011**: Three device profiles carry every budget. Rows: `CITY-ARCH-R016`.
- **FR-012**: Numeric kernels run as WebAssembly behind one loader, and the session server is one Node process. Rows: `CITY-ARCH-R018`, `CITY-ARCH-R019`.
- **FR-013**: Upstream physics and navigation engines load as pinned WebAssembly behind one seam and step deterministically. Rows: `CITY-ARCH-R020`.

## Success Criteria

- **SC-001**: Forward and inverse frame transforms agree within 1 mm at the antimeridian. Rows: `CITY-ARCH-R002`.
- **SC-002**: A rebase changes no id and moves no world position by more than 1 mm. Rows: `CITY-ARCH-R003`.
- **SC-003**: The handoff switches actor ownership exactly once. Rows: `CITY-ARCH-R004`.
- **SC-004**: One day with a colony active and demoted gives equal ledger totals. Rows: `CITY-ARCH-R006`, `CITY-ARCH-R010`.
- **SC-005**: Two runs of `step` over one seed and one input log give equal state digests over 100 ticks. Rows: `CITY-ARCH-R014`.
- **SC-006**: 1200 ticks with 1000 moving entities grow the heap by at most 1 MiB. Rows: `CITY-ARCH-R017`.
- **SC-007**: Each deterministic math function matches its reference within 1e-12. Rows: `CITY-ARCH-R015`.
- **SC-008**: Node, Chromium, Firefox and WebKit reach one state digest at tick 1200 on the upstream engines. Rows: `CITY-ARCH-R020`.

## Assumptions

- The local frame rebases at 2000 m; a measurement on the target phones replaces it.
- The fixed rates (60 Hz physics, 20 Hz tick, 10 Hz city update) are tuning defaults.
- The server workload is 4 human and 4 AI players on a 4 GiB machine (`CITY-ONLINE-R001.1`).

## Why a new spec

The search `git grep -n "frame\|rebase\|handoff\|stream" -- specs` found `CITY-MULTISCALE` (transitions), `CITY-PERF-R012` (streaming of one island) and `CITY-RUNTIME` (the tick). None owned the state contracts, frame rebasing, the handoff machine or the demotion of remote settlements. This spec owns them; the file also holds the architecture notes that follow.

## Scope and interfaces

Owned: the foundation (toolchain, placement, boundaries, the system registry, deterministic math, device profiles, hot-path rules, the kernel loader and the server process), state contracts, id and stream rules, frames and rebasing, attachment, the handoff machine, streaming priority, fixed rates, settlement demotion and the six acceptance scenarios. Not owned: transitions and flight (`CITY-MULTISCALE`), the catalog (`CITY-COSMOS`), terrain (`CITY-PLANET`), the clock and saves (`CITY-RUNTIME`).

## Architecture notes

## Foundation

This section is the single answer to "which language, where does it run, what may it import, how does it join the game, what budget applies". A row elsewhere that disagrees with it is a defect in that row.

### Placement

| Work | Runs in | Language | Owner rows |
| --- | --- | --- | --- |
| Input capture, DOM overlay (HUD, menus, dialogs, captions), mount | Browser main thread | TypeScript | `CITY-HUD`, `CITY-ACCESS`, `CITY-PACKAGE-R001.4` |
| Renderer, scene graph, picking, interpolation | Render worker on an offscreen canvas, or the main thread when unsupported | TypeScript, three.js node materials | `CITY-RUNTIME-R001.4`, `CITY-RUNTIME-R001.5`, `CITY-RENDER` |
| `step`, every game system, save state | Simulation worker at 20 Hz | TypeScript | `CITY-RUNTIME-R001.1`, `CITY-ARCH-R014` |
| Terrain, city layout, mesh building | Generation pool of 1 to 4 workers | TypeScript plus WebAssembly kernels | `CITY-ARCH-R005`, `CITY-ARCH-R012`, `CITY-ARCH-R018` |
| Density field, noise, erosion | WebAssembly kernel `terrain-v1`, evaluating committed noise graphs | Rust | `CITY-PLANET`, `CITY-PLANET-R015`, `CITY-ARCH-R018` |
| Rigid bodies, characters, vehicles, moving frames | Simulation worker, inside `step` | Jolt Physics WebAssembly behind `src/engine/physics/jolt/` | `CITY-AVATAR-R009`, `CITY-ARCH-R020` |
| Navmesh tiles | Generation pool | Recast WebAssembly behind `src/engine/nav/recast/` | `CITY-TRAFFIC-R008.1`, `CITY-ARCH-R020` |
| Paths and crowd steering | Simulation worker, inside `step` | Detour WebAssembly behind `src/engine/nav/recast/` | `CITY-TRAFFIC-R008.2`, `CITY-TRAFFIC-R008.3` |
| Audio graph | Main thread Web Audio context | TypeScript | `CITY-AUDIO` |
| Saves | IndexedDB in the browser | TypeScript | `CITY-RUNTIME-R003`, `CITY-RUNTIME-R004` |
| Multiplayer authority, replication, AI players | One Node 22 session server process | TypeScript | `CITY-ONLINE`, `CITY-ARCH-R019` |
| Arbora facts, writes and authorization | The host, through `CitySource` | (host) | `CITY-SOURCE`, `CITY-CONTROL` |
| Asset kit | Blender 4.5.3 headless at build time; Node for the meshopt, material, effect and noise-graph steps | Python, TypeScript | `CITY-KIT` |
| Authoring tools (materials, noise graphs) | A person's machine; the output is a committed source file | (tool) | `CITY-KIT-R023`, `CITY-PLANET-R015` |

### Authority

Single player: the simulation worker is authoritative; nothing leaves the device unless the host provides a sink. Multiplayer: the session server is authoritative for every entity; a client predicts only its own avatar or vehicle and reconciles to the server snapshot. Deterministic content (galaxy, systems, terrain, city layout, kit placement) is generated from the seed on each side and never sent; the wire carries edits, actions, events and snapshots of moving entities only.

### Decision index

| Decision | Value | Owner row |
| --- | --- | --- |
| Tick | 20 Hz simulation, 60 Hz physics in 3 substeps, 10 Hz city update, at most 5 catch-up ticks | `CITY-RUNTIME-R001.1`, `CITY-ARCH-R006` |
| Snapshot | 573472-byte structure of arrays, 16384 slots, transfer or shared buffer | `CITY-RUNTIME-R001.2`, `CITY-RUNTIME-R001.3` |
| Positions | System and frame address plus double metres; 1 cm fixed point on the wire and in saves; rebase at 2000 m | `CITY-ARCH-R001`, `CITY-ARCH-R002`, `CITY-ARCH-R003` |
| Random numbers | Seeded generator of `src/engine/core/prng.ts`, one stream per id | `CITY-ARCH-R001`, `CITY-RUNTIME-R002.1` |
| Math in the simulation | IEEE-exact operations plus `detmath` | `CITY-ARCH-R015` |
| Renderer | WebGPU where available, WebGL2 otherwise; node materials only | `CITY-RENDER-R001` |
| Device budgets | `phone`, `laptop`, `desktop` profiles | `CITY-ARCH-R016` |
| Streaming | 64 queued, 2 in flight, 4 MiB upload per frame, 256 m chunks | `CITY-ARCH-R005`, `CITY-PERF-R003` |
| Wire | One WebSocket, binary envelope, reliable and unreliable channels, 64 KiB/s down and 16 KiB/s up per client | `CITY-ONLINE-R002`, `CITY-ARCH-R019` |
| Server budget | 4 GiB machine, 3072 MiB process, 4 human and 4 AI players, 20 Hz | `CITY-ONLINE-R001.1` |
| Save format | zod-validated versioned JSON with a digest and a migration chain | `CITY-RUNTIME-R003.1`, `CITY-RUNTIME-R004.2` |
| Assets | GLB with meshopt and LODs from the kit, fetched by digest | `CITY-KIT` |
| Physics engine | Jolt Physics, single-thread WebAssembly, one physics system per active frame | `CITY-AVATAR-R009.1`, `CITY-ARCH-R020` |
| Navigation | Recast tiles of 256 m, one per chunk; Detour paths and crowd | `CITY-TRAFFIC-R008.1`, `CITY-ARCH-R020` |
| Upstream projects | One tier each in `.config/upstream.json`; adapters only (constitution R-XIII) | `CITY-PACKAGE-R013`, `CITY-ARCH-R020.3` |

### Efficiency rules

1. Nothing allocates per tick or per frame (`R017`); pools and typed arrays replace short-lived objects.
2. Repeated things instance; static pieces batch per material (`CITY-PERF-R001`, `CITY-PERF-R002`).
3. Generated data crosses threads as transferred buffers (`R012`, `R017`).
4. Work that is not visible or not near a player is demoted to summaries and scheduled events (`R006`).
5. A numeric kernel moves to WebAssembly only after a recorded benchmark shows a 2 times gain (`R018`).
6. Every budget is a test that fails the build (`CITY-PERF-R008`); a budget number names its profile (`R016`).
7. An upstream engine replaces hand-written code only through its tier and one adapter folder (constitution R-XIII, `R020`). Rule 5 applies to our own kernels, not to an adopted engine.

## State contracts

| Record | Principal fields | Authority |
| --- | --- | --- |
| World recipe | Save ID, unsigned seed, recipe version, content manifest revision | Campaign creation and explicit migration |
| System and body | IDs, parent frame ID, physical size, mass, orbital elements, phase epoch, recipe and surface parameters | Versioned world generator |
| Entity attachment | Entity ID, parent frame, local pose, linear and angular velocity, attachment socket | Fixed-step local simulation |
| Site | Body ID, stable site ID, fixed anchor, local basis, settlement boundary, terrain recipe | Planet and settlement domains |
| Settlement summary | Last processed tick, inventory and accounts, household and job totals, scheduled departures and arrivals, deterministic spawn counters | City and colony simulation |
| Live form | Platform fact ID, mapping role, observed time, provenance, access state | Host-provided CitySource projection |

Identifiers depend on parent ID, child type and stable index. Separate random streams keep one recipe's choices independent from generation order in another. Persist identities for commissioned entities, edits and scheduled events. Reconstruct compatible generated state from the recipe. Geometry, caches and particle state can be rebuilt.

Use fixed binary encodings or explicit numeric quantization for serialized records that must replay identically on different platforms. Render-only detail can use local graphics capabilities. Upgrade recipe and save schema versions separately, with fixtures covering supported previous versions.

## Frames and movement

1. Represent large-scale position as an address of a system and frame plus coordinates within it. Subtract nearby origins at the lowest common ancestral frame. Never project galactic coordinates directly into float32 vertex data.
2. Represent body positions with double-precision metres in inertial and rotating reference frames. Orbits read the shared tick and the body's orbital epoch. The frame transform supplies rotation and derivatives where velocity is needed.
3. Anchor a right-handed local tangent frame at each active site. Physics and collision work in a bounded local frame with metres and seconds. Time and unit conversions take place at the frame boundary.
4. Attach seats, doors and objects to an explicit moving vessel or vehicle frame. On boarding, assign a parent and local pose. On dismount, compute position and velocity at the attachment point, including the parent's angular velocity. Place the player only after clearance and destination data are verified.
5. Rebase an active local frame at a tick boundary when an active pose crosses the precision threshold. Update contacts, active objects, camera and spatial indices as one operation. Keep physical positions and IDs unchanged and reset interpolation history to the equivalent poses.

A reference fixture uses an Earth-sized body, an anchor near the antimeridian and centimetre offsets. Check forward/inverse transforms. Later fixtures cover poles, acceleration through a vehicle handoff, clock discontinuity after sleep and two bodies in the same system.

## Continuous planet exploration

A body-fixed target and one active 3D camera cover the entire range from a fully framed globe to a detailed settlement. Terrain and settlement LOD are renderer decisions. At a rebase or LOD change, preserve focus, input and geographic registration while retaining drawable coarse data. The avatar stays in its current frame. CITY-PLANET-R008 owns this camera path.

## Physical travel and frame handoff protocol

| State | Entry and behavior |
| --- | --- |
| Active | The current frame owns input, contacts and local actors. |
| Preparing | A view or travel request resolves an address, reserves destination budgets and requests a coarse visual plus destination collision. The current frame still owns input. New requests supersede queued preparation identified by an earlier request ID. |
| Ready | Validate recipe version, frame transform, body ID and all arrival clearance data. At a tick boundary, switch actor ownership exactly once and update the camera from the transformed pose. |
| Degraded | Display a reachable waiting or safe-view state when the destination is incomplete. Keep the last valid actor frame and explain what the player can do. |
| Active after commit | Compact source state, run a short grace period for crossfade or return travel, then release source resources no longer referenced. |

Atlas inspection can select a different body without changing the avatar's frame. Same-body exploration uses the continuous camera above. An interrupted landing preserves one actor record. Recover from a missing tile, cancellation, resume from background, or a graphics context reset using the current authoritative frame. A renderer restart rebuilds from simulation state.

## Streaming and simulation work

- A camera request prioritizes nearby collision, coarse destination context, then nearby visible assets. Generation workers return typed arrays and descriptors with request ID, recipe, tile address and LOD. Discard work whose demand or version has expired. Bound queue length, in-flight tasks, bytes and per-frame main-thread uploads.
- Refine planet surface bricks along the brick tree of `CITY-PLANET-R020`. Query the same density field for planet terrain, collision and road constraints; city terrain keeps the seeded island chunks. Decorations may arrive later. A coarser valid surface stays visible until its replacement is prepared.
- Start with 60 Hz fixed-step local physics, a 10 Hz city update budget and analytic orbital queries. Ledger and shipment events become due by simulation time rather than render time. Limit catch-up work per frame and advance remote areas with scheduled events and aggregate flows. These frequencies are tuning defaults.
- Persist a capsule for demoted actors with identity, stable inventory, current activity and enough state to reconstruct arrival or location. Run local pathfinding only near occupied areas. Summaries keep inflow, outflow, reservations and consumption balanced.
- Maintain one renderer on the base profile. Change scene content and camera as a view changes. Use instancing, shared materials, baked or cheap lights, compressed textures and pooled render targets. Reduce scene or effect complexity before exceeding memory and time budgets.
- The first campaign operates locally. An optional persistence service stores versioned save snapshots and incremental events. For later co-op, authority lives with the session host. Add other regions or players only after measuring active simulation cost under the declared server workload.

## Acceptance scenarios

| Scenario | Pass condition |
| --- | --- |
| Globe to 3D settlement | Select and found a site on the spherical planet. Zoom from city hall to the fully framed body, pan and return to the same entrance. Delay terrain and building detail and check continuous input, focus, body identity and placement. |
| Orbit to doorstep | Start from a saved position in orbit. Approach a marked district, land, walk through city hall's public entrance and restart from the save. Compare the body, site, building and avatar IDs at every step. |
| Moving interior | Walk through a turning ship's corridor, sit, stand and exit at a named berth. Check continuity of pose, inherited velocity, stable collision and one owner for the character. |
| Interrupted approach | Delay the critical collision tile, cancel one request and resume after a context restore. The actor has one active contact scene and consistent save state throughout. |
| City aggregation | Run one day with a colony active and repeat with it demoted. Match the ledger totals, cargo destinations and due event order within the declared simulation precision. |
| Device and server soak | Complete the reference route on the target phones and the declared workload on a 4 GiB server. Report elapsed time, frame times, resident memory, asset churn and transitions. |

The scaffold proves seed identity and body-to-site coordinates. Continuous flight and device capacity are later acceptance gates. The [earlier architecture prototype](https://github.com/Knuckles-Team/arbora-city/blob/2375063d35d543790a24d42bfc495c03940e1aec/specs/arch/spec.md) records experiments for evaluating individual techniques.
