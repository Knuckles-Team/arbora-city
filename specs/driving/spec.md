# CITY-DRIVING — Vehicle physics and driving system

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Vehicle and driving system for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-AVATAR-R001 (player input, first-person and vehicle camera), CITY-RENDER-R001 (vehicle rendering), CITY-PERF-R001 (performance budgets), CITY-KIT-R001 (vehicle assets), CITY-TRAFFIC-R001 (road network), CITY-AUDIO-R001 (engine sounds, spatial audio)

## Outcome

Players drive cars, trucks and motorcycles, sail boats, fly helicopters and drive emergency vehicles on the city road network and the planet surface. Driving has a readable arcade feel built on a torque curve, a gearbox and a tyre slip model, with driver aids the player can switch off. Each type has distinct acceleration, top speed, braking and handling. Vehicles burn fuel, take damage, break down and need repair. Players own vehicles in a garage, buy, sell and customize them, lock them, and may steal them. Traffic keeps its lanes and reacts to the player, and emergency vehicles answer incidents. A racing mode records laps, checkpoints and leaderboards. All vehicles are procedural meshes from the asset catalog and run inside the phone budget.

## User Scenarios & Testing

### User Story 1 - Enter and drive a vehicle (Priority: P1)

A player approaches a parked vehicle and enters it. The camera switches to a vehicle view, controls adapt to vehicle input and the vehicle moves by its physics.

**Acceptance Scenarios**:

1. **Given** a vehicle parked on the road, **When** the player presses enter within 3 m, **Then** the camera switches to the vehicle view, the dashboard is visible and vehicle controls take the input.
2. **Given** the vehicle entered, **When** the player accelerates, **Then** the vehicle accelerates smoothly with engine sound, wheel rotation and visible suspension compression.
3. **Given** the vehicle in motion, **When** the player steers, **Then** the vehicle turns with a radius set by its type and speed.
4. **Given** the vehicle entered, **When** the player exits, **Then** the camera returns to first person, the player stands beside the vehicle and controls release.

### User Story 2 - Vehicle types and physics (Priority: P1)

The game has at least 4 ground vehicle types with distinct physics: acceleration, top speed, handling, braking distance and weight.

**Acceptance Scenarios**:

1. **Given** the sedan, sports car, truck and motorcycle, **When** the player compares them, **Then** acceleration is 5, 8, 2.5 and 7 m/s², top speed is 180, 280, 110 and 220 km/h, and handling is medium, high, low and high.
2. **Given** a sports car in a curve at high speed, **When** the player holds the throttle, **Then** the rear slides and counter-steer regains grip.
3. **Given** a truck on a slope, **When** the player accelerates, **Then** it accelerates slower than lighter vehicles and shows engine strain.
4. **Given** a motorcycle turning at speed, **When** the player leans into the turn, **Then** the lean angle follows speed and turn radius up to 55 degrees.

### User Story 3 - Vehicle damage and repair (Priority: P2)

Vehicles take cosmetic and performance damage in collisions. Damage affects steering and power and can disable a vehicle.

**Acceptance Scenarios**:

1. **Given** a vehicle hitting a wall at 20 km/h, **When** the contact occurs, **Then** it shows dents and steering response falls by 5%.
2. **Given** repeated damage, **When** total damage passes 80%, **Then** the engine will not start until repair.
3. **Given** a damaged vehicle, **When** it reaches a repair station, **Then** it is restored for a cost proportional to damage.
4. **Given** a punctured tyre, **When** the vehicle drives, **Then** lateral grip falls 30% and braking 20% until the tyre is replaced.

### User Story 4 - Garage, purchase and customization (Priority: P2)

Players own several vehicles in a garage, buy and sell them and change their look.

**Acceptance Scenarios**:

1. **Given** an empty garage, **When** the player buys a vehicle, **Then** it is added to the garage and a confirmation shows.
2. **Given** 3 vehicles in the garage, **When** the player opens it, **Then** all show with their stats and one can be selected.
3. **Given** a selected vehicle, **When** the player confirms, **Then** it spawns within 10 m of the player.
4. **Given** a vehicle being customized, **When** the player leaves the preview without confirming, **Then** the changes are discarded.

### User Story 5 - Traffic and emergency response (Priority: P2)

Traffic vehicles keep lanes and obey signals, react to the player, and yield to emergency vehicles.

**Acceptance Scenarios**:

1. **Given** a road with traffic, **When** the player approaches, **Then** vehicles keep lanes, signal turns and adjust speed.
2. **Given** the player cutting in front of a vehicle, **When** headway falls under 2 s, **Then** the vehicle brakes or swerves.
3. **Given** a crash with damage above 50%, **When** the incident starts, **Then** an ambulance arrives within 60 s for a 1 km route.
4. **Given** an emergency vehicle with its siren on, **When** it comes within 60 m, **Then** traffic pulls over within 3 s.

### User Story 6 - Racing mode (Priority: P2)

Players race a route of checkpoints. Lap times, leaderboards and results are kept.

**Acceptance Scenarios**:

1. **Given** a route of 5 checkpoints, **When** the race starts, **Then** a 3 s countdown runs and checkpoints are tracked in order.
2. **Given** the player completes a lap, **When** the final checkpoint is crossed, **Then** the lap time is recorded to 0.01 s and a new lap starts.
3. **Given** a leaderboard, **When** the player opens it, **Then** the top 10 times show with the player rank highlighted.
4. **Given** the race ends, **When** the player finishes, **Then** a results screen shows time, rank and award.

### User Story 7 - Doors, trunk, interior and radio (Priority: P3)

Doors, the trunk, the cabin and the radio respond to the player.

**Acceptance Scenarios**:

1. **Given** a parked vehicle, **When** the player opens a door, **Then** it opens in 0.4 s unless a solid blocks it.
2. **Given** an open trunk, **When** the player stores items, **Then** they stay with the vehicle record.
3. **Given** the radio on, **When** the player changes channel, **Then** 0.3 s of static plays between stations.

### User Story 8 - Theft and hotwire (Priority: P3)

The player can break into a locked vehicle and hotwire it. Witnesses report the crime.

**Acceptance Scenarios**:

1. **Given** a locked vehicle, **When** the player breaks in, **Then** a 3 s window runs with a success chance of 0.4 plus 0.1 per skill level.
2. **Given** a broken-in vehicle, **When** the player hotwires it, **Then** a 6 s bar runs and the engine starts on completion.
3. **Given** a citizen within 20 m in sight, **When** the theft happens, **Then** the wanted level rises by 1.

### User Story 9 - Boats and helicopters (Priority: P3)

Boats float and sail, and helicopters take off, fly and land.

**Acceptance Scenarios**:

1. **Given** a speedboat at a pier, **When** the player gives throttle and rudder, **Then** the hull turns by speed and rudder angle.
2. **Given** a helicopter on a pad, **When** the collective passes 55%, **Then** it lifts off and holds a hover at zero input.
3. **Given** a police helicopter with a mounted gun, **When** the player fires, **Then** it fires through the combat pipeline at 10 rounds per second.

### Edge Cases

- Off-road driving: top speed falls 25% and fuel use rises 20%.
- Vehicle flip: the player rights the vehicle in 3 s or a tow truck does so after 30 s for a fee.
- Water crossing: a car stalls in water deeper than the wheel radius plus 0.4 m and the engine sends `Stall`.
- Weather: rain cuts grip to 0.7, snow to 0.35 and ice to 0.2, so braking distance grows.
- Multi-vehicle interaction: while the player drives, traffic must avoid the player vehicle by the reaction rules.
- Low gravity: tyre force scales with the local gravity ratio, so grip falls on light bodies.
- Full garage: the 13th purchase is refused with `GARAGE_FULL`.
- Empty tank: the engine stalls and the start key refuses with `NO_FUEL` until fuel is added.

## Requirements

