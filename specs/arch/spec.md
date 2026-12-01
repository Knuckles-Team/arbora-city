# CITY-ARCH — Architectural constraints, performance budgets, and known unsolved problems

**Owner:** arbora-city. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Arbora City architectural reference
Depends-on: CITY-RENDER-R001, CITY-PERF-R001, CITY-RUNTIME-R003.1
References: [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)
Code: n/a (this spec describes the system, not code)

## Outcome

This is the single source of truth for all architectural constraints that affect every other spec. It documents:
- **Performance budgets** that all specs must satisfy (frame time, memory, draw calls, scene objects, texture bytes, triangle counts)
- **Coordinate system architecture** (how 7 spatial scales convert between each other without discontinuity)
- **Rendering architecture** (particle systems, LOD, instancing, procedural generation at all scales)
- **Simulation architecture** (tick separation, worker threads, lazy simulation)
- **Data storage architecture** (what is seeded vs stored, what is local vs server authority)
- **Known unsolved problems** with proposed solutions and TODO markers
- **Performance targets** by device tier
- **Assumptions** with explicit TODO markers

Every other spec MUST satisfy the constraints in this spec. A spec that proposes a feature that violates these constraints is not viable until the constraint is changed here.

## Performance Budgets

All budgets are measured on a reference device (mid-range gaming laptop, RTX 3060 / RX 6600, 16GB RAM, 600MB/sec SSD) and a low-tier device (integrated graphics, 8GB RAM). Performance is measured in p95 frame time across a 10-minute soak test with no player interaction (steady state).

### Frame Time Budgets

| Device Tier | Target | Hard Limit | Measured By |
|---|---|---|---|
| Reference (desktop) | ≤16.7ms (60fps) | ≤33.3ms | e2e/planet/browser.ts frame sampling |
| Low-tier (laptop) | ≤33.3ms (30fps) | ≤66.7ms | e2e/planet/browser.ts frame sampling |
| Mobile (target) | Not supported in v1 | — | — |

Frame time budget is divided between:
- WebGL rendering: ≤12ms reference / ≤25ms low-tier
- Main thread (UI, picking, input): ≤3ms reference / ≤6ms low-tier
- Web Worker (city sim, economy): ≤2ms reference / ≤4ms low-tier (per tick)

### Scene Object Budgets

| Scale | Max Scene Objects | Max Draw Calls | Max Triangles | Max Texture MB |
|---|---|---|---|---|
| Galaxy (S0) | 50,000 particles | 1 (full-screen quad) | 0 (particles) | 4 (starfield texture) |
| Solar System (S1) | 100,000 particles + 200 objects | 500 | 2,000,000 | 64 |
| Planet (S2-S3) | 500,000 vertices (terrain) + 10,000 buildings | 5,000 | 15,000,000 | 256 |
| City (S4) | 100,000 objects | 5,000 | 15,000,000 | 256 |
| Interior (S5) | 10,000 objects | 500 | 2,000,000 | 32 |
| Room (S6) | 1,000 objects | 200 | 500,000 | 8 |

### Memory Budgets

| Budget | Limit |
|---|---|
| Texture memory (resident) | ≤512MB reference / ≤256MB low-tier |
| Geometry memory | ≤256MB reference / ≤128MB low-tier |
| Simulation state (city) | ≤128MB |
| Simulation state (planet) | ≤64MB (unloaded), ≤512MB (active) |
| Total browser memory | ≤2GB (reference), ≤1GB (low-tier) |

### Triangle Budgets

| Scale | Max Triangles |
|---|---|
| Building (single) | ≤4,000 |
| District (50 buildings) | ≤200,000 |
| City (500 buildings) | ≤2,000,000 |
| Planet surface (visible) | ≤10,000,000 |

## Coordinate System Architecture

The game uses a **hierarchical coordinate system** with 7 levels. Each level has its own coordinate type optimized for that scale. Transitions between levels are seamless (no coordinate discontinuity).

### Coordinate Types

