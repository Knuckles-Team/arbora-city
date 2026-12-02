# Physics, Time, Networking, and UX at Multiple Scales

> **Status:** Exploration Document
> **Dependencies:** CITY-ARCH, CITY-MULTISCALE, CITY-PLANET, CITY-WORLD, CITY-EMPIRE, CITY-RENDER
> **Scope:** This document explores problems not yet documented in the core architecture. Each section presents the problem, critical questions, proposed solutions, and — where possible — computational and UX cost analysis.

---

## 1. Physics at Multiple Scales

### 1.1 The Problem

The simulation must operate across seven scale levels, each requiring fundamentally different physics models. A single unified physics model is insufficient because the phenomena at each scale are qualitatively different:

| Scale | Physics Model | Primary Forces | Typical Object Sizes | Simulation Tick |
|---|---|---|---|---|
| Galaxy | Negligible | Gravitational lensing (visual only) | Stars, nebulae | No physics (visual only) |
| Solar System | Orbital mechanics (Keplerian) | Gravity (central body) | Planets, moons, ships | 1–10 Hz |
| Planet | Planetary physics | Gravity, atmosphere, weather | Continents, oceans | 5–20 Hz |
| City | Vehicle + character + building physics | Gravity, friction, collision | Buildings, vehicles, characters | 30–60 Hz |
| Interior | Object physics | Gravity, friction, collision, rotation | Furniture, tools, books | 30–60 Hz |
| Room | Detailed object physics | Rigid body dynamics, joints | Individual objects, hands | 60–120 Hz |

A ship traveling from a gas giant to a rocky planet needs to transition through orbital mechanics → atmospheric re-entry → surface landing — each governed by different physics. Characters walking on Pluto (0.62 m/s² gravity) behave fundamentally differently from characters on Jupiter's theoretical solid surface (24.79 m/s²).

### 1.2 Critical Questions

**Q: How do we handle gravity on different planets?**
- Pluto: 0.62 m/s² (6% Earth gravity)
- Earth: 9.81 m/s² (baseline)
- Mars: 3.72 m/s² (38% Earth gravity)
- Jupiter: 24.79 m/s² (theoretical at cloud tops — 2.5x Earth)
- Super-Earth (hypothetical): up to ~39.2 m/s² (4x Earth)

Characters on low-gravity planets would exhibit bouncing, high jumps, and slow falls. On high-gravity planets, movement would be laborious, fall damage increased, and structural requirements for buildings would scale dramatically.

**Q: How do we handle atmosphere on different planets?**
- Earth: N₂ (78%) / O₂ (21%) / trace gases — breathable, moderate density
- Venus: CO₂ (96.5%) / N₂ (3.5%) — unbreathable, extremely dense (92 atm)
- Mars: CO₂ (95.3%) / Ar / N₂ — unbreathable, thin (0.6% Earth pressure)
- Gas Giants (Jupiter, Saturn): H₂ (90%+) / He — no solid surface, no breathable atmosphere
- Moon: negligible atmosphere — no air resistance, no weather

Atmosphere affects: aerodynamic drag on ships, character breathing (suit requirements), weather systems, sound propagation, and visual haze/fog.

**Q: How do we handle vehicle physics on different gravity/atmosphere combos?**
A spacecraft that flies on Earth (dense atmosphere, moderate gravity) may behave completely differently on Mars (thin atmosphere, lower gravity) or in the vacuum of space (no atmosphere, orbital mechanics). This means:

- Lift generation scales with atmospheric density and velocity²
- Thrust-to-weight ratio changes with gravity
- Drag scales with atmospheric density
- Heat shielding may be needed for atmospheric re-entry on planets with thick atmospheres (Venus) but not on thin-atmosphere planets (Mars)

**Q: Can a character walk on a planet with 0.62 m/s² gravity?**
Yes, but they would exhibit a bouncing gait. Human walking relies on a "falling forward" mechanism — at low gravity, each step becomes a controlled leap. After initial disorientation, characters could adapt their animation and movement parameters.

**Q: Can a ship land on a gas giant?**
No solid surface exists. Landing is impossible by conventional means. Ships can only:
- Orbit the planet
- Land on floating platforms (if placed)
- Dive into the atmosphere (with increasing pressure/heat until destruction)
- This must be clearly communicated to prevent player confusion

**Q: How do we handle structural physics for buildings on high-gravity planets?**
Buildings on high-gravity planets would require:
- Thicker load-bearing walls (proportional to gravity × building mass)
- Wider foundations (pressure on ground = weight / base area)
- Potentially different architectural styles (lower, wider, dome-shaped)
- Material strength requirements could make some Earth-construction materials insufficient

### 1.3 Proposed Solutions

#### Solution A: Planet-Specific Physics Engine

Each planet defines its own physics parameters:

```typescript
interface PlanetPhysicsParams {
  gravity: number;          // m/s²
  atmosphere: {
    density: number;        // kg/m³ (relative to Earth = 1.225)
    composition: string[];  // ['N2', 'O2', ...]
    pressure: number;       // atm (relative to Earth = 1)
    breathable: boolean;
  };
  surfaceType: 'solid' | 'liquid' | 'gas' | 'mixed';
  magneticFieldStrength: number;  // Tesla (affects radiation, compass)
  axialTilt: number;          // degrees (seasons)
  rotationPeriod: number;     // seconds
  orbitPeriod: number;        // seconds
}
```

All entities (characters, vehicles, buildings) read these parameters and adapt:

- Character movement speed scales with √(gravity_ratio)
- Vehicle lift scales with (atmospheric_density) × (velocity²)
- Building structural requirements scale with gravity × mass
- Projectile trajectories use planet-specific gravity

**Costs:**
- ✅ **Modular**: Easy to add new planet types
- ✅ **Accurate**: Each planet can have realistic physics
- ❌ **Complex**: Every system must query planet parameters
- ❌ **Overhead**: Per-frame planet lookups for every entity
- ❌ **Validation**: Must ensure all physics systems respect the planet params

**Estimated cost per frame (50,000 entities):**
- Planet param lookup: 50,000 × ~50ns = 2.5ms
- Gravity applied to all entities: 50,000 × ~100ns = 5.0ms
- Atmospheric drag for flying entities: ~10,000 × ~200ns = 2.0ms
- **Total: ~9.5ms per frame at 60 Hz** — acceptable but grows with entity count

#### Solution B: Unified Physics Engine

One physics engine (e.g., PhysX, Bullet, or custom) handles all scales. Physics parameters vary but the engine is the same.

```typescript
// The engine itself doesn't care about "planet" or "room"
// It only cares about rigid bodies, forces, and constraints
interface PhysicsWorld {
  addRigidBody(body: RigidBody): void;
  applyForce(body: RigidBody, force: Vector3): void;
  setGravity(vector: Vector3): void;
  setGravityScale(scale: number): void; // 0.062 for Pluto, 2.52 for Jupiter
  step(dt: number): void;
  // ... collision detection, joints, constraints
}
```

Each scale configures the engine differently:
- Galaxy: physics disabled (no collisions needed)
- Solar system: custom orbital physics (not general rigid body)
- Planet+ scales: rigid body physics with gravity scale

**Costs:**
- ✅ **Simplicity**: One codebase to maintain, test, and optimize
- ✅ **Consistency**: Same behavior at every scale (by design)
- ✅ **Reusability**: Physics code for rooms can be reused for cities
- ❌ **Overhead at large scales**: Rigid body physics is overkill for orbital mechanics
- ❌ **Scale mismatch**: Using rigid body physics for orbital mechanics wastes computation
- ❌ **Floating point precision**: Same engine must handle millimeter-scale and kilometer-scale

**Estimated cost per frame:**
- Galaxy: physics engine running but 0 bodies → ~0.1ms (overhead)
- Solar system: 50 orbits × Kepler solver → ~5ms
- Planet: 100,000 rigid bodies → TODO: benchmark PhysX/Bullet at this scale
- Room: 500 rigid bodies → ~1–3ms typical
- **Risk: the room-scale physics could be bottlenecked by the planet-scale physics overhead if they share the same engine instance**

#### Solution C: No Physics at Low Zoom

At planet+ scale, only orbital mechanics (no object physics). Full physics only at city+ scale.

This means:
- Galaxy scale: visual rendering only (star positions, colors)
- Solar system: Keplerian orbital mechanics only (no collisions between planets)
- Planet surface: full physics enabled (entering atmosphere triggers physics initialization)
- City+: all physics active

**Costs:**
- ✅ **Efficient**: No wasted physics computation at scales where it doesn't matter
- ✅ **Clean separation**: Clear boundary between orbital and physical simulation
- ❌ **Transition complexity**: When does physics "turn on"? On atmospheric entry? At a certain altitude threshold?
- ❌ **Discontinuity risk**: If a player zooms from city to galaxy and back, physics state must be preserved
- ❌ **Edge case**: What about a ship in orbital approach? It's planet-scale but needs physics for trajectory

**Estimated cost per frame:**
- Galaxy: 0ms (physics engine not running)
- Solar system: 5–10ms (Kepler solver only)
- Transition zone (atmosphere entry): physics initialized → TODO: benchmark
- City+: same as Solution B at city scale

### 1.4 Recommendation

**Adopt a hybrid approach combining Solution A and Solution C:**

1. Use a **physics layer architecture** where each scale activates/deactivates its physics layer:
   - Galaxy: no physics layer active
   - Solar system: orbital physics layer (custom Kepler solver, not rigid body)
   - Planet surface: full physics layer (rigid body)
   - City+: full physics layer (rigid body, character AI, building)
   - Room: full physics layer (rigid body, detailed object interaction)

2. Each planet provides its **physics parameters** (Solution A), which the active physics layer reads:
   - Gravity affects character movement, projectile trajectories, fall damage
   - Atmospheric density affects drag, lift, sound, weather
   - Surface type affects whether landing is possible

3. **Transition triggers**: Physics layers activate/deactivate based on zoom level and distance from surfaces. The transition zone (e.g., 100 km to 10 km altitude) gradually enables physics.

**Open Questions:**
- TODO: Determine the exact transition altitude where physics layers activate
- TODO: Benchmark rigid body physics at 100,000+ bodies on planet scale
- TODO: Design the physics parameter interface for new planet types
- TODO: Define the atmospheric re-entry physics model (heat, drag, deceleration)

