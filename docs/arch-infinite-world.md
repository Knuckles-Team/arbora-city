# The Infinite World Problem and Edge Cases

> **Classification:** Architectural Challenge Document
> **Status:** DRAFT — Exploration
> **Last Updated:** 2026-11-30
> **Authors:** Architecture Team
> **Key Dependencies:**
> - [CITY-ARCH](./CITY-ARCH.md) — Performance budgets and resource allocation
> - [CITY-MULTISCALE](./CITY-MULTISCALE.md) — Scale transitions, warp speed, zoom levels
> - [CITY-PLANET](./CITY-PLANET.md) — Planet generation, resource distribution, atmosphere
> - [CITY-WORLD](./CITY-WORLD.md) — City simulation, entity lifecycle, event processing
> - [CITY-EMPIRE](./CITY-EMPIRE.md) — Colony governance, diplomacy, economic systems

---

## Table of Contents

1. [The Infinite Procedural World Problem](#1-the-infinite-procedural-world-problem)
2. [The "Edge of a Planet" Problem](#2-the-edge-of-a-planet-problem)
3. [The "What Can the Player Do?" Problem](#3-the-what-can-the-player-do-problem)
4. [The "What's Important?" Problem](#4-the-whats-important-problem)
5. [The "Save an Infinite World?" Problem](#5-the-save-an-infinite-world-problem)
6. [The "Player Gets Lost" Problem](#6-the-player-gets-lost-problem)
7. [The "Nothing is Separate" Problem](#7-the-nothing-is-separate-problem)
8. [The "Player Can Break Everything" Problem](#8-the-player-can-break-everything-problem)

---

## 1. The Infinite Procedural World Problem

### 1.1 The Problem

If the world is 1:1 scale and procedurally generated from seeds, the world is technically infinite. Consider the surface areas and circumferences of planets at 1-meter resolution:

| Body | Radius (km) | Circumference (km) | Unique Positions at 1m Resolution |
|------|-------------|-------------------|-----------------------------------|
| Mercury | 2,439.7 | 15,310 | 15,310,000 |
| Earth | 6,371 | 40,030 | 40,030,000 |
| Jupiter | 69,911 | 439,264 | 439,264,000 |
| Saturn | 58,232 | 366,000 | 366,000,000 |
| Uranus | 25,362 | 159,348 | 159,348,000 |
| Neptune | 24,622 | 154,736 | 154,736,000 |

These numbers represent positions along a single equator line. At 1-meter resolution on the full surface (accounting for two dimensions), the actual number of unique tile positions is orders of magnitude higher — the full surface area of Earth at 1m resolution is approximately **510 trillion tiles** (510,072,000 km² = 510,072,000,000,000 m²).

An infinite world creates cascading problems:

- **Simulation:** How do we determine which parts of the world to simulate?
- **Rendering:** How do we determine which parts of the world to render?
- **Persistence:** How do we determine which parts of the world to save?
- **Boundaries:** How do we handle the "edge" of the world (if any)?
- **Multiplayer:** How do we handle multiplayer in an infinite world?

### 1.2 Questions to Address

#### Is there an actual "edge" of the world?

No. The world is a collection of procedurally generated celestial bodies within an infinite void. There is no hard boundary or "edge of the universe." The void between planets is infinite, but empty (or procedurally populated with sparse asteroid fields, gas clouds, etc.). Each individual planet is finite — it's a closed sphere.

#### Can a player walk off the edge of a planet?

No. Planets are closed surfaces (topologically equivalent to a sphere, S²). Walking in any direction eventually returns the player to their starting position. There is no "falling off the edge."

#### Can a player walk infinitely in one direction?

Yes, but they will eventually return to their starting position. The distance at which this occurs depends on the planet's circumference:

| Body | Circumference (km) | Distance Before Loop |
|------|-------------------|---------------------|
| Mercury | 15,310 | ~15,310 km |
| Earth | 40,030 | ~40,030 km |
| Jupiter | 439,264 | ~439,264 km |

TODO: Confirm whether player movement is truly continuous or discrete (grid-based). Discrete movement means the loop distance is exact; continuous movement means the player might not return to the exact same position due to floating-point precision issues.

#### How far can a player travel before they see the same place twice?

On a planet with circumference C, the player returns to the starting position after traveling distance C (if walking the equator directly). If walking in a different direction (e.g., a great circle at latitude φ), the loop distance is C / cos(φ). At the poles (φ = 90°), this becomes undefined — all longitudes converge.

TODO: Determine whether the game uses true spherical geometry (great-circle navigation) or an equirectangular projection (flat lat/lon grid mapped onto a sphere). This affects:
- Navigation accuracy
- Pathfinding algorithms
- Coordinate system design
- How "distance" is calculated for simulation culling

#### How do we prevent the player from exploring the entire planet?

Game-design mechanisms:
- **Fuel limits** for vehicles and spaceships
- **Travel time** (even at light speed, crossing Jupiter takes ~46 minutes of game time)
- **Life support** (oxygen, temperature, radiation exposure)
- **Economic pressure** (colonies need resources to survive)
- **Event-driven exploration** (quests, anomalies, discoveries)
- **Information scarcity** (the player doesn't know what's on the other side of the planet)

### 1.3 Proposed Solutions

#### Approach A: Finite Planet, Infinite Universe

**World Model:**
- Each planet is a finite closed surface (a sphere with circumference 2π × radius).
- The universe is infinite — there is no limit to how many solar systems, galaxies, or universes exist.
- Planets are generated procedurally from seeds, but the generation domain is bounded by the planet's geometry.
- A planet's surface can be represented as a 2D manifold (latitude/longitude) wrapped onto a sphere.

**Implications:**
- **Simulation:** Each planet is a bounded simulation domain. The maximum number of entities on any single planet is bounded by the planet's surface area and entity density limits.
- **Rendering:** Planets render as complete spheres at orbital scale. At surface scale, the visible area is limited by the horizon (see Section 2).
- **Persistence:** Planet state needs to be saved only if the player has interacted with it (built colonies, terraformed, modified terrain). A pristine planet needs no save state beyond its seed.
- **Multiplayer:** Multiple players on the same planet can share a coordinate space within the bounded domain.

**Storage Costs (per planet):**

| State Type | Estimated Size | Notes |
|-----------|---------------|-------|
| Planet seed | TODO bytes | Procedural seed for terrain, atmosphere, resources |
| Colony data | TODO bytes | Per colony: governance, economy, population, buildings |
| Built structures | TODO bytes | Per structure: type, position, state, materials |
| Terraformed terrain | TODO bytes | Per tile: terrain modification flags, resource depletion |
| Player state | TODO KB | Position, inventory, progress, ship state |
| Total per planet (player-interacted) | TODO MB | Only planets the player has visited and modified |

#### Approach B: Infinite Planet with Wrapping

**World Model:**
- Each planet is infinite in extent (topologically equivalent to a plane, ℝ²).
- Positions wrap around: after traveling distance W in any direction, the player returns to their starting position.
- W is the "wrap distance" — effectively the circumference of the planet in each axis.
- This is equivalent to a toroidal topology (a donut shape) but projected onto a sphere-like appearance.

TODO: Evaluate whether true spherical wrapping (great-circle wrapping) or flat wrapping (toroidal) is preferable. Spherical wrapping preserves the visual experience of a sphere but complicates coordinate math. Flat wrapping is simpler computationally but breaks at the poles (all longitudes converge to a single point).

**Implications:**
- **Simulation:** The simulation domain is infinite, but we only simulate near the player. The wrap distance defines the maximum "interesting" area.
- **Rendering:** The planet appears infinite. The horizon is always visible, but the world "wraps" seamlessly.
- **Persistence:** We still only save modified areas (colonies, structures, terraformed terrain), but the base world is infinite.
- **Multiplayer:** Players share a toroidal coordinate space. Position conflicts are handled by the wrapping rules.

**Comparison to Approach A:**

| Aspect | Finite Planet | Infinite Wrapping |
|--------|--------------|-------------------|
| Topology | Closed sphere (S²) | Toroidal plane (T²) |
| Max circumference | Fixed per planet | User-defined wrap distance |
| Visual realism | Accurate sphere | Approximate sphere |
| Complexity | Higher (spherical coords) | Lower (flat coords) |
| Player experience | Can "go around the world" | Can go "forever" but returns |

**Recommendation:** Use Approach A (finite planet) for solar-system-sized bodies. Approach B could work for very large procedural bodies, but the spherical topology is more visually authentic and the fixed circumference provides natural game balance.

#### Approach C: Procedurally Infinite Planets (Chunk-Based)

**World Model:**
- A "planet" is not a single body but a very large procedural region that generates on demand.
- The surface is divided into chunks (e.g., 1km × 1km tiles).
- New chunks are generated procedurally as the player explores.
- The planet has no predefined boundary — it extends in all directions until the player decides to leave.

TODO: Evaluate whether chunk-based generation is necessary for our use case. If planets are finite (Approach A), chunking is still useful for efficient loading/unloading but not for infinite expansion. If planets are infinite (Approach B or C), chunking is mandatory.

**Implications:**
- **Simulation:** Simulation is chunk-based. Only active chunks (near the player or containing colonies) are simulated.
- **Rendering:** Rendering is also chunk-based. Only visible chunks are rendered.
- **Persistence:** Modified chunks are saved. Unmodified chunks are generated on demand from their seed.
- **Multiplayer:** Players share active chunks. When two players are in different chunks, each sees a different part of the planet.

**Storage Costs (chunk-based):**

| State Type | Estimated Size per Chunk | Notes |
|-----------|-------------------------|-------|
| Chunk seed | TODO bytes | Procedural seed for terrain features |
| Modified terrain | TODO KB | Terraforming, mining, terrain modification |
| Structures | TODO KB | Buildings within this chunk |
| Entities | TODO KB | NPCs, vehicles, wildlife |
| Total (player-interacted chunk) | TODO KB | Unmodified chunks: seed only (~TODO bytes) |

**Comparison of All Three Approaches:**

| Aspect | A: Finite Planet | B: Infinite Wrapping | C: Procedural Chunks |
|--------|-----------------|---------------------|---------------------|
| Topology | Closed sphere | Toroidal plane | Open plane |
| Max size | Fixed (planet radius) | User-defined | Unlimited |
| Implementation complexity | Moderate | Low-Moderate | High |
| Player experience | Realistic, bounded | Open-ended | Open-ended |
| Save complexity | Simple | Simple | Moderate (chunk management) |
| Multiplayer compatibility | High | High | Moderate (chunk sync) |
| Recommended for | Solar system bodies | Large procedural bodies | Planets-as-regions |

### 1.4 Recommended Approach

**Use Approach A (Finite Planet, Infinite Universe) as the default.**

Rationale:
1. **Visual fidelity:** A closed sphere is physically accurate and provides the expected player experience (go "around the world").
2. **Game balance:** Fixed circumference provides natural limits on exploration, travel time, and planet-scale engineering.
3. **Simplicity:** Finite domains are easier to simulate, save, and reason about.
4. **Infinite universe:** The universe itself remains infinite (infinite planets, solar systems, galaxies), so the player never runs out of things to discover.

**Use Approach C (Procedural Chunks) as the implementation mechanism within Approach A.**

Rationale:
- Even within a finite planet, we need chunk-based generation for efficient loading and saving.
- Chunks allow incremental planet generation — the player never has to wait for a "planet load screen" (the planet generates as they explore).
- Chunks are the unit of persistence: unmodified chunks are discarded; modified chunks are saved.

### 1.5 Open Questions

- TODO: Determine the chunk size for procedural generation. Options: 100m, 500m, 1km, 5km. Trade-offs: smaller chunks = more granular saves but more overhead; larger chunks = fewer saves but coarser persistence.
- TODO: Determine the maximum number of colonies a player can have. This limits save size and simulation complexity.
- TODO: Evaluate whether the game needs true spherical math (quaternions for orientation, great-circle distance) or if an equirectangular approximation suffices at the scales we care about.
- TODO: Determine the player's maximum travel speed (walking, driving, flying, warp) and the time it takes to circumnavigate Earth-scale planets at each speed.

---

## 2. The "Edge of a Planet" Problem

### 2.1 The Problem

Planets are spheres (or more accurately, oblate spheroids). On a sphere:
- There is no "edge" — you can walk in any direction forever (until you return to your starting point).
- The horizon is always a finite distance away, determined by the observer's height and the planet's radius.
- Distant objects are hidden by the planet's curvature.
- As the player moves, the horizon moves with them.

This creates challenges for rendering, perception, and simulation:
- The player's visible area is always bounded by the horizon.
- The horizon distance depends on the player's altitude.
- Objects beyond the horizon are not visible — but they may still exist in the simulation.
- At orbital altitude, the entire planet becomes visible.

### 2.2 Horizon Distance

The distance to the geometric horizon from height *h* above a spherical planet of radius *R* is:

```
d = √(2Rh + h²) ≈ √(2Rh)  (when h << R)
```

| Body | Radius (km) | Player Height (1.8m) | Horizon Distance |
|------|-------------|---------------------|-----------------|
| Mercury | 2,439.7 | 1.8m | ~3.9 km |
| Earth | 6,371.0 | 1.8m | ~4.7 km |
| Mars | 3,389.5 | 1.8m | ~4.1 km |
| Jupiter | 69,911 | 1.8m | ~23.4 km |
| Saturn | 58,232 | 1.8m | ~21.5 km |

TODO: Verify these calculations. The formula assumes a perfect sphere with no atmospheric refraction. In reality, atmospheric refraction can extend the visible horizon by approximately 8% on Earth.

The horizon distance increases with altitude (e.g., flying in a ship):

| Altitude | Earth Horizon | Jupiter Horizon |
|----------|--------------|-----------------|
| 100m | ~36 km | ~381 km |
| 1 km | ~113 km | ~1,201 km |
| 10 km | ~357 km | ~3,803 km |
| 100 km | ~1,128 km | ~12,003 km |
| 400 km (ISS orbit) | ~2,395 km | ~25,397 km |

### 2.3 Visibility and Curvature

#### Can the player see buildings on the other side of the planet?

No. The planet's curvature blocks the line of sight. To see an object on the opposite side of a planet, the player would need to be at orbital altitude:

| Object Height | Earth | Jupiter |
|--------------|-------|---------|
| 100m building | Visible from ~700 km orbit | Visible from ~7,200 km orbit |
| 1km mountain | Visible from ~2,500 km orbit | Visible from ~26,500 km orbit |
| 10km mountain (Everest) | Visible from ~7,200 km orbit | Visible from ~74,000 km orbit |

TODO: Determine whether the game needs accurate curvature-based occlusion or whether a simpler approach (distance-based fade, LOD culling) suffices.

#### What happens when the player reaches the "edge" of the visible horizon?

As the player moves, the horizon moves with them. The visible area always forms a circular cap centered on the player's position. The cap's radius is the horizon distance. Objects at the edge of the horizon appear at eye level (if tall enough to be visible at all).

#### What does the horizon look like?

From the surface, the horizon appears as a circular boundary where the ground meets the sky. The appearance depends on:
- **Atmosphere:** A thick atmosphere (Venus) creates heavy haze; a thin atmosphere (Mars) creates sharp contrast; no atmosphere (Mercury, the Moon) creates a hard edge.
- **Lighting:** At dawn/dusk, the horizon is brighter (sunlight scattering).
- **Curvature:** On larger planets, the curvature is more apparent (the horizon drops away more dramatically).

### 2.4 Proposed Solutions

#### Approach A: Curved Horizon Shader

**Mechanism:**
- A post-processing or fragment shader that simulates the planet's curvature.
- The shader adjusts the sky gradient and ground appearance near the horizon.
- Atmospheric scattering is computed per-pixel based on the angle to the horizon.

**Implementation:**
- At the fragment shader level, compute the distance to the horizon based on the fragment's world position and the camera's altitude.
- Apply atmospheric haze proportional to the distance to the horizon.
- Adjust the sky dome to appear spherical rather than flat.

**Performance Cost:**
- TODO: Measure the cost of a curvature-aware sky shader. Typical GPU fragment shaders add 10-30% to fill-rate cost. A curvature shader may add 5-15% depending on complexity.
- Atmospheric scattering is expensive: ray-marched scattering could add 2-5× the sky rendering cost.

#### Approach B: Flat Horizon at Low Zoom

**Mechanism:**
- At orbital scale (low zoom), the planet is rendered as a textured sphere with a simplified horizon.
- The horizon is treated as a "soft edge" — a gradient fade from the planet surface to the void.
- No curvature-aware shader is applied at this scale (the planet is small in the view).

**Implementation:**
- Use a sphere mesh with a texture or procedural shader.
- Apply a simple alpha fade at the silhouette edge.
- No atmospheric scattering computation at this scale.

**Performance Cost:**
- Very low — the planet is a single sphere draw call with a simple texture.
- At orbital scale, the entire planet fits in the view frustum. One draw call.

#### Approach C: Curved Horizon at High Zoom

**Mechanism:**
- At surface scale (high zoom), full curvature rendering is enabled.
- The horizon shader computes curvature, atmospheric scattering, and terrain occlusion.
- The planet's curvature affects the visible area (horizon culling).

**Implementation:**
- Use a curvature-aware sky shader (Approach A).
- Implement horizon-based culling: entities beyond the horizon are not rendered or simulated.
- Compute horizon occlusion per-entity for buildings, ships, and other structures.

**Performance Cost:**
- TODO: Measure the cost of per-entity horizon occlusion checks. A distance-based check (sphere against horizon) is cheap. A full geometric occlusion test (ray-casting to compute the exact horizon line) is expensive.
- The horizon shader adds 5-15% to sky rendering cost (estimated — needs measurement).

### 2.5 Recommended Strategy

**Use a tiered approach based on zoom level:**

| Zoom Level | Horizon Rendering | Curvature | Atmospheric Scattering | Notes |
|-----------|------------------|-----------|----------------------|-------|
| Deep space (1:1,000,000) | N/A (planet is a dot) | No | No | Planet is a small sphere in the background |
| Solar system (1:100,000) | N/A (planet is small) | No | No | Planet is a visible sphere but not the focus |
| Orbital (1:10,000) | Soft edge fade | No | Simplified | Planet fills most of the screen |
| Approaching (1:1,000) | Flat horizon | Partial | Approximate | First signs of curvature |
| Surface (1:100) | Curved horizon shader | Full | Full | Player is on the surface |
| Street (1:10) | Curved horizon shader | Full | Full | Maximum detail |

TODO: Determine the exact zoom level thresholds where transitions occur. These should align with the 7 scale levels defined in CITY-MULTISCALE.md.

### 2.6 Horizon Culling

One of the most important uses of horizon information is **culling** — not simulating or rendering things that are beyond the horizon:

```
entity_visible = entity.altitude > horizon_altitude_at(entity.position)
```

This means:
- Buildings on the other side of the planet are not rendered.
- NPCs on the other side of the planet are not simulated.
- Ships beyond the horizon are not rendered (but may still be simulated in the background).

**Performance impact:** Horizon culling can reduce visible entities by 50-90% on a planet, depending on the player's altitude. At surface level, roughly half the planet is hidden by the horizon.

TODO: Benchmark horizon culling against other culling techniques (frustum culling, LOD culling, distance-based culling) to determine its relative cost/benefit.

### 2.7 Open Questions

- TODO: Determine the accuracy required for horizon calculations. Does the player need pixel-accurate horizon positions, or is an approximate horizon sufficient?
- TODO: Determine whether atmospheric effects (clouds, weather) need horizon-aware rendering.
- TODO: Evaluate whether the game needs a "sky dome" approach (a hemisphere that rotates with the camera) or a true 3D space approach (sky as a distant sphere).
- TODO: Determine how the horizon rendering interacts with the 7-scale system. Does the horizon change at each scale, or only at the surface scale?

---

## 3. The "What Can the Player Do?" Problem

### 3.1 The Problem

In an infinite, procedurally generated world with 7 scale levels, the player can potentially:
- Walk anywhere on any planet
- Build anywhere on any planet
- Fly anywhere in any solar system
- Build anything from modular parts
- Colonize any planet
- Govern any colony

However, unrestricted player actions would lead to:
- Simulation overload (too many active entities, colonies, structures)
- Game-breaking scenarios (destroying critical infrastructure, terraforming habitable planets to death)
- Unfair multiplayer scenarios (griefing, resource monopolization)
- Performance collapse (rendering/simulating everything the player touches)

We need to constrain player actions in ways that feel natural and emergent rather than artificial.

### 3.2 Constraints vs. Game Design

The key principle: **constraints should emerge from the world model, not from arbitrary rules.**

Instead of saying "you can't build here," say "this area is uninhabitable — it's inside a volcano." Instead of saying "you can't fly there," say "your ship ran out of fuel." Instead of saying "you can't destroy that building," say "the building is structurally integrated with the city's power grid — destroying it would cause a cascade failure."

This means every constraint should have a corresponding simulation that justifies it.

### 3.3 Action Categories and Constraints

#### 3.3.1 Building

**Question:** Can the player build anywhere?

**Answer:** Yes, but only on colonizable surfaces. A "lot" must satisfy certain conditions:

| Condition | Description | Validation |
|-----------|-------------|-----------|
| Surface type | Must be solid (not gas, lava, water) | Planet surface type check |
| Gravity | Must be within habitable range (TODO: define range) | Gravity simulation |
| Atmosphere | Must be breathable or enclosed | Atmosphere check |
| Temperature | Must be within structural limits | Temperature simulation |
| Radiation | Must be within safe levels | Radiation model |
| Proximity | Must not overlap existing structures | Spatial index query |
| Resources | Must be accessible (mining rights, materials) | Resource ownership check |

**Performance impact of building:**
- Each building is an entity that needs rendering, simulation, and storage.
- TODO: Determine the maximum number of active entities per planet before performance degrades.
- TODO: Determine the maximum number of buildings a single player can construct.

#### 3.3.2 Flying/Travel

**Question:** Can the player fly anywhere?

**Answer:** Yes, but constrained by:

| Constraint | Description |
|-----------|-------------|
| Fuel | Ships have limited fuel. Long-distance travel requires refueling. |
| Life support | Unshielded space travel exposes the player to radiation, temperature extremes, vacuum. |
| Speed limits | Different vehicles have different maximum speeds (walking, driving, flying, warp). |
| Navigation | Deep space travel requires navigation (star charts, beacons, GPS equivalent). |
| Obstacles | Asteroids, planetary gravity wells, magnetic fields can impede travel. |

**Travel time example (TODO: verify these are reasonable game times):**
- Walking: 5 km/h → Earth circumference in ~8,000 hours of game time
- Driving: 100 km/h → Earth circumference in ~400 hours of game time
- Spacecraft: 10 km/s → Earth circumference in ~3.3 hours of game time
- Warp drive: (if available) Instantaneous or near-instantaneous between points

TODO: Determine the exact speed values and whether the game needs a "fast travel" mechanic (warp gates, teleportation, jump points).

#### 3.3.3 Terraforming

**Question:** Can the player modify terrain?

**Answer:** Yes, but constrained by:

| Constraint | Description |
|-----------|-------------|
| Equipment | Terraforming requires specialized equipment (atmosphere processors, ocean generators, etc.) |
| Time | Terraforming happens over simulated time (years, decades, centuries). |
| Resources | Terraforming consumes resources (energy, materials, rare elements). |
| Reversibility | Terraforming changes are persistent and difficult to reverse. |
| Consequences | Terraforming a planet changes its habitability, resource distribution, and ecology. |

**Terraforming cost model (TODO: design this carefully):**
- Changing atmosphere density: TODO energy units per cubic meter
- Raising temperature: TODO energy units per degree Celsius per cubic meter
- Creating bodies of water: TODO energy units per cubic meter
- Planting ecosystems: TODO time units per square kilometer

#### 3.3.4 Destruction

**Question:** Can the player destroy anything?

**Answer:** Most structures can be destroyed, but with consequences:

| Action | Consequence |
|--------|-----------|
| Destroy a building | Loss of resources, economic penalty, potential structural cascade (adjacent buildings affected) |
| Destroy a colony | Economic collapse of affected region, population displacement |
| Destroy a ship | Loss of ship and its contents |
| Destroy a planet | Not possible (see below) |

**Planet destruction is not allowed:** No player action should be able to destroy an entire planet. This is a hard constraint because:
- The planet is the simulation domain — destroying it breaks the game.
- It's narratively unacceptable (the player can't destroy the world).
- It's procedurally impossible (the planet is a procedural construct, not a game object).

#### 3.3.5 Affecting Other Players (Multiplayer)

**Question:** Can the player affect other players?

**Answer:** Yes, but within a structured framework:

| Interaction Type | Allowed | Constrained By |
|-----------------|---------|---------------|
| Trade | Yes | Market prices, logistics |
| Diplomacy | Yes | Political systems, reputation |
| Conflict | Yes | Rules of engagement, collateral damage |
| Sabotage | Yes (with consequences) | Legal systems, retaliation |
| Griefing | No (not allowed) | Anti-griefing measures |

TODO: Design the multiplayer ruleset. This document assumes cooperative/competitive gameplay with structured conflict, but the exact rules need to be defined.

### 3.4 Proposed Constraint Mechanisms

#### Approach A: Action Validation

Every player action is validated before execution. The validation checks whether the action is permissible in the current state:

```python
def validate_action(action: Action, state: GameState) -> ValidationResult:
    if action.type == BUILD:
        lot = state.map.get_lot(action.position)
        if not lot.is_colonizable():
            return ValidationResult(FAIL, "Lot is not colonizable")
        if not state.player.has_materials(lot.materials_required):
            return ValidationResult(FAIL, "Insufficient materials")
        if lot.overlaps_anything(state.map):
            return ValidationResult(FAIL, "Lot overlaps existing structure")
    elif action.type == FLY:
        ship = state.player.get_ship(action.ship_id)
        if ship.fuel < action.distance * ship.fuel_per_km:
            return ValidationResult(FAIL, "Insufficient fuel")
        ...
    return ValidationResult(PASS)
```

**Cost:**
- Validation is O(1) per action (hash map lookups, constant-time arithmetic).
- Validation must complete before the action executes — it's a synchronous check.
- TODO: Measure the validation overhead per action (expected: <1ms per action).

#### Approach B: Resource Gating

Actions are gated by resources. The player must have the necessary resources to perform an action:

```python
if not state.player.resources >= action.resource_cost:
    return ValidationResult(FAIL, "Insufficient resources")
state.player.resources -= action.resource_cost
```

**Cost:**
- Resource checks are O(1).
- Resource updates are O(1).
- This approach is simple but can feel "gamey" (player sees a resource counter and knows exactly what they can/can't do).

#### Approach C: Consequence Gating

Actions have consequences that make them impractical or undesirable:

```python
def execute_action(action: Action, state: GameState):
    action.apply(state)
    for consequence in action.consequences():
        consequence.apply(state)
    # The game reacts naturally to the consequences
```

Examples:
- Destroy a building → economic penalty → reduced income → can't afford to rebuild → player learns not to destroy buildings lightly.
- Terraform too aggressively → planet becomes uninhabitable → colony evacuation → economic loss → player learns not to over-terraform.
- Build too many colonies → simulation slowdown → poor colony management → colonies fail → player learns to manage growth.

**Cost:**
- Consequences are computed asynchronously (after the action).
- They create emergent gameplay but are harder to control.
- TODO: Design the consequence system carefully to avoid punishing the player for legitimate play.

### 3.5 Recommended Strategy

**Use a combination of all three approaches:**

1. **Hard constraints** (validation): Planet destruction, gas giant terraforming, overlapping structures. These are always blocked.
2. **Resource constraints** (resource gating): Building, flying, terraforming. The player must have the resources.
3. **Soft constraints** (consequence gating): Over-expansion, environmental degradation, conflict. The game reacts.

This provides:
- **Clear boundaries** where the player can't go (hard constraints).
- **Meaningful choices** where resources are scarce (resource gating).
- **Emergent gameplay** where the world reacts (consequence gating).

### 3.6 Open Questions

- TODO: Define the complete list of hard constraints (actions that are always impossible).
- TODO: Define the complete list of resource costs for each action type.
- TODO: Design the consequence system — what consequences follow each action?
- TODO: Determine whether the game needs a "reversal" mechanic (undo, restore, repair) and its cost.
- TODO: Evaluate whether the game should have a "difficulty" setting that adjusts constraints (e.g., infinite resources vs. scarcity).

---

## 4. The "What's Important?" Problem

### 4.1 The Problem

In an infinite, procedurally generated world, most of the world is irrelevant to the player at any given time. The player cares about:
- Their colony/city (immediate vicinity)
- Nearby resources (within a few km)
- Nearby colonies (if multiplayer, within the same solar system)
- The current weather/season (local conditions)
- The current time of day (local conditions)
- Solar system events (fleet movements, orbital mechanics)

Everything else is background noise. But the simulation must still produce that noise so that events can "reach" the player:
- A volcanic eruption on the other side of the planet
- A fleet approaching from 100 AU away
- A political crisis in a distant colony
- A resource discovery by another player

The challenge is: **how much of the world do we simulate, and how much do we simulate on demand?**

### 4.2 Distance-Based Activity

The concept of "player interest radius" defines how far the player's attention extends:

| Scale Level | Interest Radius | What's Simulated |
|------------|----------------|-----------------|
| Street (1:10) | 100m | Individual entities (people, vehicles, small objects) |
| Building (1:50) | 500m | Building interior, adjacent buildings |
| City (1:200) | 5 km | Entire city, nearby infrastructure |
| Region (1:1,000) | 50 km | Multiple cities, regional resources |
| Planet (1:10,000) | Planet-wide | All colonies on the planet |
| Solar system (1:100,000) | System-wide | All planets, moons, fleets in the system |
| Deep space (1:1,000,000) | System + neighboring systems | Multiple systems, travel routes |

TODO: Verify these radius values. They should align with the scale transitions defined in CITY-MULTISCALE.md.

### 4.3 Proposed Simulation Strategies

#### Approach A: Distance-Based Simulation (Active/Inactive)

**Mechanism:**
- The world is divided into "active" and "inactive" regions.
- Active regions are within the player's interest radius (or close to it).
- Inactive regions are frozen — their state is saved, but they are not simulated.
- When the player moves into an inactive region, it becomes active and resumes simulation.

**Implementation:**
- Use a spatial index (octree, grid, or R-tree) to track active regions.
- Each region has an "active" flag and a "last updated" timestamp.
- When the player moves, regions within the interest radius are activated.

**Simulation cost per region type:**

| Region Type | Active Entities | Simulation Cost | Notes |
|------------|----------------|----------------|-------|
| Street (100m radius) | TODO | TODO | Individual entity simulation |
| City (5km radius) | TODO | TODO | Colony simulation, economy |
| Planet-wide | TODO | TODO | All colonies, weather, resources |
| System-wide | TODO | TODO | All planets, fleets, diplomacy |

TODO: Benchmark the actual simulation cost at each scale. This is critical for determining how many regions can be active simultaneously.

**Pros:**
- Simple model: active vs. inactive.
- Predictable performance.
- Easy to parallelize (each active region is independent).

**Cons:**
- When the player moves, newly activated regions may need to "catch up" (compute what happened while they were inactive).
- If many regions are active simultaneously, performance degrades.

#### Approach B: Event-Driven Simulation

**Mechanism:**
- Only the player's immediate vicinity is actively simulated.
- Distant regions are simulated asynchronously and only produce events that reach the player.
- The player never "sees" a distant region; they only receive events from it.

**Implementation:**
- Distant regions produce events at a reduced rate (e.g., 1 event per hour instead of 1 event per second).
- Events are queued and delivered to the player's simulation when they become relevant.
- Example: A volcanic eruption on the other side of the planet produces an event ("volcanic eruption at position X") that is delivered to the player when it affects them (e.g., ash cloud reaches the player's city).

**Event delivery mechanism:**
```python
class EventQueue:
    def deliver(self, event: Event, current_time: float):
        if event.impact_radius.contains(player.position):
            self.process(event)
        else:
            self.queue(event)  # Deliver when player enters impact radius
```

**Pros:**
- Minimal simulation cost for distant regions.
- Events feel natural — the player discovers distant events through their effects.

**Cons:**
- Complex event routing logic.
- Distant regions must still be simulated (at a reduced rate) to produce events.
- Some events may need to be retroactively computed (e.g., "what happened at colony X while I was away?").

#### Approach C: Hybrid (Recommended)

**Mechanism:**
- Within the player's interest radius (scale-appropriate): full simulation.
- Beyond the interest radius: event-driven simulation at reduced rate.
- Far beyond the interest radius: no simulation until an event is triggered.

**Implementation:**
```
Zone                    | Simulation Mode       | Update Rate
------------------------|----------------------|------------
Player vicinity         | Full simulation       | Real-time
Mid-range               | Event-driven          | Reduced (1/s every N seconds)
Far-range               | Event-triggered       | On demand
Beyond interest         | Dormant               | Only when triggered
```

**Event-triggered simulation:**
- A distant region is activated only when an event affects the player.
- Example: A political coup in a distant colony produces an event ("colony X has declared independence"). The event is delivered to the player regardless of distance.
- The distant colony's simulation is activated just long enough to produce the event, then deactivated again.

**Pros:**
- Most efficient: simulation is only active where needed.
- Events feel natural and emergent.
- Scalable to infinite worlds.

**Cons:**
- Complex event routing and queuing.
- Requires careful design of what produces events and how they travel.
- Distant regions may need to be "awakened" (loaded and simulated) to produce events.

### 4.4 Recommended Strategy

**Use Approach C (Hybrid) as the primary simulation model.**

- **Full simulation** within the player's current interest radius (scale-appropriate).
- **Event-driven simulation** at mid-range distances.
- **Event-triggered simulation** for far-range regions.
- **Dormant** for regions beyond the player's interest, but ready to activate if an event reaches the player.

Additionally:
- Use **level-of-detail (LOD) simulation**: at larger scales, entities are simulated at lower fidelity (e.g., a city is represented as a single "city entity" with aggregate stats rather than individual NPC simulation).
- Use **asynchronous simulation**: background threads compute events for distant regions, queuing them for delivery when relevant.

### 4.5 Simulation Cost Estimates

TODO: These numbers need actual benchmarking:

| Simulation Zone | Entities | Update Rate | CPU Cost | Memory |
|----------------|----------|------------|----------|--------|
| Player vicinity (scale 1-2) | TODO | Real-time | TODO ms/frame | TODO MB |
| City scale (scale 3-4) | TODO | TODO Hz | TODO ms/frame | TODO MB |
| Planet scale (scale 5) | TODO | TODO Hz | TODO ms/frame | TODO MB |
| Solar system scale (scale 6-7) | TODO | TODO Hz | TODO ms/frame | TODO MB |
| Dormant regions | 0 | N/A | 0 | Minimal (saved state only) |

### 4.6 Open Questions

- TODO: Determine the exact update rates for each simulation zone.
- TODO: Design the event system (message types, delivery guarantees, event routing).
- TODO: Determine whether background simulation threads are needed, and how many.
- TODO: Design the "wake-up" protocol for dormant regions (load state, simulate, produce events, save state, release).
- TODO: Determine the memory footprint of dormant regions (saved state only).

---

## 5. The "Save an Infinite World?" Problem

### 5.1 The Problem

How do you save an infinite, procedurally generated world? You cannot save the entire world — it is infinite. What needs to be saved are only the **non-procedural, player-modified** elements:

- Planet seeds (finite — one seed per celestial body)
- Colony states (finite — only planets the player has colonized)
- Player state (finite — position, inventory, progress, ship state)
- Built structures (finite — the player can only build so many)
- Terraformed terrain (finite — the player can only terraform so much)
- Events and relationships (finite — diplomatic relations, quest state, notifications)

All other aspects of the world are procedurally generated from seeds and can be regenerated on demand.

### 5.2 Save Categories

#### 5.2.1 Procedural Seeds (Always Saved)

Every celestial body has a procedural seed that determines its:
- Terrain (topography, geology)
- Atmosphere (composition, pressure, weather patterns)
- Resources (location and type of mineral deposits, water, energy sources)
- Ecology (if applicable — flora, fauna)
- Climate zones
- Natural features (mountains, rivers, oceans, volcanoes)

**Storage:** TODO bytes per body (seed size depends on the procedural generation algorithm).

#### 5.2.2 Modified Terrain (Saved Per Chunk)

When the player terraforms, mines, or modifies terrain, the modifications are saved per chunk:

| Modification Type | Storage per Chunk | Example |
|------------------|-------------------|---------|
| Terrain elevation change | TODO bytes | Mining a mountain |
| Atmosphere modification | TODO bytes | Adding oxygen to Mars |
| Water body creation | TODO bytes | Creating an ocean on a dry planet |
| Building foundation | TODO bytes | Roads, platforms, foundations |

**Storage:** TODO KB per modified chunk.

#### 5.2.3 Colony State (Saved Per Colony)

| Data | Size | Notes |
|------|------|-------|
| Colony name, location | TODO bytes | Name, planet, coordinates |
| Population | TODO bytes | Number, demographics, morale |
| Buildings | TODO structures | Per building: type, state, materials |
| Economy | TODO KB | Income, expenses, trade routes |
| Governance | TODO KB | Government type, policies, laws |
| Resources | TODO KB | Stockpile, production, consumption |
| Relationships | TODO KB | With other colonies, players, factions |
| History | TODO KB | Event log, decisions, milestones |

**Storage:** TODO MB per colony.

#### 5.2.4 Player State (Always Saved)

| Data | Size | Notes |
|------|------|-------|
| Position | TODO bytes | Coordinates (lat/lon/alt or 3D) |
| Inventory | TODO KB | Items, materials, resources |
| Ship(s) | TODO KB | Ship state, components, fuel, position |
| Progress | TODO KB | Achievements, unlocked features, tech tree |
| Reputation | TODO bytes | With factions, colonies, NPCs |
| Quest state | TODO KB | Active quests, completed quests, objectives |
| Preferences | TODO bytes | UI settings, control settings, audio |

**Storage:** TODO KB total.

#### 5.2.5 Distant State (Saved on Demand)

Events, relationships, and discoveries that are outside the player's immediate interest radius are saved asynchronously:
- Political events in distant colonies
- Fleet movements
- Resource discoveries by other players
- Natural disasters (volcanic eruptions, asteroid impacts)

**Storage:** TODO KB per event. Events are accumulated and batched.

### 5.3 Proposed Save Strategies

#### Approach A: Seed-Based Save

**Mechanism:** Save only the procedural seeds. Regenerate the entire world from seeds on load.

**Pros:**
- Simplest save system.
- No corruption risk (seeds are immutable).
- Very small save file size.

**Cons:**
- Slow regeneration (loading a world takes time proportional to how much has been modified).
- Cannot preserve player modifications (buildings, terraforming, colony state).
- Only viable for a game with no persistent world state.

**Save size:** TODO KB (just the seeds).

**Recommendation:** Not viable on its own. We need to save player modifications.

#### Approach B: Hybrid Save (Recommended)

**Mechanism:** Save seeds + non-procedural state (colonies, structures, terraforming, player state). Procedural chunks are discarded; modified chunks are saved.

**Pros:**
- Efficient: only modified data is saved.
- Fast load times: unmodified chunks are regenerated on demand.
- Scalable: save size grows only with player activity, not with world size.

**Cons:**
- More complex save system (must track modified vs. unmodified chunks).
- Corruption risk: if a modified chunk is corrupted, that area of the world is lost.
- Requires a reliable chunk management system.

**Save size:** TODO MB for a typical game session (depends on number of colonies, structures, modified chunks).

**Components:**

| Component | Storage | Notes |
|-----------|---------|-------|
| Planet seeds | TODO KB | One seed per celestial body visited/modified |
| Modified chunks | TODO MB | Per chunk: terrain modifications, buildings |
| Colony state | TODO MB | Per colony: economy, governance, population |
| Player state | TODO KB | Position, inventory, progress |
| Event log | TODO KB | Recent events, notifications |
| Metadata | TODO KB | Game version, save date, world seed |
| **Total** | **TODO MB** | For a typical session |

#### Approach C: Full Save

**Mechanism:** Save the entire world state. Every tile, every entity, every building, every colony, every event.

**Pros:**
- Complete state preservation.
- No regeneration needed.
- Fast load times (everything is already loaded).

**Cons:**
- Save file grows without bound.
- Extremely large save files (terabytes for a fully explored universe).
- Slow save/load times.
- Impractical for an infinite world.

**Save size:** TODO TB for a fully explored game (depends on world size and number of modified regions).

**Recommendation:** Not viable. This approach is only feasible for small, finite worlds.

### 5.4 Save Format and Serialization

TODO: Design the save format. Options:
- JSON (human-readable, slow, large)
- Protocol Buffers (binary, fast, compact)
- MessagePack (binary, human-readable-ish, compact)
- Custom binary format (fastest, most compact, hardest to debug)

TODO: Design the chunk indexing system for efficient lookup of modified chunks.

### 5.5 Save Size Estimates

TODO: Benchmark actual save sizes for various scenarios:

| Scenario | Colonies | Structures | Modified Chunks | Estimated Save Size |
|----------|----------|-----------|----------------|-------------------|
| New game (start screen) | 0 | 0 | 0 | TODO KB |
| Early game (1 colony) | 1 | TODO | TODO | TODO MB |
| Mid game (10 colonies) | 10 | TODO | TODO | TODO MB |
| Late game (100 colonies) | 100 | TODO | TODO | TODO MB |
| Full exploration (1000 colonies) | 1000 | TODO | TODO | TODO MB |
| Full universe (infinite) | ∞ | ∞ | ∞ | ∞ (not saved) |

### 5.6 Open Questions

- TODO: Determine the exact save format (JSON, Protobuf, MessagePack, custom binary).
- TODO: Determine the chunk size for modified terrain saving.
- TODO: Design the chunk indexing system (how do we quickly find which chunks are modified?).
- TODO: Determine the maximum save file size we want to support.
- TODO: Design the auto-save system (frequency, triggers, background saving).
- TODO: Design the save compression strategy (if any).

---

## 6. The "Player Gets Lost" Problem

### 6.1 The Problem

In an infinite, procedurally generated world with 7 scale levels, the player can easily become disoriented. Without markers (to keep the game immersive), the player has no way to know:
- Where they are
- Where they came from
- Where their base/colony is
- Where important locations are
- Which direction is which

This is a fundamental UX challenge that affects every scale level, but is most severe at surface and street scales.

### 6.2 Navigation Challenges by Scale

| Scale | Navigation Challenge | Primary Method |
|-------|---------------------|---------------|
| Street (1:10) | "Where am I in this city?" | Landmarks, building labels |
| Building (1:50) | "Where am I in this building?" | Room labels, signs |
| City (1:200) | "Where is my colony relative to..." | Minimap, city layout |
| Region (1:1,000) | "Where is the next colony?" | Regional map, travel routes |
| Planet (1:10,000) | "Where am I on this planet?" | Latitude/longitude, landmarks |
| Solar system (1:100,000) | "Where is the next planet?" | Star charts, orbital mechanics |
| Deep space (1:1,000,000) | "Where am I in the universe?" | Celestial navigation, beacons |

### 6.3 Proposed Navigation Strategies

#### Approach A: Landmark Navigation

**Mechanism:**
- Use visible landmarks (mountains, volcanoes, rivers, cities) as reference points.
- Landmarks are visible from great distances (especially at higher scales).
- The player can learn to navigate by recognizing landmarks.

**Implementation:**
- Generate prominent landmarks during procedural generation (mountain ranges, large rivers, distinctive buildings).
- Landmarks have names and are visible on maps.
- The player can set waypoints based on landmarks.

**Pros:**
- Immersive — no UI markers needed.
- Encourages exploration and learning.
- Works across all scales.

**Cons:**
- Not precise — "head toward the big mountain" is approximate.
- Requires the player to learn the landscape.
- Some procedurally generated planets may have few distinctive landmarks.

#### Approach B: Celestial Navigation

**Mechanism:**
- Use stars, planets, and moons as navigational aids.
- Each planet has a unique sky (star field, visible planets, moons) that changes based on the player's position and the time of year.
- The player can navigate by identifying constellations, planets, and the position of their home planet in the sky.

**Implementation:**
- Procedurally generate star fields based on the solar system's position in the galaxy.
- Track the position of the sun, planets, and moons from every point on the planet's surface.
- Display a "sky map" that shows the current sky with labeled celestial bodies.
- The player can use a compass that points toward celestial bodies.

**Pros:**
- Immersive — mirrors real-world celestial navigation.
- Always available (the sky is always visible).
- Works at all surface scales.
- Adds flavor and realism.

**Cons:**
- Requires the player to learn celestial navigation.
- Not precise enough for exact positioning (good for direction, not for "I'm 3km northeast of my base").
- Overcast skies or being underground would block celestial navigation.

#### Approach C: Coordinate System (Recommended as Primary)

**Mechanism:**
- Provide a coordinate system (latitude, longitude, altitude) at all surface scales.
- Display coordinates in the HUD (heads-up display).
- Allow the player to set waypoints by entering coordinates.
- Show a minimap with the player's position and waypoints.

**Implementation:**
- Latitude: -90° to +90° (equator = 0°).
- Longitude: -180° to +180° (or 0° to 360°).
- Altitude: relative to sea level (positive = above, negative = below).
- Coordinates are displayed in the HUD and on maps.
- The player can set waypoints by entering coordinates or by right-clicking on a map.

**Pros:**
- Precise — the player always knows their exact position.
- Simple — no learning curve.
- Works in all conditions (underground, overcast, etc.).
- Enables waypoint-based navigation.

**Cons:**
- Less immersive than landmark/celestial navigation.
- Can make the game feel less "natural" (like a video game HUD).
- May reduce exploration (the player can just enter coordinates to go anywhere).

### 6.4 Recommended Strategy

**Use Approach C (Coordinate System) as the primary navigation method, supplemented by Approaches A and B for immersion and flavor.**

| Tool | When Used | Precision | Immersion |
|------|-----------|-----------|-----------|
| Coordinates (HUD) | Always visible | Exact | Low |
| Minimap | Always visible | High | Medium |
| Landmarks | When visible | Low | High |
| Celestial navigation | On surface, clear sky | Medium | High |
| Waypoints | Player-set | Exact | Medium |

**Implementation:**
- Always display coordinates in the HUD.
- Always display a minimap at scales 1-5 (street through planet).
- Provide waypoint functionality (set/get/delete waypoints by coordinates or landmarks).
- Display celestial navigation aids at surface scales (sky map, compass).
- Use landmark names on maps and in the HUD when the player is near a landmark.
- Allow the player to toggle navigation aids on/off (some players prefer minimal HUD).

### 6.5 Minimap Design

TODO: Design the minimap UI. Key questions:
- What scale should the minimap cover?
- Should the minimap rotate with the player's orientation, or be fixed (north-up)?
- What information should appear on the minimap? (colony boundaries, roads, resources, weather, entities)
- Should the minimap be always visible, or toggleable?
- Should the minimap be circular (radar-style), rectangular, or free-form?

### 6.6 Beacon and Landmark System

TODO: Design the beacon system:
- Can the player place beacons? (Yes — the player should be able to mark locations)
- What information does a beacon display? (name, coordinates, notes)
- How many beacons can the player place? (TODO — limit to prevent clutter)
- Are beacons persistent? (Yes — they should persist across saves)
- Can beacons be shared with other players (multiplayer)? (TODO)

### 6.7 Open Questions

- TODO: Determine the coordinate system format (degrees, radians, grid cells).
- TODO: Determine whether the game should use real-world lat/lon or a custom coordinate system.
- TODO: Design the minimap UI (scope, rotation, information display).
- TODO: Design the beacon system (placement, information, limits, sharing).
- TODO: Determine whether the game needs a "search" function (find a location by name).
- TODO: Design the celestial navigation UI (sky map, compass, star chart).

---

## 7. The "Nothing is Separate" Problem

### 7.1 The Problem

In our game, everything is connected. A single player action can trigger cascading updates across multiple systems simultaneously. Consider building a road:

```
Road Construction
├── Rendering System
│   ├── Road mesh added to scene graph
│   ├── Road texture applied at all zoom levels
│   ├── Road lighting/shading computed
│   └── Road occlusion computed (horizon culling)
├── Traffic System
│   ├── Road registered as a traversable edge
│   ├── Pathfinding graph updated
│   ├── Vehicle routes recalculated
│   └── Traffic flow simulation updated
├── Economy System
│   ├── Road adds tax revenue to the colony
│   ├── Road increases property values nearby
│   ├── Road enables trade routes
│   └── Road construction costs deducted from colony budget
├── Terrain System
│   ├── Road tile marked as "modified"
│   ├── Road tile flagged in save system
│   └── Adjacent tiles may be affected (erosion, flooding)
├── Colony System
│   ├── Colony boundaries may be updated
│   ├── Colony population may be affected (attractiveness)
│   └── Colony happiness may change (better infrastructure)
├── Resource System
│   ├── Road may be built over a resource node
│   ├── Resource extraction may be impeded
│   └── Resource distribution may change
└── Diplomacy System
    ├── Road may cross a diplomatic boundary
    ├── Road may affect relations with another colony
    └── Road may enable trade agreements
```

A single action triggers **7+ system updates**. This is the "nothing is separate" problem: **no action exists in isolation.**

### 7.2 Cascading Update Costs

| System | Update Trigger | Update Cost | Notes |
|--------|---------------|-----------|-------|
| Rendering | Road mesh added | TODO ms | Depends on LOD, shaders |
| Traffic | Pathfinding graph update | TODO ms | Affects all vehicles in the colony |
| Economy | Tax, property value, budget | TODO ms | Depends on colony size |
| Terrain | Tile modification, save flag | TODO μs | Per-tile operation |
| Colony | Boundary, population, happiness | TODO ms | Depends on colony complexity |
| Resource | Node interference, distribution | TODO ms | Depends on resource density |
| Diplomacy | Boundary crossing, trade routes | TODO ms | Depends on number of colonies |
| **Total per road** | | **TODO ms** | Cumulative cost |

TODO: Benchmark the actual per-system update costs. These are critical for determining how many simultaneous updates the system can handle.

### 7.3 Proposed System Integration Approaches

#### Approach A: Event Bus

**Mechanism:**
- All system updates are events published to a shared event bus.
- Systems subscribe to event types they care about.
- When a road is built, the road system publishes events:
  - `RoadBuilt(position, road_id)`
  - `TerrainModified(position, road_chunk)`
  - `EconomyUpdate(colony_id, delta_revenue)`
  - `TrafficGraphUpdated(colony_id)`
- Each subscribing system processes the relevant events.

```python
class EventBus:
    def publish(self, event: Event):
        for subscriber in self._subscribers[event.type]:
            subscriber.handle(event)

class RoadSystem:
    def build_road(self, position):
        self._add_road(position)
        self.event_bus.publish(RoadBuilt(position, self.road_id))
        self.event_bus.publish(TerrainModified(position, self.road_chunk))

class TrafficSystem:
    def handle(self, event):
        if isinstance(event, RoadBuilt):
            self._update_pathfinding(event.position)
```

**Pros:**
- Decoupled systems — each system only cares about events it handles.
- Easy to add new systems (just subscribe to relevant events).
- Easy to trace event flow (event bus log).

**Cons:**
- Event ordering matters — if two events depend on each other, they must be published in the correct order.
- Event duplication — the same action may produce multiple events that do the same thing.
- Event storm — a single action may produce dozens of events, overwhelming subscribers.

**Cost:**
- Event publishing: TODO μs per event.
- Event delivery (to all subscribers): TODO μs per subscriber per event.
- TODO: Measure event bus overhead per action (expected: 10-50 μs per event, depending on number of subscribers).

#### Approach B: Transaction System

**Mechanism:**
- All system updates are grouped into transactions.
- A transaction has a list of operations and a list of compensating operations (for undo/rollback).
- The transaction is executed atomically — all operations succeed, or none do.
- If any operation fails, the entire transaction is rolled back.

```python
class Transaction:
    def __init__(self):
        self.operations = []
        self.compensations = []

    def add(self, operation, compensation):
        self.operations.append(operation)
        self.compensations.append(compensation)

    def execute(self):
        try:
            for op in self.operations:
                op.execute()
            return TransactionResult.SUCCESS
        except Exception as e:
            self.rollback()
            return TransactionResult.FAILED

    def rollback(self):
        for comp in reversed(self.compensations):
            comp.execute()

class RoadTransaction:
    def build_road(self, position):
        tx = Transaction()
        tx.add(
            lambda: rendering.add_road(position),
            lambda: rendering.remove_road(position)
        )
        tx.add(
            lambda: traffic.update_graph(position),
            lambda: traffic.rollback_graph(position)
        )
        tx.add(
            lambda: economy.update_tax(colony_id, delta),
            lambda: economy.rollback_tax(colony_id, delta)
        )
        return tx.execute()
```

**Pros:**
- Atomicity — either the entire action succeeds or is rolled back.
- Undo/redo is natural — just re-execute or re-run compensations.
- Error handling is clean — partial failures are automatically rolled back.

**Cons:**
- Complex to implement — every system must support compensating operations.
- Compensating operations may be expensive (what if undoing a road causes traffic to jam?).
- Transaction scope — when does a transaction start and end?

**Cost:**
- Transaction setup: TODO μs.
- Transaction execution: sum of all operation costs + TODO μs per operation.
- Transaction rollback: sum of all compensation costs.
- TODO: Measure transaction overhead (expected: 50-200 μs per transaction, depending on complexity).

#### Approach C: Dependency Graph

**Mechanism:**
- System updates form a dependency graph (DAG).
- Each update has dependencies on other updates.
- The graph is evaluated topologically — updates are executed in dependency order.
- Circular dependencies are detected and flagged as errors.

```python
class DependencyGraph:
    def evaluate(self, updates: List[Update]):
        # Build graph
        graph = self._build_graph(updates)
        # Topological sort
        ordered = self._topological_sort(graph)
        # Execute in order
        for update in ordered:
            update.execute()
```

**Pros:**
- Deterministic execution order.
- Detects circular dependencies (bugs).
- Enables parallel execution of independent updates.

**Cons:**
- Complex to maintain — every update must declare its dependencies.
- Graph evaluation overhead: TODO μs per update.
- May not scale to a large number of simultaneous updates.

**Cost:**
- Graph building: TODO μs per update (depends on number of dependencies).
- Topological sort: TODO μs per update (depends on graph size).
- TODO: Measure dependency graph overhead (expected: 10-100 μs per update, depending on complexity).

### 7.4 Recommended Strategy

**Use a combination of Approach A (Event Bus) and Approach B (Transaction System).**

| Aspect | Mechanism | Rationale |
|--------|-----------|-----------|
| Internal system communication | Event Bus | Decoupled, easy to extend |
| Player-facing actions | Transaction | Atomic, undoable |
| Cross-system updates | Dependency Graph (implicit) | Ensure correct ordering |

**Architecture:**
1. The player performs an action (e.g., build a road).
2. A transaction is created with all system operations (rendering, traffic, economy, terrain, etc.).
3. Each operation publishes an event to the event bus as it executes.
4. Subscribing systems react to the events (e.g., traffic system updates pathfinding).
5. If any operation fails, the transaction is rolled back (all operations are undone).
6. The dependency graph is implicit — events are published in order, and subscribers process them in order.

**This provides:**
- **Atomicity** (transaction system).
- **Undo/redo** (compensating operations).
- **Decoupling** (event bus).
- **Correct ordering** (event bus ordering + implicit dependencies).
- **Extensibility** (new systems subscribe to events).

### 7.5 Cross-System Conflict Resolution

When multiple systems try to update the same data simultaneously, conflicts must be resolved:

| Conflict Type | Example | Resolution Strategy |
|--------------|---------|-------------------|
| Spatial conflict | Road built over a resource node | Resource node is marked "covered"; player is notified. |
| Economy conflict | Two colonies claim the same tax revenue | Priority based on colony age or player choice. |
| Traffic conflict | Two roads try to claim the same edge | First-come-first-served; second road is rerouted. |
| Terrain conflict | Two players try to modify the same tile | Last-write-wins; first player is notified. |
| Entity conflict | Two players build at the same location | Collision detection; one placement fails. |

TODO: Design the complete conflict resolution system. This is a significant subsystem that needs careful design.

### 7.6 Open Questions

- TODO: Determine the exact event types that each system publishes and subscribes to.
- TODO: Design the transaction system interface (operations, compensations, rollback).
- TODO: Design the conflict resolution system (spatial, economic, traffic, terrain, entity).
- TODO: Determine whether cross-system updates should be synchronous or asynchronous.
- TODO: Design the undo/redo system (how far back does the history go?).
- TODO: Determine the maximum number of simultaneous updates the event bus can handle.

---

## 8. The "Player Can Break Everything" Problem

### 8.1 The Problem

In an open, procedural world, the player has the freedom to:
- Build anything they have the resources for
- Modify terrain anywhere on a planet
- Expand their colonies indefinitely
- Engage in conflict with other players/colonies
- Destroy existing structures

With this freedom comes the risk that the player can:
- Break the simulation (too many active entities, colonies, or structures)
- Break the game (create a state that the game cannot recover from)
- Break the fun (create a situation where the player's own actions make the game unenjoyable)

We need to prevent the player from breaking the game without restricting their freedom to the point of boredom.

### 8.2 Possible Catastrophic Scenarios

| Scenario | Description | Impact |
|----------|-------------|--------|
| Planetary sterilization | Terraform a habitable planet into an uninhabitable one | Colony loses all habitats; population evacuated or dies |
| Economic collapse | Destroy all buildings in a major city | City's economy collapses; tax revenue drops to zero |
| Traffic gridlock | Build a structure that blocks all roads to a colony | No vehicles can reach the colony; it becomes isolated |
| Over-expansion | Build 1,000 colonies on a single planet | Simulation slowdown; entities exceed capacity |
| Resource depletion | Mine all resources on a planet | No more resources available; colonies run out of materials |
| Population collapse | Overwork or underfeed a colony's population | Population declines; colony becomes unviable |
| Environmental disaster | Trigger a volcanic eruption or asteroid impact near a colony | Colony destroyed; player loses investment |
| Naval blockade | Block all space routes to a planet | Colony cannot import/export; isolation |
| Diplomatic isolation | Alienate all other colonies and factions | No trade, no diplomacy, no help |

TODO: Identify more catastrophic scenarios. This list is incomplete.

### 8.3 Proposed Mitigation Strategies

#### Approach A: Consequence System

**Mechanism:**
- Every action has consequences.
- If the player breaks things, the game reacts naturally.
- The player is not stopped — they are allowed to break things, but the consequences are severe.

**Examples:**
- Terraform a habitable planet → the planet becomes uninhabitable → colonies evacuate → player loses infrastructure investment.
- Destroy all buildings in a city → the city's population declines → tax revenue drops → player can't afford to rebuild.
- Over-expand → simulation slowdown → colony management becomes harder → colonies fail.
- Trigger a disaster → the disaster spreads → nearby colonies are affected → player may need to spend resources on rescue.

**Pros:**
- Preserves player freedom.
- Creates emergent, interesting gameplay.
- The world feels alive and reactive.

**Cons:**
- The player may feel frustrated by consequences they didn't anticipate.
- Consequences must be fair — the player should understand the risks.
- Some consequences may be irreversible, which can feel punishing.
- Designing a balanced consequence system is difficult.

**Implementation:**
```python
def execute_action(action: Action):
    result = action.execute()
    if result.success:
        for consequence in action.consequences():
            consequence.apply(world_state)
            world_state.log(consequence)
        world_state.notify_player(action, consequences)
```

#### Approach B: Limit System

**Mechanism:**
- Some actions are simply impossible.
- The player is prevented from performing actions that would break the game.
- Limits are based on game balance, technical constraints, and narrative consistency.

**Examples:**
- Cannot terraform gas giants (no solid surface).
- Cannot destroy moons (they are not structures).
- Cannot build inside a planet's core (it's not accessible).
- Cannot have more than N colonies (technical limit).
- Cannot build structures that overlap (collision detection).

**Pros:**
- Simple to implement and understand.
- Prevents game-breaking scenarios.
- No frustration from unexpected consequences.

**Cons:**
- Restricts player freedom.
- May feel arbitrary ("why can't I terraform a gas giant?").
- Can make the world feel constrained.

**Implementation:**
```python
def can_execute_action(action: Action) -> bool:
    if action.type == TERRAFORM and action.target.is_gas_giant():
        return False  # No solid surface
    if action.type == BUILD and action.target.is_moon():
        return False  # Moons are not buildable
    if action.type == BUILD and world.colony_count >= MAX_COLONIES:
        return False  # Technical limit
    return True
```

#### Approach C: Hybrid (Recommended)

**Mechanism:**
- Actions that are physically impossible are blocked (Approach B).
- Actions that are physically possible but game-breaking have severe consequences (Approach A).
- The player is free to make mistakes, but the consequences are real.

**Examples:**
- Cannot terraform gas giants → physically impossible (no surface).
- Can terraform a habitable planet → physically possible, but the consequences are severe (planet dies, colonies evacuate).
- Can destroy a building → physically possible, but the consequences are severe (economic collapse, loss of resources).
- Can over-expand → physically possible, but the consequences are severe (simulation slowdown, colony management becomes harder).

**Pros:**
- Preserves player freedom where it matters.
- Prevents physically impossible actions.
- Creates emergent gameplay through consequences.
- Balanced: the player can break things, but the world survives.

**Cons:**
- Requires careful design of both limits and consequences.
- Limits must be well-explained (why can't I do this?).
- Consequences must be fair and predictable.

**Classification of actions:**

| Action Type | Limit | Consequence | Example |
|------------|-------|-----------|---------|
| Physically impossible | Blocked | N/A | Terraform gas giant |
| Physically possible, trivial | Allowed | Minimal | Build a wall |
| Physically possible, severe | Allowed | Severe | Terraform a planet |
| Physically possible, catastrophic | Allowed | Catastrophic (but survivable) | Destroy all buildings in a city |
| Technically impossible | Blocked | N/A | 10,000 active colonies |

### 8.4 Specific Limit and Confluence Matrix

| Action | Limit | Consequence if Violated |
|--------|-------|----------------------|
| Terraform gas giant | Blocked | "No solid surface available" |
| Destroy a moon | Blocked | "Moons cannot be destroyed" |
| Terraform a habitable planet | Allowed | Planet becomes uninhabitable; colonies evacuate; infrastructure lost |
| Destroy all buildings in a city | Allowed | City economic collapse; population decline; tax revenue drops |
| Block all roads to a colony | Allowed | Colony becomes isolated; trade stops; population declines |
| Over-expand (1000+ colonies) | Technically limited | Simulation slowdown; entities capped at MAX |
| Mine all resources on a planet | Allowed | Resources depleted; no new extraction possible |
| Trigger a disaster near a colony | Allowed | Colony may be destroyed; player may need to evacuate |
| Destroy a critical infrastructure building | Allowed | Cascading failures (power, water, food); colony affected |

TODO: Design the "cascading failure" system for infrastructure. When a critical building is destroyed, how do failures propagate?

### 8.5 Reversibility

Not all actions should be reversible. Some should be permanent:

| Action | Reversible? | Rationale |
|--------|-----------|-----------|
| Build a structure | Yes | Minor consequence, easy to undo |
| Destroy a structure | Yes, with penalty | Loss of materials, economic cost |
| Terraform a planet | No, or very expensive | Long-term environmental change |
| Destroy a moon | N/A (blocked) | N/A |
| Terraform a gas giant | N/A (blocked) | N/A |
| Trigger a disaster | No | Catastrophic, irreversible |
| Over-expand | No | Too late to undo; must manage decline |
| Lose a colony | No | Population is gone; infrastructure is gone |

TODO: Design the reversibility rules. Which actions can be undone, and at what cost?

### 8.6 Safety Nets

Even with a consequence system, we need safety nets to prevent the player from being completely locked out of the game:

| Safety Net | Description | Trigger |
|-----------|-------------|---------|
| Colony rescue | Player can send emergency supplies to a failing colony | Colony population < threshold |
| Economic bailout | Player can spend resources to prevent economic collapse | Colony tax revenue < threshold |
| Disaster response | Player can send rescue ships after a disaster | Disaster event detected |
| Population migration | Surviving population can migrate to a nearby colony | Colony population = 0 |
| Salvage operation | Player can salvage destroyed structures for partial materials | Structure destroyed |

TODO: Design the safety net system in detail. These should be rare but available when the player makes a critical mistake.

### 8.7 Open Questions

- TODO: Design the complete list of physically impossible actions (the "cannot do" list).
- TODO: Design the consequence system for each "severe" action.
- TODO: Design the cascading failure system for infrastructure destruction.
- TODO: Design the reversibility rules (what can be undone, and at what cost?).
- TODO: Design the safety net system (rescue, bailout, salvage).
- TODO: Determine the maximum number of active entities, colonies, and structures (technical limits).
- TODO: Determine the simulation slowdown threshold and how to communicate it to the player.

---

## Appendix: Glossary

| Term | Definition |
|------|-----------|
| Celestial body | A planet, moon, asteroid, or other object in space |
| Chunk | A procedural region of a planet (TODO: define size) |
| Colony | A player-established settlement on a celestial body |
| Interest radius | The radius within which the player actively simulates and renders the world |
| LOD | Level of Detail — the fidelity at which entities are simulated/rendered |
| Scale level | One of the 7 zoom levels in the game (street through deep space) |
| Seed | A procedural generation seed that determines the appearance of a celestial body |
| Terraform | To modify a planet's environment to make it habitable |
| Waypoint | A saved location that the player can navigate to |

---

## Appendix: References

| Document | Relevance |
|----------|-----------|
| [CITY-ARCH](./CITY-ARCH.md) | Performance budgets that bound simulation and rendering costs |
| [CITY-MULTISCALE](./CITY-MULTISCALE.md) | Scale transitions that define the 7 zoom levels |
| [CITY-PLANET](./CITY-PLANET.md) | Planet generation, resource distribution, atmosphere |
| [CITY-WORLD](./CITY-WORLD.md) | City simulation, entity lifecycle, event processing |
| [CITY-EMPIRE](./CITY-EMPIRE.md) | Colony governance, diplomacy, economic systems |

---

*This document is a living artifact. As the architecture evolves, update this document with new findings, decisions, and open questions.*
