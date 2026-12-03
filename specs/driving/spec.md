# CITY-DRIVING — Vehicle physics and driving system

**Owner:** arbora-city. Coordinates vehicle physics, driving controls, traffic AI, and vehicle management. Cross-repo IDs: none outside this repository.

## Delivery mapping

Component: Vehicle and driving system for Arbora City
Depends-on: CITY-AVATAR-R001 (player input, first-person/vehicle camera), CITY-RENDER-R001 (vehicle rendering), CITY-PERF-R001 (performance budgets), CITY-KIT-R001 (vehicle assets), CITY-TRAFFIC-R001 (road network), CITY-AUDIO-R001 (engine sounds, spatial audio)

## Outcome

Players operate vehicles on the city road network and planetary surface. The vehicle system supports sedan, sports car, truck, and motorcycle types, each with unique physics profiles (acceleration, top speed, handling, braking). The driving experience features realistic acceleration, braking, steering, and drift mechanics. Vehicles can be owned, stored in a garage, purchased and sold. NPC traffic flows along the road network with realistic behavior. A racing mode supports timed laps, checkpoints, and leaderboards. All vehicles are generated from the asset catalog as procedural meshes.

## User Scenarios & Testing

### User Story 1 — Enter and drive a vehicle (Priority: P1)

A player approaches a parked vehicle and enters it. The camera switches to a vehicle-appropriate view, controls adapt to vehicle input, and the vehicle moves according to physics.

**Acceptance Scenarios**:
1. **Given** a vehicle parked on the road, **When** the player presses the enter key within 3m, **Then** the camera switches to the vehicle view, the steering wheel/dashboard is visible, and vehicle controls take over input.
2. **Given** the vehicle entered, **When** the player presses accelerate, **Then** the vehicle accelerates smoothly with engine sound, wheel rotation visual, and suspension compression visible.
3. **Given** the vehicle in motion, **When** the player steers left or right, **Then** the vehicle turns with realistic turning radius based on vehicle type and speed.
4. **Given** the vehicle entered, **When** the player presses exit, **Then** the camera returns to the first-person view, the player stands beside the vehicle, and vehicle controls release.

### User Story 2 — Vehicle types and physics (Priority: P1)

The game supports at least 4 vehicle types with distinct physics. Each type has unique acceleration, top speed, handling, braking distance, and weight.

**Acceptance Scenarios**:
1. **Given** 4 vehicle types (sedan, sports car, truck, motorcycle), **When** the player compares them, **Then**: sedan (accel 5m/s², top 45km/h, handling medium), sports car (accel 8m/s², top 80km/h, handling high), truck (accel 2.5m/s², top 40km/h, handling low), motorcycle (accel 7m/s², top 70km/h, handling high).
2. **Given** a sports car on a curve, **When** the player takes the curve at high speed, **Then** the vehicle drifts with rear-wheel slide, the player can counter-steer to regain traction.
3. **Given** a truck on a slope, **When** the player accelerates, **Then** the truck accelerates slower than lighter vehicles but maintains momentum due to weight, with engine strain visible.
4. **Given** a motorcycle, **When** the player turns sharply at speed, **Then** the motorcycle leans into the turn with a lean angle proportional to speed and turn radius.

### User Story 3 — Vehicle damage (Priority: P2)

Vehicles take cosmetic and performance damage from collisions. Damage affects steering, acceleration, and can render a vehicle inoperable.

**Acceptance Scenarios**:
1. **Given** a vehicle colliding with a wall at 20km/h, **When** the collision occurs, **Then** the vehicle takes cosmetic damage (dents, scratches) and minor performance degradation (steering response reduced by 5%).
2. **Given** a vehicle taking repeated damage, **When** total damage exceeds 80%, **Then** the vehicle becomes inoperable (engine will not start) and requires repair.
3. **Given** a damaged vehicle, **When** the player reaches a repair station, **Then** the vehicle is restored to full condition for a cost proportional to damage level.
4. **Given** a vehicle with tire damage, **When** the vehicle drives, **Then** handling is degraded (increased drift, reduced braking) until the tire is replaced.

### User Story 4 — Vehicle inventory and garage (Priority: P2)

Players can own multiple vehicles, stored in a garage. Vehicles can be purchased, sold, and selected from the garage.

**Acceptance Scenarios**:
1. **Given** a player with an empty garage, **When** the player purchases a vehicle, **Then** the vehicle is added to the garage inventory and a purchase confirmation displays.
2. **Given** a player with 3 vehicles in garage, **When** the player opens the garage, **Then** all owned vehicles display with their stats and the player can select one to use.
3. **Given** a selected vehicle in garage, **When** the player confirms, **Then** the vehicle spawns near the player's location and the player can enter it.
4. **Given** a player owns a vehicle, **When** the player sells it, **Then** the vehicle is removed from inventory and the player receives credits proportional to the vehicle's condition.

### User Story 5 — Traffic AI (Priority: P2)

NPC vehicles drive along the road network, obey traffic rules, and avoid collisions with the player and each other.

**Acceptance Scenarios**:
1. **Given** a road with traffic, **When** the player approaches, **Then** NPC vehicles maintain their lanes, signal turns, and adjust speed based on traffic density.
2. **Given** the player cuts in front of an NPC vehicle, **When** this occurs, **Then** the NPC vehicle brakes or swerves to avoid collision (if braking distance allows).
3. **Given** a traffic light at an intersection, **When** the light changes, **Then** NPC vehicles stop or proceed accordingly, and the player can observe the correct behavior.
4. **Given** a road with 10 NPC vehicles, **When** the player drives, **Then** frame rate remains at ≥30fps (optimized with instancing and lazy culling).

