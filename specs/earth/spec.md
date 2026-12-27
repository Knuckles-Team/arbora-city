# CITY-EARTH — Earth mode: the planet through the served world model

Earth mode is the same window as the city, pointed at the planet: the globe shows what the platform knows about the world, served by arbora's `world.*` family (`ARBORA-WORLD-R001`..`ARBORA-WORLD-R008`) over the `geospatial-v1` world model (`MEDULLA-GEOSPATIAL-R001`). One shared envelope contract serves every renderer (locked D1): browser, terminal, desktop and city embed answer from the same shapes.

Owner: arbora-city. Cross-repo IDs: `ARBORA-WORLD-R001`, `ARBORA-WORLD-R002`, `ARBORA-WORLD-R003`, `ARBORA-WORLD-R004`, `ARBORA-WORLD-R005`, `ARBORA-WORLD-R006`, `ARBORA-WORLD-R007`, `ARBORA-WORLD-R008`, `MEDULLA-GEOSPATIAL-R001`.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Earth mode data source and globe math
Part: city.earth — Earth mode
Depends-on: ARBORA-WORLD-R001, ARBORA-WORLD-R002, ARBORA-WORLD-R003, ARBORA-WORLD-R004, ARBORA-WORLD-R005, ARBORA-WORLD-R006, ARBORA-WORLD-R008

## Outcome

The globe shows what the platform knows about the planet, and nothing the platform does not report. Every marker on the globe comes from one of the six served envelopes — a box read, a radius read, one asset's track, a time window, the layer census, one entity's resolution. Earth mode starts no work of its own: the reads run in arbora, and the globe shows them. A host without the served world family shows the refusal; earth mode never draws a fact the platform did not report.

## User Scenarios & Testing

### User Story 1 - The globe is the envelope, unchanged (Priority: P1)

An operator watches the globe to see the world as the platform sees it. A marker that no served envelope reported would mislead them.

**Acceptance Scenarios**:

1. **Given** a served `world.bbox` envelope, **When** the globe renders, **Then** every marker sits at the envelope's coordinates with the envelope's class, name and time, and nothing else is drawn.
2. **Given** a served `world.layers.rollup` envelope, **When** the legend builds, **Then** it lists exactly the census's classes with their counts — the twenty `geospatial-v1` classes, no more.

### User Story 2 - A failed read degrades honestly (Priority: P1)

An operator must know when the globe is stale or refused. A failure must never swap in invented data.

**Acceptance Scenarios**:

1. **Given** a refused read, **When** the globe renders, **Then** the refusal's own reason shows on the globe's surface and no marker is drawn.
2. **Given** a demo host, or an arbora that does not serve the world family, **When** the globe renders, **Then** the read refuses with its named reason and no marker is drawn.

### User Story 3 - The box guard names its limitation (Priority: P2)

An operator asks for a box that crosses the antimeridian.

**Acceptance Scenarios**:

1. **Given** a box whose west exceeds its east, **When** the globe math guards it, **Then** the refusal names the antimeridian limitation and no projection is computed.

### User Story 4 - The real world draws over the globe (Priority: P2)

An operator turns on the real-world layer of the earth view and places a served track on it.

**Acceptance Scenarios**:

1. **Given** a licensed tile source, **When** the earth view draws the tileset layer, **Then** the geometry draws over the globe with its attribution row, and a source without one refuses.
2. **Given** a body-fixed point, **When** the bridge converts it, **Then** the WGS84 coordinates name the same place within 1 mm and the round trip holds.

### Edge Cases

- A box whose west exceeds its east refuses; the antimeridian limitation is named in the refusal and no projection runs.
- An item without coordinates drops from the globe; it is never placed at a default position.
- An empty envelope yields empty render data, never a placeholder.
- A refused read renders the served refusal's own reason; invented data never swaps in.
- A version-drifted, missing-echo or non-string `estimateKind` envelope refuses at the seam with a named path.
- A demo host has no world data: every world read refuses `WORLD_NOT_SERVED`.
- An arbora without the world family refuses `UNKNOWN_OP` with its named reason.
- A tile source without an attribution row refuses `TILE_ATTRIBUTION_MISSING`; a tile that fails to load draws nothing.
- A geodetic round trip stays within 1 mm at the equator, the pole and a mid-latitude point.

## Requirements

- **FR-001**: Earth mode is a renderer: it reads the planet only through the `CitySource` contract, validated against the served envelopes, holds no world data of its own and no network code. Rows: `CITY-EARTH-R001`, `CITY-EARTH-R001.1`, `CITY-EARTH-R001.2`.
- **FR-002**: The globe math is pure: box guard, projections, layer grouping, freshness order, item normalization. Rows: `CITY-EARTH-R002`.
- **FR-003**: The globe renders what the envelopes report — markers, tracks, pulses, labels and the census legend — and nothing else. Rows: `CITY-EARTH-R003`.
- **FR-004**: A failed or refused read degrades honestly and never fabricates. Rows: `CITY-EARTH-R004`.
- **FR-005**: The globe never renders a person: people are not a query type, and the census is the `geospatial-v1` classes only. Rows: `CITY-EARTH-R005`.
- **FR-006**: The real-world tileset layer draws over an injected, attributed tile source, and the geodetic bridge is pure pinned math. Rows: `CITY-EARTH-R006`, `CITY-EARTH-R007`.

## Success Criteria

- **SC-001**: Every row has a passing bound test at the merged head. Rows: `CITY-EARTH-R001`..`CITY-EARTH-R005`.
- **SC-002**: The engine bundle holds no fetch, no socket and no Arbora URL: the earth module graph is pure plus the source seam. Rows: `CITY-EARTH-R001`, `CITY-EARTH-R002`.
- **SC-003**: No tile byte and no world fact is held by the engine: the tile layer rides the injected transport and the bridge is pure math. Rows: `CITY-EARTH-R006`, `CITY-EARTH-R007`.

## Assumptions

- A-1: arbora serves the six `world.*` operations (`ARBORA-WORLD-R001`..`R008`) with the envelope shapes fixed in `arbora/api/ops/world.py`. Status: open. The operations exist only in arbora pull request #1239, which has not landed; `CITY-EARTH-R001.1` waits for it, and until it lands an Arbora world read refuses `UNKNOWN_OP`.
- A-2: the world envelope types reach this package as types generated from arbora's served contract through scion-sdk, and the local schemas of `CITY-EARTH-R001.2` retire when they do. Status: decided D-1. Decision: the world vocabulary is medulla's, the `world.*` envelope is arbora's served contract, and clients consume generated types (owner decision of 2026-12-09); until the generated types exist, `CITY-EARTH-R001.2` validates the served shape at the seam.
- A-3: the city mode stays the default view; earth mode is a mode of the same window, not a replacement. Status: decided D-2. Decision: earth mode is a renderer over the city source, not a second product.

## Why a new spec

Earth mode renders a different vocabulary (`geospatial-v1`, not `worldview-v1`) with its own globe math and degradation rules, so it keeps its own spec. Its data arrives through the one `CitySource` contract (`CITY-SOURCE`), never through a second source contract.

## Scope and interfaces

Owned: the world reads on the `CitySource` contract, the seam schemas, the pure globe math and the envelope-to-globe rendering data. Contracts: the served `world.*` envelopes (arbora), the `geospatial-v1` vocabulary (medulla). Non-goals: any world data of its own (no seed table, no synthetic facts), any network code in the engine, any Cesium or three.js globe implementation (the host owns the renderer), any person or movement-tracking concept.