| Level | Coordinate System | Range | Precision | Example |
|---|---|---|---|---|
| S0: Galaxy | Galactic Cartesian (km) | -50,000 to 50,000 ly | 64-bit float | Star at (1234.5, 6789.0, -2345.6) km |
| S1: Solar System | Solar Cartesian (AU) | 0 to 100 AU | 64-bit float | Mars at (1.52, 0, 0) AU |
| S2: Planet Approach | Planet-Centric (km) | -100,000 to 100,000 km | 64-bit float | Ship 500 km from Mars surface |
| S3: Planet Surface | Lat/Lon/Alt (deg, m) | ±180°, ±90°, 0-20km | 64-bit float | Lat 45.0°, Lon 12.3°, Alt 100m |
| S4: City | City Cartesian (m) | -10,000 to 10,000 m | 32-bit float | Building at (234.5, 0, 123.2) m |
| S5: Interior | Interior Cartesian (cm) | -50 to 50 m | 32-bit float | Table at (1.23m, 0.75m, 0.50m) |
| S6: Room Detail | Room Cartesian (mm) | -5 to 5 m | 32-bit float | Book at (23.4mm, 156.7mm, 8.2mm) |

### Coordinate Conversion

Conversion between levels is done at transition time, not continuously. When the camera zooms from S4 (city) to S5 (interior):
1. The city coordinate of the camera target is captured (e.g., building at 234.5m, 123.2m)
2. The interior is instantiated at that coordinate with an origin offset (e.g., door at city 234.5m maps to interior 0,0)
3. The camera coordinate system switches to the interior's local coordinate system
4. The transition is a smooth camera zoom (≤0.8s per R012.7 of CITY-RENDER)

The **key invariant**: world-space position is always consistent. If a building is at city position (234.5, 0, 123.2), entering the building and standing at the door puts you at interior position (0, 0, 0) relative to the door — but the building's world position remains (234.5, 0, 123.2) in city coordinates.

### Floating-Point Precision

At S3 (planet surface, 439,264 km circumference Jupiter), a 32-bit float has precision of ~5cm at the equator (439,264,000m / 2^24 ≈ 0.026m). This is sufficient for city-scale simulation but tight for room-scale detail.

**Solution**: Use 64-bit floats for planet coordinates (S2-S3), 32-bit floats for city coordinates (S4-S6). During transitions, convert from 64-bit to 32-bit at the scale boundary. This is seamless because the coordinate system changes — you're no longer at a global position, you're at a local position relative to your current scale.

### Known Problem: Planet-Scale Precision

When a player is on a Jupiter-sized planet, the distance between the two poles is 219,632 km. At 1m resolution, that's 219,632,000 unique positions. Storing position as a 32-bit float: precision is ~5cm at the equator. This is acceptable for a city-builder — the player never needs millimeter precision at a planetary scale. But it does mean that at the planet scale, positions are quantized to ~5cm steps.

**TODO**: [A-101] Verify whether 32-bit float precision at Jupiter scale causes visible quantization artifacts during camera movement. Test at different planet sizes.

## Rendering Architecture

### Galaxy Scale (S0) — Particle System

A galaxy with billions of stars cannot be rendered as individual meshes. It uses a **full-screen particle system**:
- Stars are rendered as textured quads using point sprites (single draw call)
- Color is determined by star type (blue, white, yellow, red)
- Brightness is determined by magnitude
- LOD: at zoom level 1 (full galaxy), stars are 1px dots. At zoom level 2, stars resolve to larger discs with glow. At zoom level 3, individual stars are rendered with color.

**TODO**: [A-102] Determine optimal star count on screen (10K? 50K? 100K?). More stars = more immersive but may impact frame rate.

### Solar System (S1) — Orbital Map + 3D Stars

At solar system scale, planets are rendered as colored spheres on orbital paths. The space view is rendered on a canvas 2D overlay (not WebGL), using the orbital map from CITY-PLANET-R007. The 3D starfield continues underneath.

### Planet Scale (S2-S3) — Continuous Mesh

The planet surface is a **continuous spherical mesh** that adapts resolution based on camera distance:
- At orbital view (S2): sphere mesh with procedural shaders (terrain, atmosphere)
- At mid-zoom: sphere mesh subdivides, terrain grid resolution increases
- At surface view (S3): full terrain grid at whatever resolution the GPU can sustain

The mesh resolution is a function of **camera distance from surface**, not planet size. A Jupiter-sized planet at surface view renders the same number of triangles as an Earth-sized planet at surface view — because both show ~2-5km of terrain.

**TODO**: [A-103] Determine mesh resolution at surface view (how many triangles can the GPU handle at 60fps?). This determines the maximum visible terrain resolution.

### City Scale (S4) — Instanced Rendering