### User Story 6 — Racing mode (Priority: P2)

Players can race along a defined route with checkpoints. Lap times are recorded, leaderboards are maintained, and results are displayed.

**Acceptance Scenarios**:
1. **Given** a race route with 5 checkpoints, **When** the player starts the race, **Then** a countdown appears, the timer starts, and checkpoint pass-through is tracked.
2. **Given** the player completes a lap, **When** the final checkpoint is crossed, **Then** the lap time is recorded, the player can start a new lap, and the total time is displayed.
3. **Given** a race leaderboard, **When** the player views it, **Then** top 10 times are displayed with the player's rank highlighted.
4. **Given** the player finishes a race, **When** the race ends, **Then** a results screen displays the player's time, rank, and any awards.

### Edge Cases

- **Off-road driving**: Vehicles can leave the road, but handling degrades (reduced speed, increased fuel consumption).
- **Vehicle flip**: A vehicle that rolls over can be righted by the player (time delay) or a tow service.
- **Water crossing**: Vehicles can enter shallow water but will stall in deep water.
- **Weather impact**: Rain reduces tire grip (increased drift, longer braking distance). Snow further reduces grip.
- **Multi-vehicle interaction**: When the player controls one vehicle, other vehicle AI must not conflict (pathfinding avoidance).

## Requirements

- **R001**: Vehicle types and physics profiles. Rows: `CITY-DRIVING-R001.1`–`CITY-DRIVING-R001.4`.
- **R002**: Vehicle physics (acceleration, braking, steering, drift, suspension). Rows: `CITY-DRIVING-R002.1`–`CITY-DRIVING-R002.6`.
- **R003**: Vehicle damage system (cosmetic, performance, repair). Rows: `CITY-DRIVING-R003.1`–`CITY-DRIVING-R003.4`.
- **R004**: Vehicle inventory, garage, purchase, and sale. Rows: `CITY-DRIVING-R004.1`–`CITY-DRIVING-R004.4`.
- **R005**: Traffic AI (road-following, collision avoidance, traffic rules). Rows: `CITY-DRIVING-R005.1`–`CITY-DRIVING-R005.4`.
- **R006**: Racing mode (laps, checkpoints, timing, leaderboards). Rows: `CITY-DRIVING-R006.1`–`CITY-DRIVING-R006.4`.
- **R007**: Vehicle visuals (body damage, wheel rotation, exhaust, headlights). Rows: `CITY-DRIVING-R007.1`–`CITY-DRIVING-R007.4`.
- **R008**: Vehicle sounds (engine, tire, collision, horn). Rows: `CITY-DRIVING-R008.1`–`CITY-DRIVING-R008.4`.

## Success Criteria

- **SC-001**: 4 vehicle types with distinct physics, each rendered with procedural models. Rows: `CITY-DRIVING-R001.1`–`CITY-DRIVING-R002.6`.
- **SC-002**: Vehicle damage system with cosmetic and performance degradation, repair at stations. Rows: `CITY-DRIVING-R003.1`–`CITY-DRIVING-R003.4`.
- **SC-003**: Traffic AI with road-following, collision avoidance, and 30fps at 10 NPCs. Rows: `CITY-DRIVING-R005.1`–`CITY-DRIVING-R005.4`.
- **SC-004**: Racing mode with laps, checkpoints, timing, and leaderboards. Rows: `CITY-DRIVING-R006.1`–`CITY-DRIVING-R006.4`.

## Assumptions

- Vehicle physics use arcade-simplified car model (no full vehicle dynamics simulation).
- Vehicles are generated from the asset catalog (CITY-KIT-R001) — no hand-crafted vehicle models.
- NPC traffic is simplified — vehicles follow road graph with basic pathfinding, not full autonomous AI.
- Vehicle damage is visual and performance-based — no structural simulation.
- Mobile browser target: vehicle models ≤2000 triangles, tire particles ≤50 per vehicle.

## Why a new spec

The existing specs cover the planet, city, cosmos, and avatar — but none cover vehicle operation. The colonist needs transportation: to travel between city districts, to access remote areas on the planet, and for recreation (racing). This spec adds the vehicle layer: physics, traffic, garage, and racing. It integrates with the avatar system (first-person/vehicle camera), the render system (vehicle models), the audio system (engine sounds), and the traffic system (road network). Without this spec, the game lacks ground transportation, which is essential for the vision.

## Scope and interfaces

- **Owns**: vehicle physics (acceleration, braking, steering, drift), vehicle types (sedan, sports car, truck, motorcycle), vehicle damage, garage/inventory, traffic AI, racing mode.
- **Does not own**: road network (CITY-TRAFFIC) — but interfaces with it for vehicle pathfinding.
- **Does not own**: avatar controls (CITY-AVATAR) — but interfaces with it for vehicle input and camera.
- **Does not own**: render pipeline (CITY-RENDER) — but adds vehicle-specific shaders and particles.
- **Does not own**: asset catalog (CITY-KIT) — but consumes it for vehicle models.
- **Does not own**: audio system (CITY-AUDIO) — but interfaces with it for engine sounds and spatial audio.
