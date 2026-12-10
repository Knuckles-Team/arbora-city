# CITY-WARP — Interstellar travel: warp drive, fuel, gates, wormholes and the warp visuals

**Owner:** arbora-city. Owns faster-than-light travel between systems (drive, fuel, warp gates, player-built jump gates, natural wormholes) and the star field distortion, tunnel, Doppler and audio presentation of warp. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Interstellar travel and warp presentation for Arbora City
Part: city.game — Open-ended game
Depends-on: CITY-RENDER-R001, CITY-PERF-R006, CITY-COSMOS-R013, CITY-AUDIO-R001, CITY-MULTISCALE-R003, CITY-SHIPBUILD-R009, CITY-EXPLORE-R002

## Outcome

A player plots a jump to a neighbouring system, spools the drive, and travels at warp 10, 100 or 1000, watching the star field turn from points into streaks and then a tunnel, with Doppler-shifted engine audio, and arrives without a hard cut. Jumps cost fuel by distance, mass and factor, and take game time by distance over factor. Fixed warp gates, player-built jump gates and rare natural wormholes offer other ways between systems. The effects are a post-process pass that the player can switch off and that stays inside a mobile budget. This is play content: interstellar travel here is a game mechanic, while the live platform layer is shown by CITY-VOYAGE.

## User Scenarios & Testing

### User Story 1 - See the warp factor (Priority: P1)

As warp speed rises the star field changes from static points to streaks to a tunnel, and each factor has a distinct look.

**Acceptance Scenarios**:

1. **Given** warp 1x, **When** the player looks around, **Then** the stars are static points with no streak.
2. **Given** warp 10x, **When** the player looks forward, **Then** stars are streaks of 2 to 5 px with a subtle blue tint ahead.
3. **Given** warp 100x, **When** the player looks forward, **Then** streaks of 50 to 200 px converge on the travel direction, stars ahead are blue and stars behind red-shifted.
4. **Given** warp 1000x, **When** the player looks forward, **Then** the streaks converge to one bright point in a black void with a slow screen ripple.
5. **Given** the ship rotates during warp, **When** it changes heading, **Then** the convergence point follows within 100 ms.

### User Story 2 - Enter, leave and control warp comfortably (Priority: P2)

Entering and leaving warp is smooth, with matching audio, and the player can switch the effects off.

**Acceptance Scenarios**:

1. **Given** the ship in normal space, **When** the player starts a jump, **Then** a 3 s transition builds the streaks, the blue shift and the roar together.
2. **Given** full warp, **When** the ship decelerates, **Then** a 3 s transition returns the stars to points and the audio to ambient.
3. **Given** the effects are switched off, **When** the ship travels at warp, **Then** the star field stays static, the journey still advances and GPU time is 10% to 15% lower.
4. **Given** the ship exits warp near a planet, **When** the transition ends, **Then** the planet appears without a pop and the camera moves to the orbital view.

### User Story 3 - Travel between systems (Priority: P1)

The player jumps along links to neighbouring systems, pays fuel, and may use gates or wormholes.

**Acceptance Scenarios**:

1. **Given** a link 5 ly long and a ship at warp 100, **When** the player jumps, **Then** the trip takes 18.26 game days and costs the quoted fuel.
2. **Given** a ship below the atmosphere top, **When** the player tries to jump, **Then** the jump is refused with `WARP_IN_ATMOSPHERE`.
3. **Given** a paired warp gate, **When** a ship within 5 km uses it, **Then** it arrives at the far gate after 60 s at no fuel cost.
4. **Given** two player-built gates 8 ly apart, **When** both are online, **Then** ships may pass between them one per 30 s.
5. **Given** a detected wormhole, **When** a ship enters it, **Then** it arrives at the far mouth after 120 s and may take 10% hull damage with 5% chance.

### Edge Cases

- A jump aborted mid-transition reverses the effects at once from their current value.
- Near a star cluster the lensing of up to 5 stars stacks; more are ignored.
- A jump started below the atmosphere top is refused; a jump within 10 body radii glitches the screen for 0.5 s and aborts.
- Near a black hole the streaks curve around it.
- An empty tank refuses a jump with `OUT_OF_FUEL`.
- A collapsing wormhole lets a ship inside finish its transit.

## Requirements