---

## 2. Time and Calendar at Multiple Scales

### 2.1 The Problem

Different planets have vastly different day lengths and orbital periods. A "day" on Mercury is 58.6 Earth days. A "day" on Jupiter is only 0.41 Earth days. Venus has a 243-day rotation period and a 224.7-day orbital period (its day is longer than its year).

When a player is managing a colony on Venus and another on Mercury, what does "it's been a week" mean? The game cannot use a single absolute time unit that makes sense at all scales.

| Planet | Rotation Period (Earth days) | Orbital Period (Earth days) | Year in Local Days |
|---|---|---|---|
| Mercury | 58.6 | 88.0 | 1.5 |
| Venus | 243.0 | 224.7 | 0.92 (retrograde) |
| Earth | 1.0 | 365.25 | 365.25 |
| Mars | 1.03 | 687.0 | 668.6 |
| Jupiter | 0.41 | 4332.6 | 10,586.5 |
| Saturn | 0.44 | 10,759 | 24,677 |

### 2.2 Critical Questions

**Q: Does the player experience a Venus day (243 Earth days) in-game?**
If in-game time runs at 1:1 with real time, a Venus day would take 243 real-time days to pass. That's unacceptable. If the game uses accelerated time, then what is the base tick rate?

**Q: Can the player adjust the time scale?**
Most space games use time acceleration: 1x (real-time), 10x, 100x, 1000x, 10000x. At 10000x, one real-time second equals 10,000 in-game seconds. A Venus day (20,995,200 in-game seconds) would take about 3.5 hours of real-time at 10000x speed.

**Q: How does the game calendar work across multiple planets?**
If a player has colonies on Earth and Jupiter, which calendar do they use? Options:
- Use a single "unified" calendar (e.g., "Galactic Standard Time" with days defined arbitrarily)
- Each planet shows its local time (local sunrise, local sunset, local date)
- Player chooses a reference planet

**Q: How do we handle long orbital periods?**
Jupiter's year is 4,332.6 Earth days (11.86 years). If events are seasonally triggered (e.g., "harvest season"), waiting 12 years for a season is impractical even at 1000x time acceleration:
- At 1000x: 4,332.6 real-time days / 1000 = 4.33 real-time days for a full year
- At 10000x: 4.33 real-time hours for a full year
- At 100000x: 4.33 real-time minutes for a full year