- **FR-001**: Vehicle types and physics profiles. Four ground vehicle types carry distinct physics profiles on top of the avatar vehicle table. Rows: `CITY-DRIVING-R001`, `CITY-DRIVING-R001.1`, `CITY-DRIVING-R001.2`, `CITY-DRIVING-R001.3`, `CITY-DRIVING-R001.4`, `CITY-DRIVING-R001.5`.
- **FR-002**: Vehicle physics. Acceleration, braking, steering, drift and suspension give arcade handling with a realistic feel. Rows: `CITY-DRIVING-R002`, `CITY-DRIVING-R002.1`, `CITY-DRIVING-R002.2`, `CITY-DRIVING-R002.3`, `CITY-DRIVING-R002.4`, `CITY-DRIVING-R002.5`, `CITY-DRIVING-R002.6`, `CITY-DRIVING-R002.7`.
- **FR-003**: Vehicle damage. Collisions dent the body, degrade handling, break parts and make a vehicle inoperable until repaired. Rows: `CITY-DRIVING-R003`, `CITY-DRIVING-R003.1`, `CITY-DRIVING-R003.2`, `CITY-DRIVING-R003.3`, `CITY-DRIVING-R003.4`, `CITY-DRIVING-R003.5`, `CITY-DRIVING-R003.6`, `CITY-DRIVING-R003.7`, `CITY-DRIVING-R003.8`.
- **FR-004**: Vehicle inventory and garage. Players own vehicles in a garage, buy, sell and spawn them. Rows: `CITY-DRIVING-R004`, `CITY-DRIVING-R004.1`, `CITY-DRIVING-R004.2`, `CITY-DRIVING-R004.3`, `CITY-DRIVING-R004.4`, `CITY-DRIVING-R004.5`, `CITY-DRIVING-R004.6`.
- **FR-005**: Traffic behaviour around the player. Traffic vehicles keep lanes and signals, react to the player and stay inside the frame budget. Rows: `CITY-DRIVING-R005`, `CITY-DRIVING-R005.1`, `CITY-DRIVING-R005.2`, `CITY-DRIVING-R005.3`, `CITY-DRIVING-R005.4`, `CITY-DRIVING-R005.5`.
- **FR-006**: Racing mode. Timed races on a route of checkpoints record laps, keep leaderboards and show results. Rows: `CITY-DRIVING-R006`, `CITY-DRIVING-R006.1`, `CITY-DRIVING-R006.2`, `CITY-DRIVING-R006.3`, `CITY-DRIVING-R006.4`, `CITY-DRIVING-R006.5`.
- **FR-007**: Vehicle visuals. Body damage, wheels, exhaust and lamps show the state of the vehicle. Rows: `CITY-DRIVING-R007`, `CITY-DRIVING-R007.1`, `CITY-DRIVING-R007.2`, `CITY-DRIVING-R007.3`, `CITY-DRIVING-R007.4`, `CITY-DRIVING-R007.5`, `CITY-DRIVING-R007.6`, `CITY-DRIVING-R007.7`.
- **FR-008**: Vehicle sound triggers. The vehicle sends engine, tyre, collision and horn parameters to the spatial audio bus. Rows: `CITY-DRIVING-R008`, `CITY-DRIVING-R008.1`, `CITY-DRIVING-R008.2`, `CITY-DRIVING-R008.3`, `CITY-DRIVING-R008.4`, `CITY-DRIVING-R008.5`.
- **FR-009**: Drivetrain, tyres and driver aids. A torque curve, a gearbox and a tyre slip model give grip, weight and slide a believable feel, with aids that the player can switch off. Rows: `CITY-DRIVING-R009.7`, `CITY-DRIVING-R009`, `CITY-DRIVING-R009.1`, `CITY-DRIVING-R009.2`, `CITY-DRIVING-R009.3`, `CITY-DRIVING-R009.4`, `CITY-DRIVING-R009.5`, `CITY-DRIVING-R009.6`.
- **FR-010**: Fuel and range. Vehicles burn fuel by use, show a gauge, refuel at stations and stall when empty. Rows: `CITY-DRIVING-R010`, `CITY-DRIVING-R010.1`, `CITY-DRIVING-R010.2`, `CITY-DRIVING-R010.3`, `CITY-DRIVING-R010.4`, `CITY-DRIVING-R010.5`, `CITY-DRIVING-R010.6`.
- **FR-011**: Engine state is an explicit machine. Rows: `CITY-DRIVING-R011`.
- **FR-012**: Doors and trunk. Doors and the trunk open and close with a state and store items. Rows: `CITY-DRIVING-R012`, `CITY-DRIVING-R012.1`, `CITY-DRIVING-R012.2`, `CITY-DRIVING-R012.3`, `CITY-DRIVING-R012.4`, `CITY-DRIVING-R012.5`.
- **FR-013**: Vehicle interior. The cabin renders, the camera moves inside it and controls and lights respond. Rows: `CITY-DRIVING-R013`, `CITY-DRIVING-R013.1`, `CITY-DRIVING-R013.2`, `CITY-DRIVING-R013.3`, `CITY-DRIVING-R013.4`, `CITY-DRIVING-R013.5`.
- **FR-014**: Locks, theft and hotwire. Vehicles can be locked and stolen by break-in and hotwire, with witnesses and consequences. Rows: `CITY-DRIVING-R014`, `CITY-DRIVING-R014.1`, `CITY-DRIVING-R014.2`, `CITY-DRIVING-R014.3`, `CITY-DRIVING-R014.4`, `CITY-DRIVING-R014.5`, `CITY-DRIVING-R014.6`.
- **FR-015**: Vehicle customization. Paint, decals and accessories change a vehicle and preview before purchase. Rows: `CITY-DRIVING-R015`, `CITY-DRIVING-R015.1`, `CITY-DRIVING-R015.2`, `CITY-DRIVING-R015.3`, `CITY-DRIVING-R015.4`, `CITY-DRIVING-R015.5`.
- **FR-016**: Vehicle radio. Rows: `CITY-DRIVING-R016`.
- **FR-017**: Flip detection and recovery. Rows: `CITY-DRIVING-R017`.
- **FR-018**: Boats. Boats float, steer with a rudder, take throttle, resist water, carry passengers and take collision damage. Rows: `CITY-DRIVING-R018`, `CITY-DRIVING-R018.1`, `CITY-DRIVING-R018.2`, `CITY-DRIVING-R018.3`, `CITY-DRIVING-R018.4`, `CITY-DRIVING-R018.5`, `CITY-DRIVING-R018.6`, `CITY-DRIVING-R018.7`.
- **FR-019**: Helicopters. Helicopters take off, hover, land and yaw by pedals and carry mounted weapons. Rows: `CITY-DRIVING-R019`, `CITY-DRIVING-R019.1`, `CITY-DRIVING-R019.2`, `CITY-DRIVING-R019.3`, `CITY-DRIVING-R019.4`, `CITY-DRIVING-R019.5`, `CITY-DRIVING-R019.6`.
- **FR-020**: Motorcycles. Motorcycles lean in turns, lift the front wheel and fly stunts. Rows: `CITY-DRIVING-R020`, `CITY-DRIVING-R020.1`, `CITY-DRIVING-R020.2`, `CITY-DRIVING-R020.3`, `CITY-DRIVING-R020.4`, `CITY-DRIVING-R020.5`.
- **FR-021**: Emergency vehicles. Police cars, ambulances and fire trucks respond to incidents with sirens, pursuit and roadblocks. Rows: `CITY-DRIVING-R021`, `CITY-DRIVING-R021.1`, `CITY-DRIVING-R021.2`, `CITY-DRIVING-R021.3`, `CITY-DRIVING-R021.4`, `CITY-DRIVING-R021.5`, `CITY-DRIVING-R021.6`, `CITY-DRIVING-R021.7`.
- **FR-022**: A car answers at once and feels heavy, planted and alive. Rows: `CITY-DRIVING-R022`.
- **FR-023**: Cars have the mass, power and torque of real kinds of car, on and off the road. Rows: `CITY-DRIVING-R023`.
- **FR-024**: A car in water floats for a short time, fills, and sinks. Rows: `CITY-DRIVING-R024`.
- **FR-025**: Weather changes the grip of the road, and floods lift cars. Rows: `CITY-DRIVING-R025`.