- **FR-001**: Visual progression from static points to tunnel at warp 1, 10, 100 and 1000. Rows: `CITY-WARP-R001`, `CITY-WARP-R001.1`–`CITY-WARP-R001.4`.
- **FR-002**: Heading, factor, lensing and exit change the star field smoothly. Rows: `CITY-WARP-R002`, `CITY-WARP-R002.1`–`CITY-WARP-R002.4`.
- **FR-003**: A player toggle for the effects. Rows: `CITY-WARP-R003`, `CITY-WARP-R003.1`–`CITY-WARP-R003.4`.
- **FR-004**: Smooth enter and leave transitions, reversible on abort. Rows: `CITY-WARP-R004`, `CITY-WARP-R004.1`–`CITY-WARP-R004.4`.
- **FR-005**: Warp audio with Doppler pitch and ramps. Rows: `CITY-WARP-R005`, `CITY-WARP-R005.1`–`CITY-WARP-R005.4`.
- **FR-006**: A mobile-budget post-process pass. Rows: `CITY-WARP-R006`, `CITY-WARP-R006.1`–`CITY-WARP-R006.2`.
- **FR-007**: Faster-than-light travel along links with time, fuel, a drive machine and refusals. Rows: `CITY-WARP-R007`, `CITY-WARP-R007.1`–`CITY-WARP-R007.5`.
- **FR-008**: Fuel consumption, refuelling and alternative fuels. Rows: `CITY-WARP-R008`, `CITY-WARP-R008.1`–`CITY-WARP-R008.4`.
- **FR-009**: Fixed warp gates. Rows: `CITY-WARP-R009`, `CITY-WARP-R009.1`–`CITY-WARP-R009.3`.
- **FR-010**: Player-built jump gates. Rows: `CITY-WARP-R010`, `CITY-WARP-R010.1`–`CITY-WARP-R010.4`.
- **FR-011**: Natural wormholes. Rows: `CITY-WARP-R011`, `CITY-WARP-R011.1`–`CITY-WARP-R011.4`.
- **FR-012**: Everything wired and proven in the served page. Rows: `CITY-WARP-R012`, `CITY-WARP-R012.1`–`CITY-WARP-R012.2`.

## Success Criteria

- **SC-001**: The star field shows a distinct look at each of the 4 warp factors with smooth transitions. Rows: `CITY-WARP-R001.1`–`CITY-WARP-R001.4`, `CITY-WARP-R004.1`–`CITY-WARP-R004.4`.
- **SC-002**: Warp audio matches visual intensity with Doppler shift and ramps. Rows: `CITY-WARP-R005.1`–`CITY-WARP-R005.4`.
- **SC-003**: The effects are optional and stay inside the mobile budget. Rows: `CITY-WARP-R003.1`–`CITY-WARP-R003.4`, `CITY-WARP-R006.1`–`CITY-WARP-R006.2`.
- **SC-004**: A 5 ly jump at warp 100 takes 18.26 days and costs 100 fuel units for a 100 t ship. Rows: `CITY-WARP-R007.2`–`CITY-WARP-R007.3`.
- **SC-005**: Gates, jump gates and wormholes each carry a ship between systems under their stated rules. Rows: `CITY-WARP-R009.2`, `CITY-WARP-R010.1`, `CITY-WARP-R011.4`.

## Assumptions

- Warp effects use one full-screen post-process pass, not a separate scene pass.
- Gravitational lensing is a simplified ray-bending shader, not general relativity.
- Doppler audio pitch-shifts the ambient bed; it does no spectral analysis.
- The journey clock advances by game days for interstellar travel; colonies keep simulating at their aggregate rate during a jump.
- Gates, jump gates and wormholes are play content. The live platform layer (runs as ships, routes as gates) belongs to CITY-VOYAGE and shows only live facts.
- The warp factor choices are 1, 10, 100 and 1000, capped by the ship `maxWarp`.

## Why a new spec

The vision calls for a continuous universe. Without this spec, travel between stars is a hard cut and nothing says what a jump costs, how long it takes, or which ways between systems exist. This spec adds the drive, fuel, gates and wormholes with their rules and the star field effects that make travel visible.

## Scope and interfaces

- Owns the drive machine, link model, jump time and fuel cost, refusals and fuel types.
- Owns warp gates, player-built jump gates and natural wormholes.
- Owns the warp post-process pass, the toggle, the transitions and the warp audio.
- Does not own in-system flight, time compression within a system or launch (CITY-MULTISCALE).
- Does not own system links and the catalog (CITY-COSMOS-R013).
- Does not own ship stats (CITY-SHIPBUILD-R009.8) or scan strength (CITY-EXPLORE).
- Does not own the live platform projection of runs (CITY-VOYAGE).