**Q: Does the player age in the game?**
If characters age, a character born on a planet with a 0.41-day rotation would experience 2.44 times as many days per Earth year as a character on Earth. Their "biological clock" could be:
- Tied to real-time (no planet effects)
- Tied to local planet days (fast rotation = faster aging)
- Tied to orbital periods (planet years)
- Irrelevant (characters don't age in this game)

### 2.3 Proposed Solutions

#### Solution A: Variable Time Scale

The player controls time acceleration. A global time scale variable affects all planets uniformly.

```typescript
interface TimeSystem {
  // Global simulation time (unified)
  tick: number;           // Current simulation tick
  tickRate: number;       // Ticks per second (base: 10 Hz)
  timeScale: number;      // Multiplier: 0.1x, 1x, 10x, 100x, 1000x, 10000x
  paused: boolean;

  // Per-planet local time derived from global time
  getLocalTime(planet: Planet): LocalDateTime {
    const elapsedTicks = this.tick * this.timeScale;
    const planetDayTicks = planet.rotationPeriod * this.tickRate;
    const dayInCycle = (elapsedTicks % planetDayTicks) / planetDayTicks;
    const dayNumber = Math.floor(elapsedTicks / planetDayTicks);
    return {
      dayNumber,
      timeOfDay: dayInCycle,    // 0.0 = midnight, 0.5 = noon, 1.0 = midnight
      yearNumber: Math.floor(dayNumber / planet.orbitalDays),
    };
  }
}

interface LocalDateTime {
  dayNumber: number;      // Day 1, 2, 3... on this planet
  timeOfDay: number;      // 0.0 to 1.0 (fraction of day)
  yearNumber: number;     // Year 1, 2, 3... on this planet
  season?: number;        // Optional: 0-3 for seasons
}
```

Time scale controls:
| Time Scale | 1 Real Second = | Venus Day Takes | Jupiter Year Takes |
|---|---|---|---|
| 0.1x | 0.1 ticks | ~2,430 real seconds (~40 min) | ~4,333 real days (~12 years) |
| 1x | 1 tick | ~243 real seconds (~4 min) | ~4,333 real days |
| 10x | 10 ticks | ~24.3 real seconds | ~433 real days |
| 100x | 100 ticks | ~2.43 real seconds | ~43 real days |
| 1000x | 1000 ticks | ~0.243 real seconds | ~4.3 real days |
| 10000x | 10,000 ticks | ~0.0243 real seconds | ~0.43 real days (~10 hours) |

**Costs:**
- ✅ **Simple**: One time system, easy to reason about
- ✅ **Player control**: Player adjusts to their preferred pace
- ✅ **Consistent**: All planets progress uniformly from a global perspective
- ❌ **Unrealistic feel**: Time acceleration removes the "realism" of different day lengths
- ❌ **UI confusion**: Player needs to understand that "10:00 AM on Venus" vs "10:00 AM on Earth" have different meanings
- ❌ **Event scheduling**: Events that depend on specific local times (e.g., "at noon on Mars") require careful tracking

**Calendar system:**
- **Global calendar**: Unified tick count. Base unit is "tick" (10 Hz). 1 tick = 0.1 real seconds at 1x speed.
- **Local calendar**: Derived from global time using planet parameters. Each planet shows its own day/year.
- **No manual time zone conversion**: The game handles it automatically.

#### Solution B: Relative Time (Planet-Centric)

The game uses "planet days" as the unit. 1 planet day = whatever the planet's rotation period is.

```typescript
// All times measured in "planet days"
// A "day" on Earth = 1 planet day
// A "day" on Jupiter = 1 planet day
// The game doesn't care about Earth-equivalent lengths
interface RelativeTime {
  units: 'planet_days' | 'planet_years';
  value: number;
}

// All scheduling uses planet-relative units
const workdayDuration: RelativeTime = { units: 'planet_days', value: 0.5 };  // Half a day on whatever planet
const harvestSeason: RelativeTime = { units: 'planet_years', value: 0.25 };  // A quarter of the planet's year
```

**Costs:**
- ✅ **Intuitive locally**: "5 days until harvest" means 5 days on that planet, regardless of length
- ✅ **Natural for planetary simulation**: Each planet's clock is independent
- ❌ **Complex cross-planet comparison**: "Is event A happening before or after event B on different planets?" requires conversion
- ❌ **UI complexity**: Player needs to understand two different calendars simultaneously
- ❌ **Save file complexity**: Storing time requires either converting to a common unit or storing planet-relative timestamps with planet references

**Calendar system:**
- Each planet has its own independent clock
- Global operations (e.g., "empire-wide events") must convert between planet clocks
- Cross-planet communication (messages between colonies) must handle time differences

#### Solution C: Player-Controlled Time (Idle Time Acceleration)

When the player is actively playing, time runs at real-time or slightly accelerated. When the player leaves the game or is idle, time accelerates massively.

```typescript
interface PlayerTimeControl {
  // Active play mode (player is interacting)
  activeTimeScale: 1x | 10x | 100x;

  // Idle mode (player is away from keyboard)
  idleTimeScale: 1000x | 10000x | 100000x;

  // Auto-pause conditions
  autoPauseWhen: {
    noPlayersOnline: boolean;    // Pause when no players are connected
    noActiveTasks: boolean;      // Pause when no tasks are running
    manualPause: boolean;        // Player explicitly paused
  };

  // Wake-up events (unpause when something important happens)
  wakeUpOn: ['resourceFound', 'emergency', 'tradeOffer', 'militaryThreat'];
}
```

**Costs:**
- ✅ **Efficient**: No unnecessary simulation when player is away
- ✅ **Practical for management games**: Player can check in periodically
- ❌ **Unrealistic**: The game world advances rapidly when the player isn't looking
- ❌ **Event loss risk**: Important events might happen during idle acceleration and go unnoticed
- ❌ **Multiplayer issues**: In multiplayer, one player's idle acceleration doesn't work if other players are active

**Calendar system:**
- Same as Solution A (unified tick-based time)
- Additional "idle acceleration" multiplier on top of active time scale
- Wake-up events trigger a "time summary" showing what happened while away

### 2.4 Recommendation

**Adopt Solution A (Variable Time Scale) as the primary system, with Solution C (Idle Time Acceleration) as an optional overlay for single-player mode.**

1. **Unified global time** using tick counts with planet-relative conversion
2. **Player-controlled time scale** with presets: 0.1x, 0.5x, 1x, 5x, 10x, 50x, 100x, 500x, 1000x, 5000x, 10000x
3. **Idle acceleration** as an optional mode (only in single-player)
4. **Local time display** for every planet showing: local day, local time of day, local year, local season
5. **Cross-planet calendar view** showing events on a unified timeline with planet-relative annotations

**Calendar display design:**
```
┌─────────────────────────────────────────────────┐
│ Earth:  Day 2847  |  14:32  |  Year 8  |  Autumn │
│ Mars:    Day 1893  |  06:17  |  Year 3  |  Spring  │
│ Jupiter: Day 12504 |  21:05  |  Year 1  |  Winter  │
└─────────────────────────────────────────────────┘
  Time Speed: 100x  [0.1x  1x  10x  50x  100x  500x  1000x]
```

**Open Questions:**
- TODO: Determine the maximum reasonable time acceleration (10000x? 100000x?)
- TODO: Design the cross-planet event scheduling system
- TODO: Define whether characters age (and at what rate)
- TODO: Design the calendar UI at different scales (planet scale vs. empire scale)
- TODO: Decide whether to use a single "Galactic Standard Time" as a reference

---

## 3. Multiplayer Network Architecture

### 3.1 The Problem

If multiple players can share the same space, the network architecture must handle:
- State synchronization across potentially thousands of entities
- Conflict resolution when players interact with the same resources
- Lag compensation so that fast-paced interactions feel fair
- Authority delegation (who decides what's true?)

The scale at which multiplayer operates varies:

| Multiplayer Scope | Description | Max Players | Tick Rate |
|---|---|---|---|
| Planet share | Multiple players on the same planet | TODO: estimate | 10–20 Hz |
| Solar system share | Multiple players in the same solar system (different planets) | TODO: estimate | 1–5 Hz |
| Building share | Multiple players inside the same building | TODO: estimate | 30–60 Hz |
| City share | Multiple players in the same city | TODO: estimate | 10–20 Hz |

### 3.2 Critical Questions

**Q: What's the maximum number of players per planet?**
This depends on the game design. If planets are instanced, each instance has a limit. If planets are shared, the limit is the server's ability to sync state.

**Q: What's the maximum number of players per solar system?**
Solar system sharing is easier than planet sharing because players are on separate planets with separate state. The server just needs to broadcast interplanetary events (trades, messages, ship trajectories).

**Q: How do we handle state synchronization between players?**
Options:
- **Full state sync**: Server sends the complete world state to each client every tick. Bandwidth: ~MB/s for a full planet.
- **Delta sync**: Server sends only changes since the last tick. Bandwidth: ~KB/s for deltas.
- **Event-based**: Server sends only player actions and their results. Clients reconstruct state. Bandwidth: ~hundreds of bytes/s.

**Q: How do we handle lag compensation?**
When player A fires at player B, B may have moved since A fired due to network latency. Lag compensation options:
- **Server-side**: Server replays the state at the time of A's shot and checks if B was hit.
- **Client-side**: Client predicts B's position at the time of A's shot and shows it to A.
- **Hybrid**: Server is authoritative, but client shows interpolated positions.

**Q: How do we handle authority?**
- **Server-authoritative**: Server has final say on all game state. Clients send actions, server validates and broadcasts results.
- **Client-predicted**: Client executes actions immediately. Server validates later and corrects if needed.
- **Hybrid**: Server-authoritative for critical state (resources, colony ownership, economy). Client-predicted for non-critical state (character movement, camera position).

**Q: How do we handle conflicts?**
When two players claim the same resource:
- **First-come, first-served**: The first action to reach the server wins.
- **Queue-based**: Conflicts are queued and resolved in order.
- **Negotiation**: Players must negotiate (e.g., trading, combat) to determine ownership.
- **Preemptive claiming**: First player to arrive at a resource "locks" it for a period.

**Q: What's the server tick rate?**
- 10 Hz: 100ms between ticks. Acceptable for slow-paced simulation. Lag is noticeable.
- 20 Hz: 50ms between ticks. Comfortable for most simulation. Moderate bandwidth.
- 30 Hz: 33ms between ticks. Smooth but higher bandwidth.
- 60 Hz: 16.7ms between ticks. Required for fast-paced interaction. High bandwidth.

**Q: How do we handle bandwidth?**
Bandwidth requirements depend on scope:
- Character position: ~20 bytes/sync (x, y, z, velocity) × 10 Hz = 200 B/s
- Ship position + orientation: ~40 bytes/sync × 10 Hz = 400 B/s
- Colony state (resources, population, buildings): ~1 KB/update × 1 Hz = 1 KB/s
- Full planet state: ~100 KB–10 MB (depending on detail) × 1 Hz = 100 KB–10 MB/s

### 3.3 Proposed Solutions

#### Solution A: Server-Authoritative

The server manages all game state. Clients are "thin" — they send actions and receive results.

```typescript
// Server-side authoritative state
interface ServerState {
  planets: Map<PlanetID, PlanetState>;
  colonies: Map<ColonyID, ColonyState>;
  characters: Map<CharacterID, CharacterState>;
  vehicles: Map<VehicleID, VehicleState>;
  resources: Map<ResourceID, ResourceState>;

  // Process client actions
  processAction(action: PlayerAction): ActionResult {
    const result = this.validateAndApply(action);
    this.broadcast(result);
    return result;
  }

  // Broadcast to affected clients
  broadcast(result: ActionResult): void {
    const affectedClients = this.findClients(result.scope);
    for (const client of affectedClients) {
      client.send(result);
    }
  }
}

// Client sends actions only
interface PlayerAction {
  type: 'move' | 'build' | 'trade' | 'attack' | 'interact';
  target: EntityID;
  parameters: Record<string, unknown>;
  timestamp: number;  // For lag compensation
}
```

**Network cost analysis:**
- **Upstream (client → server)**: ~100–500 B/s per player (actions + position updates)
- **Downstream (server → client)**: ~1–10 KB/s per player (state changes + world events)
- **Total per player**: ~1.1–10.5 KB/s
- **For 10 players on one planet**: ~11–105 KB/s total
- **For 100 players on one planet**: ~110 KB–1 MB/s total

**Costs:**
- ✅ **Consistent state**: No desync possible (server is the source of truth)
- ✅ **Cheating prevention**: Client can't modify game state directly
- ✅ **Simple conflict resolution**: Server decides
- ❌ **Latency-sensitive**: Every action requires round-trip to server (100ms+ lag is noticeable)
- ❌ **Server load**: Server processes every action for every player
- ❌ **Bandwidth**: Downstream state updates require consistent bandwidth
- ❌ **Single point of failure**: Server outage = game offline

#### Solution B: Client-Predicted

Clients execute actions immediately and predict their results. The server validates later and corrects if needed.

```typescript
// Client-side prediction
class ClientState {
  localState: GameState;
  serverState: GameState;  // Last known server state
  pendingActions: Action[];  // Actions waiting for server confirmation

  executeAction(action: Action): void {
    this.localState.apply(action);  // Predict immediately
    this.pendingActions.push(action);
    this.sendToServer(action);
  }

  onServerUpdate(state: GameState): void {
    this.serverState = state;
    // Reconcile: apply any actions the server didn't confirm
    for (const action of this.pendingActions) {
      if (!state.confirmedActions.has(action.id)) {
        this.localState.revert(action);
      }
    }
    this.pendingActions = [];
  }
}
```

**Network cost analysis:**
- **Upstream**: ~100–500 B/s (actions)
- **Downstream**: ~100–500 B/s (state snapshots, less frequent)
- **Correction packets**: ~500 B–5 KB (when reconciliation is needed)
- **Total per player**: ~0.3–1.5 KB/s (but bursty due to corrections)

**Costs:**
- ✅ **Responsive**: Player sees results immediately (no round-trip wait)
- ✅ **Lower bandwidth**: Fewer state updates (snapshots vs. continuous)
- ❌ **Desync risk**: Client prediction can be wrong → visible correction
- ❌ **Complex**: Reconciliation logic is tricky to get right
- ❌ **Cheating risk**: Client has more autonomy (mitigated by periodic server validation)
- ❌ **Visual stutter**: When client corrects, visible "jump" can occur

#### Solution C: Hybrid (Recommended)

Server-authoritative for critical state, client-predicted for non-critical state.

```typescript
interface AuthorityMatrix {
  // Server-authoritative (critical state)
  serverAuthoritative: EntityType[] = [
    'colony',      // Colony ownership and governance
    'resource',    // Resource extraction and ownership
    'trade',       // Economic transactions
    'military',    // Combat and damage
    'building',    // Building construction and modification
  ];

  // Client-predicted (non-critical state)
  clientPredicted: EntityType[] = [
    'character',   // Character movement and animation
    'vehicle',     // Vehicle navigation
    'camera',      // Camera position and rotation
    'ui',          // UI state
    'particle',    // Visual effects
  ];
}

// Server tick rate per authority zone
interface TickRateMatrix {
  'military': 60;       // Fast response for combat
  'building': 20;       // Moderate for construction
  'colony': 2;          // Slow for governance decisions
  'resource': 5;        // Moderate for resource management
  'character': 60;      // Fast for movement (client-predicted, server-interpolated)
}
```

**Network cost analysis:**
- **Critical state (server-auth)**: ~500 B–2 KB/s per player (conservative updates)
- **Non-critical state (client-predicted)**: ~200–500 B/s per player (interpolated positions)
- **Total per player**: ~0.7–2.5 KB/s
- **For 10 players on one planet**: ~7–25 KB/s total
- **For 100 players on one planet**: ~70–250 KB/s total

**Costs:**
- ✅ **Best of both worlds**: Responsive for movement, consistent for state
- ✅ **Scalable**: Non-critical state doesn't burden the server
- ✅ **Resilient**: Server can recover critical state even if clients desync
- ❌ **Complex**: Must clearly define what's authoritative vs. predictive
- ❌ **Two systems to maintain**: Server auth and client prediction
- ❌ **Edge cases**: What if a client-predicted action has server-auth consequences? (e.g., character walks into a resource node)

### 3.4 Recommendation

**Adopt Solution C (Hybrid) with the following configuration:**

1. **Server tick rate**: 20 Hz for simulation, 60 Hz for combat/movement interpolation
2. **State partitioning**:
   - Server-authoritative: colonies, resources, buildings, trade, military
   - Client-predicted: character movement, vehicle navigation, camera
3. **Bandwidth budget**: ~2 KB/s per player, ~20 KB/s per planet (with 10 players)
4. **Lag compensation**: Server-side replay for military interactions
5. **Conflict resolution**: First-come, first-served for resources, negotiation for military
6. **Connection management**: Server handles player join/leave, instance allocation

**Open Questions:**
- TODO: Benchmark server load at 100 concurrent players per planet
- TODO: Design the protocol for cross-planet communication (trades, messages, diplomacy)
- TODO: Define the authority transition rules (e.g., what happens when a player leaves a planet)
- TODO: Design the server infrastructure (dedicated servers vs. relay vs. P2P)
- TODO: Determine the maximum concurrent player count (global, per-planet, per-solar-system)
- TODO: Design the anti-cheat measures for server-authoritative state

---

## 4. The "No Loading Screen" Implementation

### 4.1 The Problem

The design calls for "no loading screens" between scale transitions. But transitioning from galaxy view to room interior requires loading data at multiple levels:

```
Galaxy → Solar System:
  ├─ Load solar system data (star positions, planet orbits)
  └─ Optionally load planet data for the target planet

Solar System → Planet:
  ├─ Load planet data (terrain, atmosphere, resources)
  ├─ Load colony data (buildings, characters, economy)
  └─ Optionally load city data for the target city

Planet → City:
  ├─ Load city data (street grid, buildings, NPCs)
  ├─ Load building data (exterior, interior templates)
  └─ Optionally load interior data for the target building

City → Building → Room:
  ├─ Load building data (floor plan, rooms)
  ├─ Load room data (furniture, objects, decorations)
  └─ Load specific room state (item positions, character locations)
```

If each level requires even 10 MB of data, the total is potentially 40 MB+ that must be loaded before the player can see the next scale. At typical SSD speeds (500 MB/s), this is 80ms — which is below the threshold for a "loading screen." But at HDD speeds (100 MB/s), it's 400ms — which is noticeable.

### 4.2 Critical Questions

**Q: Can we preload data in the background while the player is still at the current scale?**
Yes, if we predict the player's next destination. The question is: how accurate is our prediction? If we preloaded data for the wrong planet, we've wasted time and memory.

**Q: Can we stream data continuously during the transition?**
If the transition animation (camera zoom) takes 2–5 seconds, we can load data during that time. The question is: is the transition fast enough to hide the load, and can we stream enough data in that time?

**Q: What data is "hot" (immediately needed) vs. "cold" (needed later)?**
Hot data (immediately visible):
- Target scale's primary entities (planets in solar system view, buildings in city view)
- Camera path animation data
- Immediate interaction data (the player's target building)

Cold data (visible later):
- Background entities (distant planets, buildings not currently visible)
- Secondary interaction data (buildings the player hasn't zoomed into yet)
- Full detail data (room furniture until the player enters)

**Q: How do we handle failed data loading?**
If planet data fails to load, options:
- **Retry**: Retry with exponential backoff. If it fails again, show an error.
- **Fallback**: Generate the planet procedurally from its seed. The data might be slightly different from a "perfect" load, but the game continues.
- **Error**: Show an error and let the player retry.
- **Partial load**: Show what loaded, defer the rest.

**Q: What's the actual streaming speed of our data pipeline?**
TODO: Benchmark the data pipeline (compression, decompression, parsing, validation).

### 4.3 Proposed Solutions

#### Solution A: Progressive Loading (Preload Ahead)

Preload the next scale's data while the player is at the current scale. The transition is seamless because data is already loaded.

```typescript
interface ProgressiveLoader {
  // Predict what the player will want next
  predictDestination(player: Player): Prediction {
    // Use behavior models:
    // - Player looking at a planet → likely to zoom in
    // - Player clicking a city → likely to transition to city view
    // - Player idle for 30s → likely leaving the current scale
    return {
      targetScale: 'planet',
      targetPlanet: detectedPlanet,
      confidence: 0.85,
      estimatedArrivalMs: 3000,
    };
  }

  // Start preloading when confidence is high enough
  preload(prediction: Prediction): void {
    if (prediction.confidence < 0.7) return;  // Don't waste resources
    if (preloadCache.has(prediction.target)) return;  // Already loaded

    this.loadData(prediction.target).then(data => {
      preloadCache.set(prediction.target, data);
      stats.preloadHits++;
    });
  }

  // Transition: data is already cached, just switch visibility
  transition(target: ScaleTarget): void {
    const data = preloadCache.get(target);
    if (!data) {
      // Fallback: load on-the-fly (Solution B)
      this.loadAndTransition(target);
      return;
    }
    // Instant transition: data is already in memory
    renderSystem.switchTo(target, data);
    preloadCache.evictLeastLikely();  // Free memory
  }
}
```

**Loading time analysis:**
- **Preload hit (data already loaded)**: 0ms transition time (instant)
- **Preload miss (data not loaded)**: Same as Solution B (stream during transition)
- **Preload cost**: Background loading uses idle CPU/GPU time. ~5–20 MB/s background bandwidth is typical.
  - 20 MB at 20 MB/s = 1 second of background loading time
  - If player takes > 1 second before transitioning, data is likely loaded

**Costs:**
- ✅ **Seamless transitions**: No visible loading when preload hit
- ✅ **Good UX**: Player rarely waits
- ❌ **Memory usage**: Must keep predicted data in memory (20–100 MB per scale level)
- ❌ **Prediction errors**: Preloading wrong data wastes time and memory
- ❌ **Complex**: Requires prediction logic and cache management
- ❌ **Bandwidth**: Requires consistent background bandwidth

#### Solution B: Streaming During Transition

Start loading data during the camera zoom transition. The transition completes when data is loaded.

```typescript
interface StreamingLoader {
  // Start loading as soon as transition begins
  async startTransition(target: ScaleTarget): Promise<void> {
    const transition = renderSystem.startZoom(target);

    // Load data in parallel with transition animation
    const dataPromise = this.loadData(target);

    // Wait for data, but don't block the transition animation
    await dataPromise;

    // Once data is loaded, switch to the target scale
    renderSystem.completeTransition(target, dataPromise.value);
  }

  // Load data in chunks to allow animation to continue
  async loadData(target: ScaleTarget): Promise<ScaleData> {
    const chunks = this.getChunks(target);
    const loadedChunks: Map<string, ChunkData> = new Map();

    for (const chunk of chunks) {
      loadedChunks.set(chunk.id, await this.loadChunk(chunk));

      // Yield to animation loop every chunk
      await this.yieldToAnimation();
    }

    return new ScaleData(loadedChunks);
  }
}
```

**Loading time analysis:**
- **Transition animation duration**: 2–5 seconds (design parameter)
- **Data size per scale level**: 10–50 MB (TODO: profile actual data sizes)
- **Streaming rate**: Need to load data within 2–5 seconds
  - 50 MB in 2 seconds = 25 MB/s (achievable on most systems)
  - 50 MB in 5 seconds = 10 MB/s (very achievable)
- **Hot data first**: Load immediately visible data first, background data later

**Costs:**
- ✅ **Simple**: No prediction required. Start loading when player initiates transition.
- ✅ **Memory efficient**: Only load what's needed, when it's needed.
- ✅ **Adaptable**: Loading time depends on player's transition speed.
- ❌ **Transition delay**: If data isn't loaded before the zoom ends, there's a visible pause.
- ❌ **Animation disruption**: Loading during animation may cause frame drops.
- ❌ **User impatience**: If the transition starts but data isn't ready, user may think the game is stuck.

#### Solution C: Procedural Fallback

If data can't be loaded in time, generate it procedurally from the seed. This avoids blocking the player.

```typescript
interface FallbackLoader {
  async loadData(target: ScaleTarget, timeoutMs: number): Promise<ScaleData> {
    try {
      // Try loading from data source (local cache, cloud, disk)
      return await withTimeout(this.loadDataFromSource(target), timeoutMs);
    } catch {
      // Fallback: generate procedurally from seed
      return this.generateProcedurally(target);
    }
  }

  generateProcedurally(target: ScaleTarget): ScaleData {
    const seed = target.seed;  // Every planet/builder/room has a deterministic seed
    return proceduralGenerator.generate(target, seed);
  }

  // Background: try to load real data after procedural generation
  async warmStart(target: ScaleTarget): Promise<void> {
    const realData = await this.loadDataFromSource(target);
    if (realData) {
      renderSystem.replaceProceduralWithReal(target, realData);
    }
  }
}
```

**Loading time analysis:**
- **Procedural generation**: 10–100 ms (generates immediately, then streams detail)
- **Real data load (background)**: 1–10 seconds (happens after player is already playing)
- **Total perceived delay**: 10–100 ms (procedural) + invisible background load

**Costs:**
- ✅ **No visible loading**: Procedural generation is instant
- ✅ **Always playable**: Player can interact immediately
- ❌ **Procedural quality**: Procedural data may not match the "intended" state
- ❌ **Consistency**: If real data later replaces procedural data, things might change
- ❌ **Determinism**: Procedural generation must be deterministic (seeded RNG)
- ❌ **Data divergence**: If the game updates and procedural generation changes, old saves may look different

### 4.4 Recommendation

**Adopt a three-layer approach combining all three solutions:**

1. **Primary: Progressive Loading (Solution A)**
   - Preload the next scale's data when the player's action strongly suggests it
   - Use a cache with LRU eviction to manage memory

2. **Secondary: Streaming During Transition (Solution B)**
   - If preload missed, start streaming during the transition animation
   - Load hot data first, cold data in the background

3. **Fallback: Procedural Generation (Solution C)**
   - If data can't be loaded in time (network failure, corruption), generate procedurally
   - Warm-start the real data in the background after the player is settled

**Memory budget:**
- Per scale level: 50–200 MB (TODO: profile actual needs)
- Max concurrent scales: 2 (current + next)
- Total: 100–400 MB for streaming pipeline

**Open Questions:**
- TODO: Determine actual data sizes per scale level (planet, city, building, room)
- TODO: Profile the data pipeline (compression, decompression, parsing)
- TODO: Design the preload prediction algorithm (what signals indicate the player's next move?)
- TODO: Determine the maximum memory budget for the streaming pipeline
- TODO: Design the procedural generation system (deterministic, seeded, scalable)
- TODO: Define the data format for each scale level (what needs to be loaded?)
- TODO: Design error handling (data corruption, network failure, incomplete loads)

---

## 5. UI at Multiple Scales

### 5.1 The Problem

The UI must adapt to seven scale levels, each requiring different information density, input methods, and visual design:

| Scale | Information Density | Primary Input | UI Elements | Example UI |
|---|---|---|---|---|
| Galaxy | Minimal | Mouse (click, scroll, pan) | Star labels, solar system markers | Click star → zoom in |
| Solar System | Low | Mouse (click, scroll, pan) | Planet names, orbit lines, colony markers | Click planet → zoom in |
| Planet Approach | Low-Medium | Mouse + keyboard | Continent labels, colony locations, weather overlay | Click colony → zoom to city |
| Planet Surface | Medium | Mouse + keyboard | Colony borders, resource markers, traffic flow | Click building → zoom to interior |
| City | High | Mouse + keyboard + hotkeys | Building info panels, economy charts, traffic indicators | Click object → zoom to room |
| Interior | High | Mouse + keyboard | Object info, interaction prompts | Click object → interact |
| Room | Maximum | Mouse + keyboard + context | Item descriptions, action buttons, character inventory | Click item → pick up/use |

A label that's readable at city scale (1 cm on screen) would be pixel-sized at planet scale. Conversely, planet-scale labels would be enormous and obstructive at room scale.

### 5.2 Critical Questions

**Q: Can we use the same UI framework at all scales?**
Yes, but the UI must be scale-aware. The same UI engine (e.g., HTML/CSS, Dear ImGui, or a custom 2D canvas system) renders different layouts at different scales.

**Q: How do we handle UI scaling?**
- **Relative sizing**: UI elements scale relative to the viewport, not the world.
- **Visibility threshold**: UI elements hide/show based on scale (distance from camera).
- **Info distance**: Labels only render when the camera is within a certain distance.

**Q: How do we handle UI input?**
- **Galaxy**: Mouse scroll to zoom, mouse drag to pan, click to select/zoom
- **Solar system**: Same, plus right-click for options
- **Planet**: Keyboard + mouse, WASD for movement, click to interact
- **City**: Mouse + keyboard + hotkeys (Q/E/R/T for abilities/actions)
- **Interior**: Mouse (click, hover) + keyboard (interact with focused object)
- **Room**: Mouse (click objects) + keyboard (hotkeys for inventory)

**Q: Can we show the same UI elements at all scales?**
No. A building info panel at planet scale would be unreadable. A planet label at room scale would fill the screen. UI elements must be context-aware:
- Galaxy: Show only star names, solar system markers, warp points
- City: Show building names, resource indicators, economic data
- Room: Show item names, interaction prompts, inventory

**Q: How does the HUD work at different zoom levels?**
- **Minimap**: Always present, but content changes (galaxy map → city map → room map)
- **Context bar**: Always present, but content changes (what actions are available)
- **Info panel**: Always present, but content changes (what entity is selected)
- **Notification area**: Always present, but frequency changes (galaxy: rarely, city: often)

### 5.3 Proposed Solutions

#### Solution A: Scale-Adaptive UI (Single System, Adaptive Layout)

One UI system that adapts its layout and visibility based on the current scale.

```typescript
interface UIAdapter {
  currentScale: ScaleLevel;
  selectedEntity: Entity | null;

  // Called every frame to update UI
  update(dt: number): void {
    this.updateVisibility();
    this.updateLayout();
    this.updateContent();
  }

  // Hide/show elements based on scale
  updateVisibility(): void {
    const visibleElements = new Map<string, boolean>();

    for (const element of this.elements) {
      if (element.minScale && element.minScale > this.currentScale) {
        visibleElements.set(element.id, false);
      } else if (element.maxScale && element.maxScale < this.currentScale) {
        visibleElements.set(element.id, false);
      } else {
        visibleElements.set(element.id, true);
      }
    }

    for (const [id, visible] of visibleElements) {
      this.getElement(id).visible = visible;
    }
  }

  // Resize elements based on scale
  updateLayout(): void {
    // At galaxy scale: compact, minimal UI
    // At room scale: detailed, spacious UI
    const scale = this.getScaleFactor(this.currentScale);
    this.setFontSize(baseFontSize * scale);
    this.setPanelSize(basePanelSize * scale);
    this.setMargin(baseMargin * scale);
  }

  // Update content based on context
  updateContent(): void {
    if (this.selectedEntity) {
      this.updateInfoPanel(this.selectedEntity, this.currentScale);
    }
  }
}

interface UIElement {
  id: string;
  minScale?: ScaleLevel;
  maxScale?: ScaleLevel;
  // ... other properties
}
```

**Complexity analysis:**
- **Implementation**: One UI system, ~500–2000 lines of adapter logic
- **Maintenance**: One codebase to update, one set of tests
- **Flexibility**: Can add new scales by adding scale ranges to elements
- **Risk**: The adapter logic can become complex (7 scale levels × N elements = many combinations)

**Costs:**
- ✅ **Simple architecture**: One UI system, no duplication
- ✅ **Consistent**: Same visual language across all scales
- ✅ **Efficient**: No overhead from multiple UI systems
- ❌ **Adapter complexity**: Scale-dependent logic grows with the number of scales
- ❌ **Visual consistency**: Hard to maintain a cohesive look across 7 very different layouts
- ❌ **Testing**: Must test every element at every scale → 7 × N tests minimum

#### Solution B: Scale-Specific UI (Separate Systems per Scale)

Each scale has its own dedicated UI system, designed specifically for that scale.

```typescript
// Each scale has its own UI implementation
interface GalaxyUI { /* specialized for galaxy view */ }
interface SolarSystemUI { /* specialized for solar system view */ }
interface PlanetApproachUI { /* specialized for planet approach */ }
interface PlanetSurfaceUI { /* specialized for planet surface */ }
interface CityUI { /* specialized for city view */ }
interface InteriorUI { /* specialized for interior view */ }
interface RoomUI { /* specialized for room view */ }

// Unified controller that switches between UI systems
interface ScaleUIController {
  switchTo(scale: ScaleLevel): void {
    this.activeUI?.destroy();
    this.activeUI = this.createUI(scale);
    this.activeUI.init();
  }

  createUI(scale: ScaleLevel): UISystem {
    switch (scale) {
      case 'galaxy': return new GalaxyUI();
      case 'solar_system': return new SolarSystemUI();
      // ... etc
    }
  }
}
```

**Complexity analysis:**
- **Implementation**: 7 UI systems, each ~200–1000 lines of specialized code
- **Maintenance**: 7 codebases to update, 7 sets of tests
- **Flexibility**: Each UI can be optimized for its specific scale without compromise
- **Risk**: Code duplication, visual inconsistency, harder to maintain uniformity

**Costs:**
- ✅ **Optimized**: Each UI is perfectly tuned for its scale
- ✅ **Clear separation**: No scale-dependent logic in any one system
- ✅ **Visual quality**: Each UI can have its own design language appropriate for the scale
- ❌ **Duplication**: Common UI elements (minimap, notifications) are duplicated across systems
- ❌ **Inconsistency**: Risk of visual inconsistency between scales
- ❌ **Maintenance burden**: Changes to a common UI element (e.g., button style) must be replicated in all 7 systems
- ❌ **Transition complexity**: Switching between UI systems must be seamless (no flicker)

#### Solution C: Dynamic UI (Always Present, Content Changes)

UI elements are always present but their content changes based on scale.

```typescript
interface DynamicUI {
  // Always present
  minimap: MinimapPanel;
  infoPanel: InfoPanel;
  contextBar: ContextBar;
  notifications: NotificationPanel;

  // Content adapts
  onScaleChange(newScale: ScaleLevel): void {
    this.minimap.updateContent(newScale);
    this.infoPanel.updateContent(newScale);
    this.contextBar.updateContent(newScale);
    this.notifications.updateFrequency(newScale);
  }

  // Minimap shows different detail at different scales
  updateMinimapContent(scale: ScaleLevel): void {
    switch (scale) {
      case 'galaxy':
        this.minimap.showStars();
        this.minimap.showSolarSystems();
        break;
      case 'city':
        this.minimap.showStreets();
        this.minimap.showBuildings();
        this.minimap.showTraffic();
        break;
      case 'room':
        this.minimap.showRoomLayout();
        this.minimap.showObjects();
        break;
    }
  }
}
```

**Complexity analysis:**
- **Implementation**: One UI system with dynamic content management
- **Maintenance**: One codebase, but content management grows with scale count
- **Flexibility**: UI structure is stable, content adapts
- **Risk**: Content management logic can become complex

**Costs:**
- ✅ **Stable structure**: UI layout doesn't change, reducing visual jarring
- ✅ **Lower duplication**: Common elements are truly shared
- ✅ **Smooth transitions**: No scale-specific UI systems to switch between
- ❌ **Content management**: The logic for what content to show at each scale grows with the number of scales
- ❌ **Limited optimization**: Can't fully optimize the layout for each scale (structure is fixed)
- ❌ **Overcrowding risk**: If content doesn't scale down properly, too much information at low scales

### 5.4 Recommendation

**Adopt Solution A (Scale-Adaptive UI) with elements of Solution C (Dynamic Content):**

1. **One unified UI system** (Dear ImGui, custom 2D canvas, or framework-agnostic)
2. **Each UI element declares its scale range** (`minScale`, `maxScale`)
3. **Common elements** (minimap, context bar, notifications) use **dynamic content** — same panel, different content based on scale
4. **Scale-specific elements** (city economy chart, room inventory) appear/disappear based on scale range
5. **Scale-aware layout engine** that adjusts font sizes, panel sizes, and margins based on current scale

**UI element classification:**
```typescript
const uiElements = [
  // Always present (all scales)
  { id: 'minimap', minScale: 'galaxy', maxScale: 'room', type: 'dynamic' },
  { id: 'notifications', minScale: 'galaxy', maxScale: 'room', type: 'dynamic' },
  { id: 'timeDisplay', minScale: 'galaxy', maxScale: 'room', type: 'dynamic' },

  // Scale-specific
  { id: 'starLabels', minScale: 'galaxy', maxScale: 'galaxy', type: 'static' },
  { id: 'orbitLines', minScale: 'solar_system', maxScale: 'solar_system', type: 'static' },
  { id: 'colonyMarkers', minScale: 'planet_approach', maxScale: 'solar_system', type: 'static' },
  { id: 'buildingInfo', minScale: 'city', maxScale: 'interior', type: 'static' },
  { id: 'objectInteraction', minScale: 'room', maxScale: 'room', type: 'static' },
];
```

**Open Questions:**
- TODO: Choose the UI framework (Dear ImGui, custom 2D, engine-native?)
- TODO: Design the scale-adaptive layout engine (how to handle 7 different layouts)
- TODO: Define the scale ranges for every UI element
- TODO: Design the minimap content for each scale (what's shown at galaxy vs. room scale)
- TODO: Design the input handling system (mouse, keyboard, touch, gamepad?)
- TODO: Define the notification system (frequency, urgency, types)

---

## 6. AI at Multiple Scales

### 6.1 The Problem

AI must operate at different scales with different granularities:

| AI Type | Scale | Tick Rate | Decision Granularity | Example Decisions |
|---|---|---|---|---|
| Character AI | City/Interior | 10 Hz | Immediate (reaction time) | Walk, talk, eat, sleep, work |
| Ship AI | Space | 10 Hz | Tactical (seconds to minutes) | Navigate, trade, defend, attack |
| Colony AI | Planet | 0.1–1 Hz | Strategic (minutes to hours) | Resource allocation, expansion, defense |
| Empire AI | Solar System | 0.01–0.1 Hz | Grand strategy (hours to days) | Diplomacy, war, trade policy |
| Generation AI | Planet | N/A | Procedural (one-time at generation) | Terrain, weather, resources, ecology |

These AIs must interact across scales:
- A character's mood is affected by colony governance policies
- A ship's route is affected by city traffic
- A planet's weather is affected by the character's building construction
- An empire's economic policy is affected by colony resource output

### 6.2 Critical Questions

**Q: Can a character's behavior be affected by colony governance?**
Yes. If a colony has a "martial law" policy, characters may be more afraid, less likely to socialize, and more likely to obey authority. If a colony has "festival season," characters may be more social and productive.

**Q: Can a ship's behavior be affected by city traffic?**
Yes. Ships navigating through a city's airspace must avoid other ships, follow traffic lanes, and respect city flight restrictions.

**Q: Can a planet's weather affect a character's behavior?**
Yes. In a storm, characters may seek shelter, move slower, or cancel outdoor activities. In extreme heat, characters may avoid midday activities.

**Q: How do we handle AI at different tick rates?**
- **Character AI (10 Hz)**: Real-time decisions. Must respond to threats, find targets, execute animations.
- **Colony AI (0.1 Hz)**: Decisions every 10 seconds. Resource allocation, workforce assignment, construction priorities.
- **Empire AI (0.01 Hz)**: Decisions every 100 seconds. Diplomatic relations, trade agreements, war declarations.
- **Generation AI (N/A)**: One-time or infrequent (seasonal) procedural generation.

**Q: Can AI make decisions at all scales?**
Yes, but at different granularity. A character decides "go to the kitchen" (tactical). The colony AI decides "build a new kitchen in sector 7" (strategic). The empire AI decides "colonize planet X with 1000 settlers" (grand strategy).

### 6.3 Proposed Solutions

#### Solution A: Unified AI Framework

One AI framework (behavior trees, GOAP, or utility AI) works at all scales. The same framework, different parameters.

```typescript
interface UnifiedAI {
  // All AI entities use the same framework
  tick(dt: number): void {

  }

  // Behavior tree is the same at all scales
  // Only the leaf nodes differ
  abstract class BehaviorNode {
    abstract tick(entity: AIEntity, dt: number): Status;
  }

  class ConditionNode extends BehaviorNode {
    constructor(
      private condition: (entity: AIEntity) => boolean,
      private threshold?: number,
    ) {
      super();
    }

    tick(entity: AIEntity): Status {
      const value = this.condition(entity);
      return value ? Status.SUCCESS : Status.FAILURE;
    }
  }

  class ActionNode extends BehaviorNode {
    constructor(private action: (entity: AIEntity) => void) {
      super();
    }

    tick(entity: AIEntity): Status {
      this.action(entity);
      return Status.SUCCESS;
    }
  }
}

// Character behavior tree (leaf: move to location, talk, eat)
const characterTree = new Sequence([
  new ConditionNode(e => e.isHungry, 0.8),
  new ActionNode(e => e.findFood()),
  new ActionNode(e => e.eat()),
]);

// Colony behavior tree (leaf: allocate workers, build structure, trade)
const colonyTree = new Sequence([
  new ConditionNode(c => c.workerAllocations.some(a => a.underutilized)),
  new ActionNode(c => c.reallocateWorkers()),
  new ActionNode(c => c.updateConstructionQueue()),
]);
```

**Costs:**
- ✅ **Consistent**: Same AI logic at all scales
- ✅ **Shared code**: One framework to maintain
- ✅ **Cross-scale interaction**: Easy to connect character AI to colony AI (same framework)
- ❌ **Scale mismatch**: Character behavior tree is fundamentally different from colony behavior tree
- ❌ **Performance**: Running a full behavior tree at 10 Hz for 10,000 characters = 100,000 tree evaluations/second
- ❌ **Complexity**: The behavior tree must handle vastly different scenarios

**Estimated AI cost per frame (60 Hz):**
- 10,000 characters × behavior tree evaluation ≈ 50–200ms
- 100 colonies × behavior tree evaluation ≈ 5–20ms
- 10 empires × behavior tree evaluation ≈ 0.5–2ms
- **Total: ~55–222ms per frame at 60 Hz** — potentially problematic for character AI

#### Solution B: Scale-Specific AI

Different AI systems for different scales. Each scale has its own AI engine.

```typescript
interface ScaleAISystem {
  characterAI: CharacterAI;   // City/Interior scale
  shipAI: ShipAI;             // Space scale
  colonyAI: ColonyAI;         // Planet scale
  empireAI: EmpireAI;         // Solar System scale
  generationAI: GenerationAI; // Planet generation (procedural)
}

class CharacterAI {
  // Uses a simpler, faster AI
  tick(dt: number): void {
    for (const character of this.characters) {
      this.updateNeeds(character);    // Hunger, thirst, social, sleep
      this.updateBehavior(character); // Walk, talk, eat, work
      this.executeBehavior(character); // Actually move/animate
    }
  }
}

class ColonyAI {
  // Uses a slower, more strategic AI
  tick(dt: number): void {
    for (const colony of this.colonies) {
      this.updateResourceBalance(colony);
      this.updateConstructionPriority(colony);
      this.updateWorkforceAssignment(colony);
    }
  }
}
```

**Costs:**
- ✅ **Optimized**: Each AI system is optimized for its specific scale
- ✅ **Different tick rates**: Character AI at 10 Hz, colony AI at 0.1 Hz (no wasted computation)
- ✅ **Clear separation**: Easy to understand and debug each system
- ❌ **Cross-scale communication**: Harder to connect different AI systems
- ❌ **Duplication**: Common AI patterns (pathfinding, need evaluation) are duplicated
- ❌ **Consistency**: Hard to ensure consistent AI behavior across scales

**Estimated AI cost per frame:**
- Character AI (10 Hz effective, but batched): 5–10ms per frame at 60 Hz
- Colony AI (0.1 Hz effective, batched): <1ms per frame at 60 Hz
- Empire AI (0.01 Hz effective, batched): <0.5ms per frame at 60 Hz
- **Total: ~6–11.5ms per frame at 60 Hz** — much more efficient than Solution A

#### Solution C: Hierarchical AI (Recommended)

High-level AI makes strategic decisions. Low-level AI makes tactical decisions. Each level has its own tick rate.

```typescript
interface HierarchicalAI {
  // High-level AI (slow, strategic)
  strategicAI: StrategicAI;  // Empire, colony level

  // Mid-level AI (medium, operational)
  operationalAI: OperationalAI;  // City, ship level

  // Low-level AI (fast, tactical)
  tacticalAI: TacticalAI;  // Character, vehicle level

  tick(dt: number): void {
    // High-level AI runs less frequently
    if (this.shouldRun(this.strategicAI, dt)) {
      this.strategicAI.tick(dt);
    }

    // Mid-level AI runs at medium frequency
    if (this.shouldRun(this.operationalAI, dt)) {
      this.operationalAI.tick(dt);
    }

    // Low-level AI runs at full frequency
    this.tacticalAI.tick(dt);
  }
}

// Example: Colony governance affects character mood
class StrategicAI {
  tick(dt: number): void {
    for (const colony of this.colonies) {
      // Update colony policies
      this.updateGovernance(colony);

      // Notify characters of policy changes
      for (const character of colony.characters) {
        character.applyGovernanceEffect(colony.governance);
      }
    }
  }
}

class TacticalAI {
  tick(dt: number): void {
    for (const character of this.characters) {
      // Character needs are affected by governance
      const mood = character.getMood();
      const policyEffects = character.governanceEffects;

      // Decide behavior based on mood and policy effects
      this.decideBehavior(character, mood, policyEffects);
      this.executeBehavior(character);
    }
  }
}
```

**Costs:**
- ✅ **Efficient**: Each level runs at the appropriate tick rate
- ✅ **Clear responsibility**: Strategic = what to do, tactical = how to do it
- ✅ **Cross-scale interaction**: High-level AI communicates down to low-level AI
- ❌ **Complexity**: Must design the interface between AI levels
- ❌ **Latency**: Strategic decisions take longer to propagate to tactical decisions
- ❌ **Coordination**: Tactical AI may not have enough information to act on strategic decisions

**Estimated AI cost per frame (60 Hz):**
- Strategic AI (colony, empire, 0.1–0.01 Hz): <1ms per frame
- Operational AI (city, ship, 1 Hz): 5–10ms per frame
- Tactical AI (character, vehicle, 10 Hz): 20–50ms per frame
- **Total: ~25–61ms per frame at 60 Hz** — acceptable with careful optimization

### 6.4 Recommendation

**Adopt Solution C (Hierarchical AI) with the following architecture:**

1. **Three AI levels:**
   - Strategic (0.01–0.1 Hz): Empire governance, diplomacy, colony expansion
   - Operational (0.1–1 Hz): City planning, ship routing, resource allocation
   - Tactical (1–10 Hz): Character behavior, vehicle movement, object interaction

2. **Communication channels:**
   - Strategic → Operational: Policies, priorities, constraints
   - Operational → Tactical: Task assignments, behavioral modifiers
   - Tactical → Operational: Status reports, requests, feedback
   - Operational → Strategic: Resource reports, threat assessments

3. **Tick rate management:**
   - High-level AI runs less frequently (batched updates)
   - Low-level AI runs at full frequency (real-time response)
   - Interpolation between AI ticks for smooth behavior

4. **AI framework per level:**
   - Strategic: Utility AI / GOAP (high-level decision making)
   - Operational: Behavior trees with utility scores (mid-level planning)
   - Tactical: Finite state machines / behavior trees (fast response)

**Open Questions:**
- TODO: Benchmark AI cost at 10,000+ characters with full behavioral AI
- TODO: Design the strategic AI decision-making framework (what policies exist?)
- TODO: Design the operational AI task assignment system (how does a colony assign workers?)
- TODO: Design the tactical AI behavior tree templates (what can characters do?)
- TODO: Define the cross-scale communication protocol (how does AI level X talk to AI level Y?)
- TODO: Design the AI debugging tools (visualize behavior trees, AI decision logs)

---

## 7. The "No Manual" UX Problem

### 7.1 The Problem

With seven scale levels, each with its own UI, controls, mechanics, and information density, teaching a new player is extremely challenging. If the game has no manual/tutorial (as per the No Man's Sky design principle), players must discover everything through exploration and experimentation.

The problem is compounded by:
- **Information overload**: At each scale, there's new information the player must learn
- **Control mapping**: Controls at galaxy scale are different from controls at room scale
- **Conceptual leaps**: The player must understand that a "colony" at planet scale is the same entity as a "city" at city scale
- **Cognitive load**: Remembering controls, mechanics, and information across scales

### 7.2 Critical Questions

**Q: Can we use in-game tooltips?**
Yes, but tooltips count as "learning aids." The question is: how intrusive should they be? A tooltip that appears every time the player hovers over something is not "no manual" — it's a manual that follows the cursor.

**Q: Can we use context-sensitive hints?**
Yes. When a player is stuck (idle for 30+ seconds, repeatedly clicking the wrong thing), show a hint. This is less intrusive than constant tooltips but still provides guidance.

**Q: Can we use a tutorial mode?**
Yes, but a traditional tutorial breaks the "no manual" feel. A gentle tutorial (optional, skippable, non-intrusive) is better than a forced tutorial.

**Q: How do we handle first-time players?**
New players need guidance but not hand-holding. The key is:
- **Progressive disclosure**: Introduce mechanics gradually as the player encounters them
- **Hint-on-demand**: Show hints when the player asks (e.g., press "?" to see available actions)
- **Contextual cues**: Visual design that suggests interaction (clickable things look clickable)

### 7.3 Proposed Solutions

#### Solution A: Contextual Tooltips

Show tooltips only when the player encounters something new.

```typescript
interface ContextualTooltip {
  // Track what the player has seen
  private discovered: Set<string>;

  // Show tooltip the first time the player encounters something
  showTooltip(entity: Entity): void {
    const key = entity.getId();
    if (this.discovered.has(key)) return;  // Already shown

    this.show(key, entity.getTooltip());
    this.discovered.add(key);
  }

  // Hide tooltip after 5 seconds (or on interaction)
  hideTooltip(): void {
    this.currentTooltip?.dismiss();
    this.currentTooltip = null;
  }

  // Reset for tutorial mode (show tooltips again)
  reset(): void {
    this.discovered.clear();
  }
}
```

**UX Strategy:**
- First encounter → tooltip appears (once per entity type)
- Subsequent encounters → no tooltip
- Interaction dismisses tooltip
- Tooltip disappears after 5 seconds automatically

**Costs:**
- ✅ **Minimal intrusion**: Tooltips only appear on first encounter
- ✅ **Self-paced**: Player controls when to dismiss
- ❌ **Memory**: Must track what's been shown (per player)
- ❌ **Discovery**: Player may miss tooltips (they appear briefly)
- ❌ **Complexity**: Determining what counts as "new" requires tracking per-entity-type
- ❌ **Replayability**: New players on a new save see all tooltips again

#### Solution B: Progressive Discovery

Unlock features gradually. The player can't build ships until they've discovered the shipyard.

```typescript
interface ProgressiveDiscovery {
  // What the player has unlocked
  private unlocked: Set<string>;

  // What features are available at each scale
  private scaleRequirements: Map<ScaleLevel, FeatureRequirement[]>;

  unlock(achievement: Achievement): void {
    this.unlocked.add(achievement.feature);
    this.showNotification(achievement.unlockMessage);
  }

  canAccess(feature: string): boolean {
    return this.unlocked.has(feature);
  }

  getAvailableFeatures(scale: ScaleLevel): string[] {
    const requirements = this.scaleRequirements.get(scale);
    if (!requirements) return [];

    return requirements
      .filter(req => this.meetsRequirement(req))
      .map(req => req.feature);
  }

  private meetsRequirement(req: FeatureRequirement): boolean {
    switch (req.type) {
      case 'scale_reached': return this.currentScale >= req.minScale;
      case 'entity_discovered': return this.discovered.has(req.entityType);
      case 'action_performed': return this.actionsPerformed >= req.count;
      case 'research_completed': return this.research.has(req.researchId);
    }
  }
}
```

**Progression example:**
1. **Start**: Player can only zoom and click. Learn to navigate.
2. **First planet**: Player zooms into a planet. Learn planet view.
3. **First colony**: Player discovers a colony. Learn colony management.
4. **First building**: Player zooms into a building. Learn interior view.
5. **First object**: Player interacts with an object. Learn interaction.
6. **Shipyard discovered**: Player can build ships. Learn space travel.
7. **Trade discovered**: Player can trade between colonies. Learn economy.

**Costs:**
- ✅ **Natural learning curve**: Player learns at their own pace
- ✅ **No overwhelm**: Player is never shown more than they're ready for
- ❌ **Frustration**: Player may wonder "why can't I do X?" without explanation
- ❌ **Artificial restriction**: Unlocking features can feel artificial
- ❌ **Design complexity**: Must define the correct unlock order and conditions
- ❌ **Replayability**: New players see the same unlocks in the same order

#### Solution C: Hint System

Show hints when the player is idle or stuck. Hints are non-intrusive.

```typescript
interface HintSystem {
  private lastInteraction: number;
  private consecutiveHints: number;
  private hintPool: Map<string, Hint>;

  tick(dt: number): void {
    // Check if player is idle
    const idleTime = Date.now() - this.lastInteraction;

    if (idleTime > 30000) {  // 30 seconds idle
      this.showHint(this.getNextHint());
      this.consecutiveHints++;
      this.lastInteraction = Date.now();

      // After 3 hints, show more urgent help
      if (this.consecutiveHints >= 3) {
        this.showHelpPanel();
      }
    }
  }

  showHint(hint: Hint): void {
    // Show a subtle, non-blocking hint
    this.hintPanel.show(hint.message, {
      autoDismiss: 8000,  // 8 seconds
      dismissOnAction: true,
      position: 'bottom-center',
      type: hint.type,  // 'tip', 'warning', 'information'
    });
  }

  getNextHint(): Hint {
    // Prioritize hints based on context
    const contextHints = this.getContextHints();
    const generalHints = this.getGeneralHints();

    return this.prioritySort(contextHints.concat(generalHints));
  }
}
```

**Hint types:**
- **Tip**: "Click on the colony name to zoom in." (educational)
- **Warning**: "Your colony is running low on food." (actionable)
- **Information**: "The planet's gravity is 0.62 m/s²." (lore/info)
- **Action required**: "A storm is approaching. Seek shelter." (urgent)

**Costs:**
- ✅ **Non-intrusive**: Hints only appear when needed
- ✅ **Contextual**: Hints are relevant to the player's current situation
- ❌ **Timing**: 30-second idle threshold is arbitrary; some players pause to think
- ❌ **Repetition**: Same hints may appear if the player is genuinely stuck
- ❌ **Design complexity**: Must define the right hints for every situation
- ❌ **Player frustration**: Hints can feel patronizing if overused

### 7.4 Recommendation

**Adopt a hybrid approach combining all three solutions, with Solution B (Progressive Discovery) as the primary framework:**

1. **Progressive Discovery (primary)**:
   - Unlock mechanics gradually as the player encounters them
   - Use scale progression as the primary unlock driver (can't use city mechanics at planet scale)
   - Use entity discovery as secondary unlock driver (can't use ship mechanics until seeing a ship)

2. **Contextual Tooltips (secondary)**:
   - Show one-time tooltips on first encounter with any new entity type
   - Tooltips are dismissible and auto-dismiss after 5 seconds
   - Reset for new saves

3. **Hint System (tertiary)**:
   - Show hints after 30 seconds of inactivity
   - Context-aware hints (based on what the player has access to)
   - Escalation: tip → warning → help panel (after 3 consecutive hints)
   - Player can dismiss hints and won't see the same hint for a while

4. **Optional gentle onboarding**:
   - A "guided tour" mode for first-time players (optional, skippable)
   - Shows the basic controls: zoom, pan, click, interact
   - Teaches the first scale transition (galaxy → solar system → planet)
   - Doesn't teach specific mechanics (those are discovered via progressive discovery)

**UX Design Principles:**
- **Never force**: Every interaction is optional
- **Always discover**: Players should feel they're discovering, not being told
- **Contextual relevance**: All hints and tooltips are relevant to the current context
- **Non-blocking**: No full-screen tutorials, no forced pauses
- **Persistent options**: Hints can be disabled, tooltips can be turned off

**Open Questions:**
- TODO: Design the progressive discovery unlock tree (what unlocks when?)
- TODO: Define the hint system's context detection (when is the player "stuck"?)
- TODO: Design the onboarding sequence (if any — what's the minimum first-time experience?)
- TODO: Define the tooltip system (what triggers a tooltip? how long does it show?)
- TODO: Design the help system (what's the "help" button? what does it show?)
- TODO: Plan accessibility considerations (colorblind, dyslexic, motor-impaired players)

---

## 8. Save System and Versioning

### 8.1 The Problem

The save system must handle:
- **Versioning**: Game updates may change the save format
- **Size**: Planet state could be massive (but procedural generation with seeds solves most of this)
- **Encryption**: Prevent players from modifying save files (or allow it for modding?)
- **Compression**: Minimize save file size for storage and sharing
- **Streaming**: Load/save parts of the save without loading everything

### 8.2 Critical Questions

**Q: What's the actual save file size for a typical save?**
This depends on what's stored procedurally vs. non-procedurally. If everything is procedurally generated from seeds, the save file is tiny (only non-deterministic state like character inventories, colony policies, and player progress). If terrain, resources, and ecology are stored as raw data, the save is massive (terabytes for a single planet's full detail).

**TODO: Profile the actual data to store procedurally vs. non-procedurally.**

**Q: Can players share save files?**
Yes, if saves are self-contained (include all data needed to reproduce the save state). Seed-based saves are naturally shareable (the seed + non-procedural state = full save).

**Q: How do we handle cross-version save compatibility?**
- **Versioned saves**: Each save has a version number. The game migrates old saves on load.
- **Schema evolution**: The save format evolves, but old schemas are supported for a period.
- **Breakpoints**: Major version changes may require manual save migration (player must choose an old save and migrate it).

### 8.3 Proposed Solutions

#### Solution A: Versioned Save Format

Each save file includes a version number. On load, the game migrates the save to the current version.

```typescript
interface SaveFormat {
  version: number;        // Save file version
  gameVersion: string;    // Game version that created this save
  timestamp: number;      // Unix timestamp

  // Procedural seeds (deterministic)
  seed: string;
  planetSeeds: Map<PlanetID, string>;
  citySeeds: Map<CityID, string>;
  buildingSeeds: Map<BuildingID, string>;

  // Non-procedural state (must be saved)
  playerState: PlayerState;
  colonyStates: Map<ColonyID, ColonyState>;
  characterStates: Map<CharacterID, CharacterState>;
  worldEvents: WorldEvent[];
  researchStates: Map<ResearchID, ResearchState>;

  // Migration history
  migrationHistory: { fromVersion: number; toVersion: number; timestamp: number }[];
}

// Migration function for each version
const saveMigrations: Record<number, (oldSave: SaveFormat) => SaveFormat> = {
  1: migrateFromV1,
  2: migrateFromV2,
  3: migrateFromV3,  // current version
};

function migrateSave(save: SaveFormat): SaveFormat {
  let current = save;
  let version = save.version;

  while (version < CURRENT_SAVE_VERSION) {
    const migrate = saveMigrations[version + 1];
    if (!migrate) throw new Error(`No migration from v${version} to v${version + 1}`);
    current = migrate(current);
    version++;
  }

  return current;
}
```

**Costs:**
- ✅ **Explicit versioning**: Clear version numbers, easy to debug migration issues
- ✅ **Selective migration**: Can migrate specific versions without processing older versions
- ❌ **Migration complexity**: Each version change requires a migration function
- ❌ **Save file bloat**: Old version data may need to be preserved temporarily during migration
- ❌ **Break risk**: If a migration function has a bug, saves can be corrupted

#### Solution B: Seed-Based Save

Save only the non-procedural state. All procedural content is regenerated from seeds on load.

```typescript
interface SeedBasedSave {
  // Procedural seeds (deterministic)
  globalSeed: string;
  planetSeeds: Map<PlanetID, string>;
  citySeeds: Map<CityID, string>;
  buildingSeeds: Map<BuildingID, string>;
  roomSeeds: Map<RoomID, string>;

  // Non-procedural state (must be saved)
  playerState: PlayerState;
  colonyStates: Map<ColonyID, ColonyState>;  // Governance, resources, buildings
  characterStates: Map<CharacterID, CharacterState>;  // Inventory, health, location
  worldEvents: WorldEvent[];  // Events that have happened
  researchStates: Map<ResearchID, ResearchState>;

  // Time state
  gameTime: number;
  timeScale: number;

  // Metadata
  saveVersion: number;
  creationDate: number;
  lastModifiedDate: number;
}

// On load: regenerate procedural content from seeds
function loadSave(save: SeedBasedSave): GameState {
  const procedural = proceduralGenerator.rebuildFromSeeds(save);
  return {
    ...procedural,
    playerState: save.playerState,
    colonyStates: save.colonyStates,
    characterStates: save.characterStates,
    worldEvents: save.worldEvents,
    gameTime: save.gameTime,
  };
}
```

**Save file size analysis:**
- **Seeds**: ~1 KB (50 seeds × 20 bytes each)
- **Player state**: ~5 KB
- **Colony state (10 colonies)**: ~50 KB (5 KB per colony: resources, buildings, population)
- **Character state (100 characters)**: ~100 KB (1 KB per character: inventory, health, location, mood)
- **World events**: ~10 KB (event log)
- **Research state**: ~5 KB
- **Metadata**: ~1 KB
- **Total: ~170 KB uncompressed**
- **With compression (zstd)**: ~30–50 KB

**Costs:**
- ✅ **Tiny saves**: Procedural content is generated on-the-fly
- ✅ **Shareable**: Save files are small enough to share via email
- ❌ **Determinism required**: Seeds must be truly deterministic (same seed → same content)
- ❌ **Seed updates break saves**: If the procedural generator changes, old seeds may produce different content
- ❌ **Non-procedural state must be comprehensive**: Everything that's not procedural must be saved
- ❌ **Procedural drift**: If the generator evolves, "old" procedural content may look different

#### Solution C: Compressed Save

Use compression (zstd, gzip, or lz4) to minimize save file size.

```typescript
interface CompressedSave {
  version: number;
  compressedData: Uint8Array;  // Compressed save data
  compressionAlgorithm: 'zstd' | 'gzip' | 'lz4';
  uncompressedSize: number;    // For verification
  checksum: string;            // CRC32 or SHA-256 for integrity
}

function compressSave(save: SeedBasedSave): CompressedSave {
  const data = JSON.stringify(save);
  const compressed = zstd.compress(data, 9);  // Maximum compression
  return {
    version: save.saveVersion,
    compressedData: compressed,
    compressionAlgorithm: 'zstd',
    uncompressedSize: data.length,
    checksum: computeChecksum(compressed),
  };
}

function decompressSave(compressed: CompressedSave): SeedBasedSave {
  if (computeChecksum(compressed.compressedData) !== compressed.checksum) {
    throw new Error('Save file corrupted');
  }
  const data = zstd.decompress(compressed.compressedData);
  return JSON.parse(data) as SeedBasedSave;
}
```

**Compression ratio analysis:**
- **Uncompressed**: ~170 KB (seed-based save)
- **zstd (level 9)**: ~30–50 KB (3.4–5.7x compression)
- **gzip**: ~40–60 KB (2.8–4.3x compression)
- **lz4**: ~60–80 KB (2.1–2.8x compression, but much faster)

**Costs:**
- ✅ **Small saves**: Compression reduces save file size significantly
- ✅ **Integrity**: Checksums detect corrupted saves
- ❌ **Performance**: Compression/decompression takes time (TODO: benchmark)
- ❌ **Compatibility**: Different compression algorithms across game versions
- ❌ **Partial loads**: Can't load partial save data without decompressing the whole file

### 8.4 Recommendation

**Adopt a combined approach: Seed-Based Save (Solution B) with Versioned Format (Solution A) and Compression (Solution C).**

1. **Seed-based save** is the primary save strategy:
   - Procedural content is regenerated from seeds on load
   - Only non-procedural state is saved (player state, colony state, character state, world events)
   - Expected save size: 30–50 KB compressed

2. **Versioned format** handles save compatibility:
   - Each save includes a version number
   - Migration functions handle version changes
   - Major version changes (breaking changes) require explicit migration

3. **Compression** minimizes save file size:
   - zstd compression (level 9) for archival saves
   - lz4 compression for fast save/load during gameplay
   - Checksums for integrity verification

4. **Save file structure:**
   ```
   Save File (zstd compressed):
   ├── version: number
   ├── globalSeed: string
   ├── planetSeeds: Map<PlanetID, string>
   ├── citySeeds: Map<CityID, string>
   ├── playerState: PlayerState
   ├── colonyStates: Map<ColonyID, ColonyState>
   ├── characterStates: Map<CharacterID, CharacterState>
   ├── worldEvents: WorldEvent[]
   ├── researchStates: Map<ResearchID, ResearchState>
   ├── gameTime: number
   ├── timeScale: number
   ├── metadata: { creationDate, lastModifiedDate, playTime, achievements }
   ├── migrationHistory: [{ from, to, timestamp }]
   └── checksum: string
   ```

5. **Auto-save system:**
   - Auto-save every 5 minutes (during active play)
   - Auto-save on scale transitions
   - Auto-save on colony/events milestones
   - Maximum 10 auto-saves (oldest are deleted)
   - Manual saves are unlimited

6. **Save management:**
   - Save slots: 10 manual slots + 10 auto-saves
   - Save names: Auto-generated ("Colony on Kepler-442b - Year 3")
   - Save preview: Thumbnail + key stats (play time, number of colonies, etc.)

**Open Questions:**
- TODO: Determine the exact list of non-procedural state that must be saved
- TODO: Benchmark save/load times (compression/decompression overhead)
- TODO: Design the save migration system (how many versions back must be supported?)
- TODO: Determine the maximum auto-save count and slot count
- TODO: Design the save sharing system (export/import saves)
- TODO: Decide whether to encrypt saves (anti-cheat, modding support?)
- TODO: Plan for save corruption recovery (backup saves, checkpoint system)

---

## Appendix A: Computational Budget Summary

| System | Component | Budget (ms/frame) | Notes |
|---|---|---|---|
| Physics | Gravity + drag (50K entities) | ~10 ms | Planet-specific physics layer |
| Physics | Rigid body (100K bodies) | TODO | Benchmark PhysX/Bullet |
| Physics | Character movement (10K chars) | ~5 ms | Simple kinematic updates |
| AI | Tactical (10K characters) | 20–50 ms | FSM + behavior tree |
| AI | Operational (100 colonies) | ~5 ms | Utility AI |
| AI | Strategic (10 empires) | <1 ms | Slow-frequency updates |
| Network | Per player (upstream + downstream) | ~2 KB/s | Hybrid auth model |
| Network | Per planet (10 players) | ~20 KB/s | Total |
| Streaming | Progressive preload | 5–20 MB/s background | LRU cache, 2 scales |
| Streaming | Transition streaming | 10–25 MB/s active | During zoom animation |
| Save | Compressed save size | ~30–50 KB | zstd, seed-based |
| UI | Scale-adaptive rendering | TODO | Depends on framework |

## Appendix B: Decision Summary

| Decision | Choice | Rationale |
|---|---|---|
| Physics model | Hybrid (layer-based + planet params) | Best accuracy + efficiency balance |
| Time system | Variable time scale + idle acceleration | Player control + realism |
| Network architecture | Hybrid (server-auth + client-predicted) | Best responsiveness + consistency |
| Loading strategy | Progressive + streaming + procedural fallback | Seamless transitions |
| UI architecture | Scale-adaptive with dynamic content | Consistency + optimization |
| AI architecture | Hierarchical (strategic/operational/tactical) | Different tick rates per level |
| UX strategy | Progressive discovery + contextual hints | No manual, natural learning |
| Save system | Seed-based + versioned + compressed | Small, shareable, compatible |

---

*This document is a living exploration. As the architecture evolves, return to this document and update each section with new findings, benchmarks, and decisions.*