At city scale, buildings are rendered using **instanced rendering**:
- Buildings within 1km of camera: full detail (up to 4,000 triangles each)
- Buildings 1-5km away: simplified geometry (instanced meshes, shared material)
- Buildings 5-20km away: billboarded or LOD1 meshes

The rendering pipeline uses Three.js's `InstancedMesh` for repeated geometry (houses, roads). Custom buildings (landmarks, connected buildings) use individual meshes.

### Interior Scale (S5-S6) — Detailed Rendering

At interior scale, buildings are detailed scenes. Furniture, objects, decorations are rendered at full detail. The rendering pipeline is the same as the city pipeline but with fewer objects and higher detail per object.

## Simulation Architecture

### Tick Separation

Different systems run at different tick rates. This is the single most important performance optimization in the game.

| System | Tick Rate | Worker | Notes |
|---|---|---|---|
| Rendering | 60Hz (frame-based) | GPU + Main thread | Event-driven, not tick-based |
| Avatar/vehicle | 60Hz (frame-based) | Main thread | Input, camera, picking |
| Character behavior | 10Hz | Web Worker | Movement, pathfinding, tasks |
| Traffic | 10Hz | Web Worker | Vehicle movement, congestion |
| Economy | 1Hz | Web Worker | Production, consumption, trade |
| Governance | 0.1Hz (10s) | Server | Policy, diplomacy, crises |
| Climate/terraforming | 0.01Hz (100s) | Server | Long-term changes |

Each tick is independent and runs in a Web Worker (or on the server for slow systems). The results are fed into the frame loop as snapshots.

### Lazy Simulation

Systems simulate only what is currently relevant:
- A city that is on screen: simulates at full tick rate
- A city not on screen (but on the same planet): simulates at 0.1x tick rate (reduced)
- A city on another planet: simulates at 0.01x tick rate (event-driven only — receives events, doesn't simulate continuously)

This is critical for multi-colony performance. If a player has 100 colonies, they don't all need to simulate at full tick rate simultaneously.

**TODO**: [A-104] Determine lazy simulation thresholds. What tick rates for distant colonies? How do we balance simulation accuracy vs. performance?

### Planet Generation

Planets are **not stored**. They are **generated from seed** on demand:
- A planet's seed is stored in the planet record
- When the player views the planet, the planet is generated from the seed
- The generated data (terrain, resources, atmosphere) is cached in memory
- If the planet leaves the active set, its data is freed (next time it's viewed, it's regenerated from the seed — which produces identical results)

This means the game's storage is tiny (seeds, colony states, governance states) but computational load is high (generation on demand). For a solar system with 50 planets, generating 50 planet terrains from seeds takes <500ms (verified by CITY-PLANET-R001.8).

**TODO**: [A-105] Determine planet generation time budget. How fast must planets be generated? Is 500ms acceptable for 50 planets? Should we pre-generate on server and stream?

## Data Storage Architecture

### What is Seeded (Generated, Not Stored)

- Planet terrain (from seed + recipe)
- Planet resources (from seed + recipe)
- Planet atmosphere (from seed + recipe)
- Solar system layout (from seed + recipe)
- Star positions (from seed)

### What is Stored (Persistent State)

- Planet record (seed, name, type, radius, habitatScore, isHomePlanet, colonies[])
- Colony records (governance, satisfaction, population, infrastructure, diplomacy, tradeRoutes)
- Player data (colony claims, ship inventory, progress)
- Game state (day, clock, mode, knowledgeCommitted, etc.)

### What is Cached (Memory, Not Persistent)

- Active planet data (terrain, resources, atmosphere) — freed when planet is not active
- Building data for visible buildings — freed when building is not visible
- Character data for active characters — freed when character is not active

**TODO**: [A-106] Determine cache eviction policy. When do we free terrain data? When do we free building data?

## Interplanetary Travel Architecture

### Warp Speed

Warp is a **time compression** multiplier applied to travel:
- Warp 1x: normal speed (real time)
- Warp 10x: 1/10 of real time for journey
- Warp 100x: 1/100 of real time
- Warp 1000x: 1/1000 of real time (maximum)

Warp is not FTL. At warp 100x, the journey still takes real time, just compressed. The player sees stars streak by (visual effect) and the journey timer counts up normally (but the effective distance is covered 100x faster).

Warp requires an engine component with sufficient power. A basic engine might support warp 50x; a high-power engine supports warp 200x; a rare warp core supports warp 1000x.

### Space Between Planets

The space between planets is **not a separate scene** — it is the same 3D space the player is already in, just viewed from a distance. The transition from planet surface to space is:
1. Camera zooms out from planet surface
2. Planet recedes into view (becomes a sphere)
3. Solar system view reveals (other planets visible at correct distances)
4. Player can navigate to another planet

The space between planets at 1x speed: traveling from Earth to Mars takes ~15 minutes real time (assuming 40,000,000 km distance and 45,000 m/s ship speed). This is acceptable for a game — the player can do other things (check economy, plan colony) during travel.

At warp 100x: 9 seconds. At warp 1000x: less than 1 second. The player can still see the star field during warp (visual effect).

### Space Navigation

Space navigation uses the same input system as city navigation:
- WASD for movement (in ship cockpit)
- Mouse for camera rotation
- Right-click for destination selection
- Space bar for warp engagement

Ship controls are adaptive: at space scale, the ship moves in 3D space. At planet scale, the ship flies like a vehicle (ground-relative). The controls don't change — the interpretation of movement vectors adapts to the current scale.

**TODO**: [A-107] Determine whether space navigation needs a specialized input mode (e.g., joystick support, mouse-look). The city input mode (WASD + mouse) works for most scales but may feel awkward in pure 3D space.

## Known Unsolved Problems

### Problem 1: Galaxy Rendering at 1:1 Scale

**Problem**: A galaxy with billions of stars cannot be rendered individually at 1:1 scale. But the spec demands 1:1 scale from galaxy down to interior.

**Proposed Solution**: Galaxy map uses a **representative sample** (10K-100K stars) positioned correctly relative to the player's solar system. The map is a UI overlay, not a navigable space (you can't fly to a specific star — you fly to a solar system). Each star on the map represents a solar system (or empty space).

