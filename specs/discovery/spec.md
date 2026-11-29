# CITY-DISCOVERY — Exploration, mining, refining and anomalies

Owner: arbora-city. Cross-repo IDs: `ARBORA-FLEET-R013` and `ARBORA-FLEET-R031` (`find`), `ARBORA-OPS-R954` (`skills.find`), `ARBORA-OPS-R020.3.1.2`, `ARBORA-OPS-R020.4`, `ARBORA-OPS-R020.6.2`, `ARBORA-OPS-R020.6.7` and `ARBORA-OPS-R020.6.8` (ingestion), `ARBORA-OPS-R042.4` (screening refusals), `ARBORA-FLEET-R082.1` (connector status), `ARBORA-OPS-R960` (observer events), `ARBORA-HOST-R005.2.3.2` (submissions), `MEDULLA-TYPED-PACKS-R710` and `MEDULLA-TYPED-PACKS-R806` (drift and quarantine), `MEDULLA-INGEST-WORKER-R003.10` and `MEDULLA-INGEST-WORKER-R003.11` (document quarantine).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City discovery
Depends-on: CITY-MAPPING-R002.3, CITY-SOURCE-R004, ARBORA-OPS-R020.6.2, ARBORA-OPS-R020.4

## Outcome

An operator sees how much of the knowledge graph has been read, which sources are being harvested, what the refinery has turned into graph facts, and what the platform has set aside or found broken. Searching and graph reading light the city; unread parts stay dark. Harvests have yield and age. Quarantine, drift and refusals stay visible until resolved. Decoration that carries no data is marked as scenery.

## User Scenarios & Testing

### User Story 1 - An operator reads discovery and ingestion at a glance (Priority: P1)

An operator wants to know what has been explored, what is being harvested and what is wrong, without opening three consoles.

**Acceptance Scenarios**:

1. **Given** a source whose last job finished 2 h ago, **When** the operator looks at its bay, **Then** the lamp reads `aging`.
2. **Given** an open drift record on a source, **When** the operator looks at the bay's road, **Then** a crack shows with the drift class.
3. **Given** a search that matched 3 buildings, **When** it runs, **Then** a beam from the library lights those 3 for 1.8 s.

### User Story 2 - Decoration never passes for data (Priority: P2)

A visitor must be able to tell a survey marker that means something from one that does not.

**Acceptance Scenarios**:

1. **Given** the survey map, **When** the visitor clicks a wisp of fog decor, **Then** nothing is selected and the legend names it scenery.

### Edge Cases

- A refused or failed query lights nothing.
- A job state or drift class the catalog does not know shows its label `unmapped job state` or `unranked`, never a guess.
- No anomaly can be hidden by a setting.
- A quarantine or screening code is shown verbatim and no payload is ever shown.

## Requirements

- **FR-001**: Fog, searchlights, survey lamps, class flags and impact ripples follow reads. Rows: `CITY-DISCOVERY-R001.1`, `CITY-DISCOVERY-R001.2`, `CITY-DISCOVERY-R001.3`, `CITY-DISCOVERY-R001.4`, `CITY-DISCOVERY-R001.5`.
- **FR-002**: Sources are bays; syncs are harvests with yield, age and failure causes. Rows: `CITY-DISCOVERY-R002.1`, `CITY-DISCOVERY-R002.2`, `CITY-DISCOVERY-R002.3`, `CITY-DISCOVERY-R002.4`.
- **FR-003**: Packs are refinery units; jobs have phases; commits are pallets. Rows: `CITY-DISCOVERY-R003.1`, `CITY-DISCOVERY-R003.2`, `CITY-DISCOVERY-R003.3`, `CITY-DISCOVERY-R003.4`.
- **FR-004**: Drift, quarantine, screening and connector status are anomalies. Rows: `CITY-DISCOVERY-R004.1`, `CITY-DISCOVERY-R004.2`, `CITY-DISCOVERY-R004.3`, `CITY-DISCOVERY-R004.4`, `CITY-DISCOVERY-R004.5`.
- **FR-005**: Anomalies are listed and decoration is scenery. Rows: `CITY-DISCOVERY-R005`, `CITY-DISCOVERY-R006`.

## Success Criteria

- **SC-001**: Zero classes light without an `ok` query event. Rows: `CITY-DISCOVERY-R001.1`.
- **SC-002**: Every served ingest source has one bay or is counted in `+N sources`. Rows: `CITY-DISCOVERY-R002.1`.
- **SC-003**: Zero payloads appear in any tag. Rows: `CITY-DISCOVERY-R002.4`, `CITY-DISCOVERY-R004.2`.
- **SC-004**: Every open anomaly is listed with screen-reader text. Rows: `CITY-DISCOVERY-R005`.
- **SC-005**: Every decoration is listed in the legend as scenery. Rows: `CITY-DISCOVERY-R006`.

## Assumptions

- `ARBORA-OPS-R020.6.2` serves the source list and status; `ARBORA-OPS-R020.4` serves drift records.
- Open points stay marked `[NEEDS CLARIFICATION]` in the rows: the `find` event, the node owner field, the sync interval, the job state vocabulary, a submission list read, the drift class vocabulary, a document quarantine read and the connector desired-status read.

## Why a new spec

Search: `git grep -n "ingest\|drift\|quarantine\|explor" -- specs`. `CITY-MAPPING-R002.3` draws the ingest cargo rail and `CITY-MAPPING-R002.10` alerts; `CITY-VOYAGE` owns admission refusals as turned-away calls. No spec owns discovery as a whole: what was read, what each source yields, what the refinery makes and what was set aside. This spec owns those forms and extends the rail and the plaza without redrawing them.

## Scope and interfaces

Owned: the fog and survey forms, source bays, harvest and refinery forms, anomaly forms and the anomaly list. Not owned: the reads (arbora), drift and quarantine decisions (medulla), connector declarations (each connector), writes and approvals (`CITY-CONTROL`).
