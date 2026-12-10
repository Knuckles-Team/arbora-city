# CITY-UNIVERSE — The ecosystem as a universe: machines, tenants and packs as stars, planets and moons

Owner: arbora-city. Cross-repo IDs: `ARBORA-OPS-R961` (machines), `ARBORA-OPS-R964` (tenant graphs), `ARBORA-OPS-R965` (module counts), `ARBORA-OPS-R963` (machine capacity and site), `ARBORA-FLEET-R088` (tenant registry), `ARBORA-FLEET-R090` (connector classes), `ARBORA-OPS-R020.6.7` (packs), `ARBORA-OPS-R020.4` (drift), `ARBORA-OPS-R960` (observer events).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City universe view
Part: city.universe — Universe
Depends-on: CITY-MAPPING-R001, CITY-SOURCE-R001, ARBORA-OPS-R961, ARBORA-OPS-R963, ARBORA-OPS-R964, ARBORA-OPS-R965

## Outcome

The universe is the ecosystem shown at the scale above the city. A machine is a star, a tenant graph is a planet, an installed connector pack is a moon, and a planet's city is reached by descending into it. Every form is chosen from an ontology class, an Arbora operation or an event stream. Forms with no honest source are scenery, and the legend says so.

## User Scenarios & Testing

### User Story 1 - An operator reads fleet capacity at a glance (Priority: P1)

An operator opens the universe and sees which machines carry the load, which are stale and which are being drained.

**Acceptance Scenarios**:

1. **Given** a machine with 4 accelerator parts, **When** the universe loads, **Then** it is a class B star with a ring of 4 segments.
2. **Given** a machine whose newest observation is 11 minutes old, **When** the universe loads, **Then** its star is dim with a grey halo.

### User Story 2 - An operator reads tenant health as an orbit (Priority: P1)

An operator sees which tenants sit in the habitable zone and which drift out.

**Acceptance Scenarios**:

1. **Given** a tenant with 5 of 10 connectors unhealthy, **When** the universe loads, **Then** its planet orbits at radius 88, outside the zone.
2. **Given** that tenant recovers, **When** health returns to 0.9, **Then** the planet moves back to radius 40 at 5 units per second.

### User Story 3 - A viewer descends into a tenant's city (Priority: P2)

A viewer selects a star, then a planet, then a served surface, and lands in that tenant's city.

**Acceptance Scenarios**:

1. **Given** the Galaxy state, **When** the viewer selects a planet directly, **Then** the machine refuses `ILLEGAL_DESCENT`.

### Edge Cases

- A machine with unknown capacity is a class-U star and never a guessed class.
- A refused tenant read removes planets and keeps stars; the legend names the gap.
- A pack count above 12 draws a labelled belt, not 13 moons.

## Requirements

- **FR-001**: The universe is one pure projection of Arbora facts. Rows: `CITY-UNIVERSE-R001.1`, `CITY-UNIVERSE-R001.2`, `CITY-UNIVERSE-R001.3`.
- **FR-002**: Machines are stars with class, brightness, phase and temperature, grouped into systems. Rows: `CITY-UNIVERSE-R002.1`, `CITY-UNIVERSE-R002.2`, `CITY-UNIVERSE-R002.3`, `CITY-UNIVERSE-R002.4`, `CITY-UNIVERSE-R002.5`.
- **FR-003**: Tenants are planets with a seed, size, biomes, moons and a health orbit. Rows: `CITY-UNIVERSE-R003.1`, `CITY-UNIVERSE-R003.2`, `CITY-UNIVERSE-R003.3`, `CITY-UNIVERSE-R003.4`, `CITY-UNIVERSE-R003.5`, `CITY-UNIVERSE-R003.6`.
- **FR-004**: Pipelines, ingestion, capacity and provisioning are megastructures. Rows: `CITY-UNIVERSE-R004.1`, `CITY-UNIVERSE-R004.2`, `CITY-UNIVERSE-R004.3`, `CITY-UNIVERSE-R004.4`.
- **FR-005**: Descent is explicit and scenery is marked. Rows: `CITY-UNIVERSE-R005.1`, `CITY-UNIVERSE-R005.2`.

## Success Criteria

- **SC-001**: One snapshot and one event log give one scene graph, byte for byte. Rows: `CITY-UNIVERSE-R001.3`.
- **SC-002**: Zero connector names appear in `src/engine/universe/`. Rows: `CITY-UNIVERSE-R001.3`.
- **SC-003**: Every scenery form is listed in the legend as scenery. Rows: `CITY-UNIVERSE-R005.2`.
- **SC-004**: The planet seed equals the first 8 bytes of the SHA-256 of the tenant IRI. Rows: `CITY-UNIVERSE-R003.1`.

## Assumptions

- Arbora serves the reads of `contracts/arbora-reads.md`; each row cites the arbora row that serves its read, and a form degrades to its stated unknown state when a read is refused.
- The kit family catalogue (`CITY-KIT`) owns the star, planet and moon models; this spec names their keys only.

## Why a new spec

`CITY-MAPPING` places connectors in a city. It has no scale above the city. This spec owns the machine, tenant and pack forms above it and the descent into a city, and leaves the ships between them to `CITY-VOYAGE`.

## Scope and interfaces

Owned: the star, system, planet, moon and megastructure forms, their rules, the descent machine and the universe scenery. Not owned: the reads and events (arbora, medulla), the city inside a planet (`CITY-WORLD`), the models (`CITY-KIT`), the camera (`CITY-RENDER`), ships and routes (`CITY-VOYAGE`).