## Success Criteria

- **SC-001**: 4 ground vehicle types with distinct profiles reach their stated 0 to 100 km/h times within 10% and stop within the stated distances. Rows: `CITY-DRIVING-R001`, `CITY-DRIVING-R001.1`, `CITY-DRIVING-R001.2`, `CITY-DRIVING-R001.3`, `CITY-DRIVING-R001.4`, `CITY-DRIVING-R001.5`, `CITY-DRIVING-R002`, `CITY-DRIVING-R002.1`, `CITY-DRIVING-R002.2`, `CITY-DRIVING-R002.3`, `CITY-DRIVING-R002.4`, `CITY-DRIVING-R002.5`, `CITY-DRIVING-R002.6`, `CITY-DRIVING-R002.7`.
- **SC-002**: A crash damages, degrades and disables a vehicle by the stated formula, and a repair restores it for a cost proportional to damage. Rows: `CITY-DRIVING-R003`, `CITY-DRIVING-R003.1`, `CITY-DRIVING-R003.2`, `CITY-DRIVING-R003.3`, `CITY-DRIVING-R003.4`, `CITY-DRIVING-R003.5`, `CITY-DRIVING-R003.6`, `CITY-DRIVING-R003.7`, `CITY-DRIVING-R003.8`.
- **SC-003**: Traffic holds its lanes, reacts to the player and stays inside the frame budget with 10 vehicles in view. Rows: `CITY-DRIVING-R005`, `CITY-DRIVING-R005.1`, `CITY-DRIVING-R005.2`, `CITY-DRIVING-R005.3`, `CITY-DRIVING-R005.4`, `CITY-DRIVING-R005.5`.
- **SC-004**: A race records lap times to 0.01 s, keeps a top 10 and shows results with an award. Rows: `CITY-DRIVING-R006`, `CITY-DRIVING-R006.1`, `CITY-DRIVING-R006.2`, `CITY-DRIVING-R006.3`, `CITY-DRIVING-R006.4`, `CITY-DRIVING-R006.5`.
- **SC-005**: A vehicle bought, customized, saved and reloaded keeps its id, paint, damage and fuel. Rows: `CITY-DRIVING-R004`, `CITY-DRIVING-R004.1`, `CITY-DRIVING-R004.2`, `CITY-DRIVING-R004.3`, `CITY-DRIVING-R004.4`, `CITY-DRIVING-R004.5`, `CITY-DRIVING-R004.6`, `CITY-DRIVING-R015`, `CITY-DRIVING-R015.1`, `CITY-DRIVING-R015.2`, `CITY-DRIVING-R015.3`, `CITY-DRIVING-R015.4`, `CITY-DRIVING-R015.5`.
- **SC-006**: A break-in, hotwire and witnessed theft raise the wanted level by exactly 1. Rows: `CITY-DRIVING-R014`, `CITY-DRIVING-R014.1`, `CITY-DRIVING-R014.2`, `CITY-DRIVING-R014.3`, `CITY-DRIVING-R014.4`, `CITY-DRIVING-R014.5`, `CITY-DRIVING-R014.6`.