**TODO**: [A-201] Determine representative sample size. 10K? 50K? 100K stars on the galactic map? This is a UI/design decision, not an architectural one. The architecture supports up to 100K stars on screen.

### Problem 2: Ship Customization at Mothership Scale

**Problem**: A kilometer-wide mothership has millions of square meters of surface. Rendering every detail at 1:1 scale is impossible (would exceed triangle budget).

**Proposed Solution**: Use **procedural detail at distance**. From space, a mothership renders as a simplified mesh (10,000 triangles). When the player lands on it, the detail increases to the room scale. The ship's exterior is procedurally detailed — textures, markings, antennas — but not every structural element is a separate mesh.

**TODO**: [A-202] Determine ship LOD levels. How many detail levels for a mothership? What is the triangle budget for each level?

### Problem 3: Interior Ship Simulation

**Problem**: A mothership with interior spaces needs simulation (economy, population, traffic) — but at what tick rate? Is it a separate city? A sub-city? A single building?

**Proposed Solution**: A ship with interior is a **sub-city**. It has its own economy, population, and governance — but it's linked to the parent colony. The ship's economy is a subset of the colony's economy (the ship is a district, not a planet).

**TODO**: [A-203] Determine interior ship simulation scope. Does a mothership have its own full city simulation? Or is it a simplified version? This affects the simulation architecture.

### Problem 4: Multi-Player Space Conflict

**Problem**: If multiple players are flying ships in the same interplanetary space, how do you handle collisions, traffic management, and resource conflicts?

**Proposed Solution**: Server-authoritative state. The server manages ship positions (broadcasted to all players in range). Collision detection is server-side (or client-side with server validation). If two players want the same resource, the server resolves the conflict (first-come-first-served, auction, or dispute).

**TODO**: [A-204] Define multiplayer ship conflict resolution. First-come-first-served? Auction? Dispute resolution? This is a game design decision that affects the architecture.

### Problem 5: Planet Scale Collision Detection

**Problem**: A ship flying at warp 100x across a Jupiter-sized planet needs collision detection at both the interplanetary scale (avoiding the planet surface) and the atmospheric scale (avoiding storms, pressure zones).

**Proposed Solution**: Two-layer collision system. Layer 1: planet surface collision (simple sphere check). Layer 2: atmospheric collision (raycast against terrain/atmosphere data). At warp 100x, Layer 1 is sufficient. At slow speeds, both layers are active.

