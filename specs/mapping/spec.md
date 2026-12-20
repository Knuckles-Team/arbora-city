# CITY-MAPPING — The ecosystem mapping catalog: classes, roles and streams to city forms

The [game vision](../VISION.md) applies platform mapping to the optional Arbora projection. The host attaches it through CITY-SOURCE. Base geography and gameplay entities come from the seed and the game save.

Owner: arbora-city. Cross-repo IDs: `ARBORA-FLEET-R088` (tenant registry), `ARBORA-FLEET-R090` (connector classes), `ARBORA-OPS-R960` (observer events), `ARBORA-OPS-R961` (machines), `ARBORA-OPS-R916.1` (tool calls).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City mapping catalog
Part: city.source — Source contract
Part: city.mapping — Ecosystem mapping catalog
Depends-on: ARBORA-FLEET-R090, ARBORA-OPS-R960, ARBORA-OPS-R961

## Outcome

Every platform capability and every connector has one city form chosen from its ontology classes, declared business capability or event stream. No engine code names a connector. A capability with no honest analogy is marked as scenery, so a viewer can tell signal from decoration.

## User Scenarios & Testing

### User Story 1 - An operator reads platform activity as city life (Priority: P1)

An operator learns the encoding once and then reads admission, runs, tool calls, alerts and releases at a glance.

**Acceptance Scenarios**:

1. **Given** a firing alert on a monitored connector, **When** the event arrives, **Then** a fire starts at that connector's building and a truck leaves the fire station.
2. **Given** a release gate in state `running`, **When** the operator looks at the river, **Then** the drawbridge is raised.

### User Story 2 - A new connector finds its district without code (Priority: P1)

A connector author ships a connector with ontology classes. The city places it by those classes, with no change to the engine.

**Acceptance Scenarios**:

1. **Given** a connector whose classes subclass `core:Credential`, **When** it joins the fleet, **Then** its building is a treasury.
2. **Given** a connector with no anchor class, **When** it joins the fleet, **Then** it stands on a generic lot labelled `Unmapped: no role class`.

### User Story 3 - A tenant adjusts the mapping (Priority: P2)

A tenant administrator overrides one role's form through the Arbora registry.

**Acceptance Scenarios**:

1. **Given** a tenant entry for `library` with form `building.university`, **When** the city loads, **Then** library connectors show the university form.

### Edge Cases

- A connector whose closure matches two roles equally goes to the higher priority, then to the lower key.
- A tenant entry for an unknown form is refused and the default stands.
- An event kind with no catalog entry adds a feed line and no city effect.

## Requirements

- **FR-001**: One catalog file maps classes, capabilities and streams to forms, with tenant overrides. Rows: `CITY-MAPPING-R001.1`, `CITY-MAPPING-R001.2`.
- **FR-002**: A connector's role derives from its declared capabilities and superclass closure, never its name. Rows: `CITY-MAPPING-R001.3`, `CITY-MAPPING-R001.4`.
- **FR-003**: Each platform capability has a named driver and encoding, including universe events and news. Rows: `CITY-MAPPING-R002`, `CITY-MAPPING-R002.27` to `CITY-MAPPING-R002.31`.
- **FR-004**: Each role names its form, anchors and priority. Rows: `CITY-MAPPING-R003`.
- **FR-005**: A coverage manifest derives from the catalog, and the sandbox stack must stand one building per role. Rows: `CITY-MAPPING-R004.1`, `CITY-MAPPING-R004.2`, `CITY-MAPPING-R004.3`.
- **FR-006**: Entity text embeds to a deterministic 2D point and snaps to lots, so that every lot holds exactly one entity and the total squared displacement is minimised. Rows: `CITY-MAPPING-R005.1`, `CITY-MAPPING-R005.2`, `CITY-MAPPING-R005.3`, `CITY-MAPPING-R005.4`.

## Success Criteria

- **SC-001**: Every fleet connector in the fixture resolves to the role in `data-model.md`. Rows: `CITY-MAPPING-R001.3`.
- **SC-002**: Zero connector names appear in `src/engine/`. Rows: `CITY-MAPPING-R001.4`.
- **SC-003**: Every scenery form is listed in the legend as scenery. Rows: `CITY-MAPPING-R002.26`.
- **SC-004**: 35 of 35 roles resolve on the sandbox stack. Rows: `CITY-MAPPING-R004.3`.
- **SC-005**: Small placements meet the brute-force optimum within 1e-9, and 10,000 entities place on a 100×100 lot grid within 30 s on one core. Rows: `CITY-MAPPING-R005.2`, `CITY-MAPPING-R005.3`.

## Assumptions

- Connectors declare classes in their content packs; `ARBORA-FLEET-R090` serves each connector's classes, closure and capabilities.
- Connectors without anchor classes gain them through the connector rows listed in `data-model.md`.

## Why a new spec

Overstory's `OVERSTORY-CITY-R035` describes a mapping registry but keys it partly on server names and covers few capabilities. This spec owns the catalog, the role derivation rule and every capability and role analogy. The supersede table in the `CITY-PACKAGE` plan maps `R035` and `R037` here.

## Scope and interfaces

Owned: the catalog, its schema, tenant merge, role derivation, the no-name rule, each capability form and each role. Not owned: the reads and events (arbora, medulla), the connector classes (each connector), the kit families (`CITY-KIT`).