## Assumptions

- The physics are arcade-simplified over a torque curve, a gearbox and a tyre slip model; there is no full multibody simulation.
- Vehicles are procedural meshes from the asset catalog (`CITY-KIT-R001`); no hand-made vehicle model exists. A vehicle has at most 2000 triangles and at most 50 tyre and exhaust particles.
- Wheeled suspension, hulls and flight use the physics of `CITY-AVATAR-R009`, which runs the Jolt engine; this spec supplies the numbers through `VehicleTuning` (`CITY-DRIVING-R009.7`) and does not add a second force model.
- Traffic flow, lanes and signals belong to `CITY-TRAFFIC`; this spec adds only the reaction to the player.
- Money is a local game ledger. Garage purchases, fines and repairs are game commands and never Arbora writes.
- The phone target holds the frame budget with 10 traffic vehicles in view; AI vehicles use a simpler kinematic step than the player vehicle.
- Inventory belongs to `CITY-CRAFT`, crimes and law response to `CITY-COMBAT`, and the online leaderboard to `CITY-ONLINE`.

## Why a new spec

The planet, city, cosmos and avatar specs give vehicles a base physics profile and an occupancy machine, but none own how driving feels or what a vehicle is as a possession. The colonist needs transport, a garage, repair, fuel and recreation. This spec adds the drivetrain, tyres, damage, fuel, garage, customization, theft, racing and the vehicle families, and it folds the earlier per-feature vehicle rows into capabilities with one owner.

## Scope and interfaces

- **Owns**: driving feel (drivetrain, tyres, aids), vehicle types, fuel, damage, repair, flip, garage and ownership, customization, locks and theft, racing, vehicle visuals and sound triggers, doors, trunk, interior, radio state, boats, helicopters, motorcycles and emergency vehicles.
- **Does not own**: the road network, lane flow and signals (`CITY-TRAFFIC`); avatar controls, camera, occupancy and the base vehicle physics (`CITY-AVATAR`); the render pipeline (`CITY-RENDER`); the asset catalog (`CITY-KIT`); audio synthesis (`CITY-AUDIO`); inventory (`CITY-CRAFT`); crimes and law response (`CITY-COMBAT`); online leaderboards (`CITY-ONLINE`).
- **Interfaces**: `vehicle.step` of the avatar calls `stepDriving`; the occupancy machine of `CITY-AVATAR-R005` owns enter, exit and wreck; mounted weapons call the fire pipeline of `CITY-COMBAT-R011.1`.