**TODO**: [A-205] Determine collision detection requirements for different ship speeds. Does a ship at warp 100x need atmospheric collision detection? Probably not — it's moving too fast.

### Problem 6: Resource Sharing Across Colonies

**Problem**: If Colony A and Colony B are on the same planet, they share the same resource grid. If Colony A extracts 50% of the water resource, Colony B only has 50% available. How do you manage shared resources?

**Proposed Solution**: **Centralized resource pool per planet**. Resources are a global variable managed by the server. Colonies extract from the pool through their resource grids. The server tracks extraction rates and updates the pool.

**TODO**: [A-206] Define resource extraction mechanics. How fast can a colony extract resources? What happens when a resource is depleted? Can colonies replenish resources?

### Problem 7: Warp Travel During Server Downtime

**Problem**: If the server goes down while a player is in warp travel, does the travel complete? Is the destination known?

**Proposed Solution**: Travel is **client-predicted**. The player starts travel on the client with a known destination and estimated arrival time. If the server is available on arrival, the server validates. If the server is unavailable, the client trusts its own prediction (this is a transient state — arriving at a planet is a local action).

**TODO**: [A-207] Verify that travel completion doesn't require server validation. If the player arrives at a planet, does the planet need to exist on the server? Or is it a locally generated instance?

### Problem 8: Asset Catalog at All Scales

**Problem**: The asset catalog needs to support components for a motorcycle (small), a city building (medium), a planet (large), and a galaxy (very large). These are wildly different scales.

**Proposed Solution**: The asset catalog is **scale-aware**. Each asset declares its intended scale (motorcycle/small/medium/large/mothership/planet). The catalog enforces scale-appropriate assembly (a motorcycle engine can't be attached to a mothership). The rendering pipeline adapts the asset to the current scale.

**TODO**: [A-208] Define asset scale hierarchy. What are the valid scales? Can an asset be used at multiple scales (e.g., a building used as both a standalone building and as a detail on a mothership)?

## Performance Verification

Every new feature must be verified against these budgets:

1. **Frame time measurement**: Run the feature for 10 minutes in steady state. Measure p95 frame time. Must be ≤ budget.
2. **Soak test**: No player interaction for 10 minutes. No memory leaks (texture memory, scene objects must remain stable).
3. **Low-tier test**: Must run on integrated graphics (Intel UHD 630 or equivalent). If not, the feature needs a lower-detail mode.
4. **Memory audit**: Before and after feature activation, measure texture memory, geometry memory, and simulation state. Must stay within budget.

## Assumptions and Gaps

This spec contains explicit TODO markers for unresolved problems. Each TODO represents a decision that must be made before implementation:

| TODO | Description | Priority |
|---|---|---|
| [A-101] | Verify 32-bit float precision at planet scale | High |
| [A-102] | Determine galaxy map star count (10K? 50K? 100K?) | High |
| [A-103] | Determine planet mesh resolution at surface view | High |
| [A-104] | Determine lazy simulation thresholds for distant colonies | High |
| [A-105] | Determine planet generation time budget | High |
| [A-106] | Determine cache eviction policy | Medium |
| [A-107] | Determine if space navigation needs specialized input | Medium |
| [A-201] | Determine representative sample size for galactic map | High |
| [A-202] | Determine ship LOD levels for mothership | High |
| [A-203] | Determine interior ship simulation scope | Medium |
| [A-204] | Define multiplayer ship conflict resolution | High |
| [A-205] | Determine collision detection requirements for warp | Medium |
| [A-206] | Define resource extraction mechanics | High |
| [A-207] | Verify travel completion without server validation | Medium |
| [A-208] | Define asset scale hierarchy | Medium |

Additional assumptions (design decisions, not technical problems):

- [D-001] Spaceship physics are arcade-simplified (no orbital mechanics). TODO: validate through playtesting.
- [D-002] Warp is time compression, not FTL. TODO: determine visual effects.
- [D-003] Galaxy map shows representative stars, not all billions. TODO: determine sample size.
- [D-004] Solar system distances are compressed by 1000-10000x for playability. TODO: determine exact compression factor.

## Scope and Interfaces

- Owns architectural constraints, performance budgets, and coordinate system architecture.
- Owns the list of known unsolved problems with proposed solutions and TODO markers.
- Does not own the implementation of any feature — this spec defines constraints, not code.
- Is referenced by ALL other specs. Every new feature must satisfy the constraints in this spec.
