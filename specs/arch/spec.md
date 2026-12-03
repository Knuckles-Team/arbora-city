# CITY-ARCH — Spatial simulation and streaming architecture

The campaign tells one story across atlas inspection, city management, driving, flight and first-person play. Those views query the same entities, clock and save. Renderer memory, resource downloads, generation work and detailed simulation stay bounded when the world grows.

The [game vision](../VISION.md) defines the experience, and the [release profiles](../../docs/vision-reconciliation.md#release-gates) define measurable performance. CITY-MULTISCALE owns transitions, CITY-COSMOS owns the astronomical catalog, CITY-PLANET owns terrain and CITY-RUNTIME owns the clock and persistence.


## Delivery mapping

Component: Arbora City spatial architecture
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

### Edge Cases

- A missing collision tile leaves the actor in `Degraded` with the last valid frame.
- A newer travel request supersedes a queued older one by request id.
- A graphics context loss rebuilds from the authoritative frame.
- A dismount without clearance data is refused and the player stays seated.

## Requirements

- **FR-001**: Identifiers, random streams and serialised records follow the state contracts. Rows: `CITY-ARCH-R001`.
- **FR-002**: Large positions are addresses and frame offsets, never float32 vertex data. Rows: `CITY-ARCH-R002`.
- **FR-003**: Local frames rebase at tick boundaries and attach to moving vessels. Rows: `CITY-ARCH-R003`.
- **FR-004**: Travel hands one actor between frames through one machine. Rows: `CITY-ARCH-R004`.
- **FR-005**: Streaming work is prioritised, bounded and discardable. Rows: `CITY-ARCH-R005`.
- **FR-006**: Simulation runs at fixed rates and demotes remote areas to summaries. Rows: `CITY-ARCH-R006`, `CITY-ARCH-R007`.
- **FR-007**: Six acceptance scenarios prove the continuous path, frames under stress and scale. Rows: `CITY-ARCH-R008`, `CITY-ARCH-R009`, `CITY-ARCH-R010`.

## Success Criteria

- **SC-001**: Forward and inverse frame transforms agree within 1 mm at the antimeridian. Rows: `CITY-ARCH-R002`.
- **SC-002**: A rebase changes no id and moves no world position by more than 1 mm. Rows: `CITY-ARCH-R003`.
- **SC-003**: The handoff switches actor ownership exactly once. Rows: `CITY-ARCH-R004`.
- **SC-004**: One day with a colony active and demoted gives equal ledger totals. Rows: `CITY-ARCH-R006`, `CITY-ARCH-R010`.

## Assumptions

- The local frame rebases at 2000 m; a measurement on the target phones replaces it.
- The fixed rates (60 Hz physics, 20 Hz tick, 10 Hz city update) are tuning defaults.
- The server workload is 4 human and 4 AI players on a 4 GiB machine (`CITY-ONLINE-R001.1`).

## Why a new spec

The search `git grep -n "frame\|rebase\|handoff\|stream" -- specs` found `CITY-MULTISCALE` (transitions), `CITY-PERF-R012` (streaming of one island) and `CITY-RUNTIME` (the tick). None owned the state contracts, frame rebasing, the handoff machine or the demotion of remote settlements. This spec owns them; the file also holds the architecture notes that follow.

## Scope and interfaces

Owned: state contracts, id and stream rules, frames and rebasing, attachment, the handoff machine, streaming priority, fixed rates, settlement demotion and the six acceptance scenarios. Not owned: transitions and flight (`CITY-MULTISCALE`), the catalog (`CITY-COSMOS`), terrain (`CITY-PLANET`), the clock and saves (`CITY-RUNTIME`).

## Architecture notes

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
- Refine cube-sphere tiles with screen-space error, hysteresis and edge stitching. Query the same height field for terrain, collision and road constraints. Decorations may arrive later. A coarser valid mesh stays visible until its replacement is prepared.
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
