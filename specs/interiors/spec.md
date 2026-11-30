# CITY-INTERIORS — Interiors: a modular kit, templates per landmark, live data props and cutaway look rules

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City interiors
Depends-on: CITY-KIT-R002, CITY-KIT-R004, CITY-SOURCE-R002, CITY-AVATAR-R001

## Outcome

Every enterable landmark has a furnished, cutaway interior built from one modular kit, with checkable look rules, deterministic generation and live data on its props.

## User Scenarios & Testing

### User Story 1 - An operator steps inside a landmark (Priority: P1)

An operator enters the Medulla Hall of Records and sees a furnished cutaway interior with labelled rooms and live data on its props.

**Acceptance Scenarios**:

1. **Given** the city is loaded with seven core landmarks, **When** the operator selects Medulla and enters, **Then** the fade runs and a cutaway interior shows the catalog desk, graph table, study bays, document shelves, vector drawers, media cabinets, time-series gallery and evidence/provenance alcove — each room labelled.
2. **Given** 3 memory events have been written, **When** the operator looks at the graph table display, **Then** the display shows 3 items matching the live data from Arbora.

### User Story 2 - Interior props show live data (Priority: P2)

Interior props display real Arbora data — memory counts, run counts, credential counts — in rooms where that data makes sense.

**Acceptance Scenarios**:

1. **Given** the Meristem workshop, **When** the operator looks at the run status board, **Then** it shows the number of currently running containers.
2. **Given** a failed data read, **When** the operator looks at the same board, **Then** the board shows an empty state, not an error message.

### User Story 3 - Cutaway look rules are met (Priority: P1)

Every interior passes the checkable rules: walls are cut, furniture doesn't overlap, clear paths exist, the sign matches the form label.

**Acceptance Scenarios**:

1. **Given** any landmark interior, **When** the cutaway renderer runs, **Then** facing walls are cut at 1.0 m, density is ≥ 1 piece per 4 m², no two pieces overlap, every door reaches every room centre with 0.9 m clearance and the sign text equals the form label.

### User Story 4 - Multiple floors stack deterministically (Priority: P2)

A tall building shows 1 to 3 floors, each a copy of the ground floor with different prop values (higher floors have fewer props active). The same building and seed give the same interior.

**Acceptance Scenarios**:

1. **Given** a 3-storey building, **When** the operator enters the top floor, **Then** the interior shows the same room layout as the ground floor but with fewer active props.
2. **Given** the same building and seed, **When** the interior is generated twice, **Then** it is identical.

## Requirements

- **FR-001**: One modular kit of interior pieces on the 1 m grid, used by all templates. Rows: `CITY-INTERIORS-R001`.
- **FR-002**: Templates per landmark form — room definitions, furniture, sockets and live data bindings. Rows: `CITY-INTERIORS-R002`, `CITY-INTERIORS-R003`, `CITY-INTERIORS-R004`, `CITY-INTERIORS-R005`, `CITY-INTERIORS-R006`, `CITY-INTERIORS-R007`.
- **FR-003**: The cutaway look as a set of checkable rules (density, overlap, walkway, sign, material). Rows: `CITY-INTERIORS-R008`, `CITY-INTERIORS-R009`, `CITY-INTERIORS-R010`.
- **FR-004**: Deterministic generation with multi-floor stacking. Rows: `CITY-INTERIORS-R011`, `CITY-INTERIORS-R012`.
- **FR-005**: Interior navigation over rooms, doors and stairs with exit. Rows: `CITY-INTERIORS-R013`.
- **FR-006**: Interior props show live data with empty states. Rows: `CITY-INTERIORS-R014`.
- **FR-007**: Interior entry is an explicit state machine. Rows: `CITY-INTERIORS-R015`.
- **FR-008**: Connector district interiors use the connector recipe system. Rows: `CITY-INTERIORS-R016`, `CITY-INTERIORS-R017`, `CITY-INTERIORS-R018`.
- **FR-009**: Every interior passes the density, overlap and walkway checks. Rows: `CITY-INTERIORS-R009` (SC-001).

## Success Criteria

- **SC-001**: Every template passes the density (≥ 1 per 4 m²), overlap (none) and walkway (0.9 m clearance) checks. Rows: `CITY-INTERIORS-R009`.
- **SC-002**: Every landmark's interior has ≥ 3 rooms and ≥ 5 furniture families. Rows: `CITY-INTERIORS-R002` through `R007`.
- **SC-003**: The same building and seed always give the same interior, across floors. Rows: `CITY-INTERIORS-R012`.

## Assumptions

- The 7 core landmarks are fixed and known at spec time.
- Connector interiors are simpler: one reception room plus capability-specific rooms.
- The cutaway renderer is part of the 3D renderer (`render3d`), not a separate engine.

## Why a new spec

Overstory's `OVERSTORY-CITY-R019` and `R058` name enterable buildings but state no kit or look rule. This spec owns them; the supersede table maps those rows here. The original spec had only 4 requirements — a skeleton. The actual interior design (36 room rows across 7 landmarks and 7 connector recipe families) lives in the world spec's `ecosystem-districts.md`. This spec absorbs that detail so interiors owns its own domain.

## Scope and interfaces

Owned: interior kit, templates, look rules, generation, navigation, data props, entry machine.
Not owned: avatar modes (`CITY-AVATAR`), the simulation (`CITY-WORLD`), the kit build pipeline (`CITY-KIT`), the event bus (`CITY-SOURCE`).

## Interiors detail: 7 landmark templates (absorbed from ecosystem-districts.md)

Each landmark has a data-driven template defining rooms, sockets, furniture and live data bindings. The template is in `src/engine/interiors/templates.json`.

### 1. Arbora Gateway (form: `arbora-gateway`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Admission Hall | 20 × 15 | 2 main doors, 1 service door | 3 admission counters, 4 waiting benches (4 seats each) | `counter-power`, `counter-network` |
| Registry | 12 × 10 | 1 door from hall | 2 registry desks, 2 display screens, 1 filing cabinet | `screen-display`, `screen-network` |
| Protocol Service | 10 × 8 | 1 door from hall | 3 service desks, 1 directory kiosk | `kiosk-network` |
| Hosting Gallery | 15 × 12 | 1 door from hall, 1 exit to connector district | 4 gallery displays, 2 seating areas | `display-power` |

Live data: registry display shows admitted service count; directory kiosk shows catalog facts (R004, R002).

### 2. Medulla Hall of Records (form: `medulla-hall`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Catalog Desk | 10 × 6 | 1 door from lobby | 1 desk, 1 display screen | `screen-network` |
| Graph Table Room | 15 × 10 | 1 door from lobby | 2 graph tables with displays, 4 study chairs | `display-network` |
| RDF Study Bay | 8 × 6 | 2 doors (hall + corridor) | 2 study desks, 1 terminal | `terminal-network` |
| SQL Study Bay | 8 × 6 | 2 doors (hall + corridor) | 2 study desks, 1 terminal | `terminal-network` |
| Document Shelves | 20 × 10 | 1 door from corridor | 6 shelf rows, 2 reading tables | `shelf-power` |
| Vector Drawers | 15 × 8 | 1 door from corridor | 4 drawer banks, 1 analysis display | `display-power`, `display-network` |
| Media Cabinets | 12 × 8 | 1 door from corridor | 3 media cabinet banks, 1 playback desk | `cabinet-power` |
| Time-Series Gallery | 15 × 10 | 1 door from hall | 3 timeline displays, 2 analysis stations | `display-network`, `display-power` |
| Evidence/Provenance Alcove | 10 × 8 | 1 door from hall | 2 evidence displays, 1 reference desk | `display-network` |

Live data: catalog desk shows record count; graph tables show query results; vector drawers show active vector collections; media cabinets show media type counts; timeline displays show recent events; evidence displays show provenance chain depth.

### 3. Meristem Run Works (form: `meristem-workshop`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Run-Loop Floor | 30 × 20 | 1 main door, 1 service door | 4 run-loop workstations, 2 large display walls | `display-network`, `display-power` |
| Context Workstations | 20 × 12 | 1 door from loop floor | 8 context desks, 2 monitors each | `monitor-network` |
| Fan-Out Bays | 15 × 10 | 1 door from loop floor | 3 fan-out workbenches, 1 status board | `board-network` |
| Sandbox Booths | 10 × 8 (×3) | 1 door each from corridor | 3 sandbox workstations, 1 display each | `display-network` |
| Replay Theater | 20 × 15 | 1 door from corridor | 1 large screen, 10 seating rows | `screen-power`, `screen-network` |
| Trace Wall | 25 × 5 | 1 door from loop floor | 1 trace wall display, 2 analysis stations | `display-network` |

Live data: run status board shows running containers (R037); replay theater shows past runs; trace wall shows active traces; sandbox displays show sandbox state.

### 4. Overstory Exchange (form: `overstory-exchange`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Conversations Booths | 12 × 10 (×2) | 1 door each from forum | 2 booth sets with desk and chair | `desk-power` |
| Approvals Desk | 15 × 8 | 1 door from forum | 2 approval desks, 1 digital board | `board-network`, `board-power` |
| Tool-Activity Board | 20 × 5 | 1 wall, no door | 1 large activity board | `board-network` |
| Graph Gallery | 25 × 15 | 1 door from forum | 3 gallery displays, 2 seating areas | `display-network`, `display-power` |

Live data: approval board shows pending approvals (CITY-CONTROL-R002); tool-activity board shows tool usage stats.

### 5. Scion Interchange (form: `scion-interchange`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Identity Checkpoint | 10 × 6 | 1 main door | 1 checkpoint desk, 1 verification terminal | `terminal-network` |
| Discovery Directory | 15 × 10 | 1 door from checkpoint | 2 directory kiosks, 1 display wall | `display-network` |
| Sync Conveyor | 20 × 8 | 1 door from directory | 3 conveyor workstations, 1 status display | `display-network` |
| Replay Station | 12 × 10 | 1 door from directory | 2 replay terminals, 1 display wall | `display-network`, `display-power` |
| Write-Back Counter | 10 × 6 | 1 door from checkpoint | 1 counter, 2 terminals | `terminal-network` |

Live data: directory kiosk shows active syncs; replay station shows recent replays; write-back counter shows pending writes.

### 6. Tuig Terminal Kiosk (form: `tuig-terminal`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Terminal Desks | 15 × 8 | 1 main door | 3 terminal desks, 1 monitor each | `monitor-network` |
| Session Indicator | 5 × 3 | 1 wall, no door | 1 session display board | `board-network` |
| REST Status Board | 10 × 3 | 1 wall, no door | 1 status board | `board-network` |

Live data: session board shows active sessions; status board shows REST health.

### 7. Axil Cockpit Pavilion (form: `axil-cockpit`)

| Room | Min size (m) | Doors | Furniture | Sockets |
|---|---|---|---|---|
| Specialist Desks | 20 × 12 | 1 main door | 6 specialist desks, 2 monitors each | `monitor-network` |
| Embedded Terminal Bays | 15 × 8 | 1 door from specialist area | 4 terminal bays, 1 display each | `display-network` |
| Approvals Room | 12 × 8 | 1 door from specialist area | 3 approval desks, 1 digital board | `board-network` |

Live data: specialist desks show their capability's status; approvals board shows pending approvals.

## Connector recipe system (absorbed from ecosystem-districts.md)

Connector interiors follow a simpler pattern than the 7 landmarks. Each connector recipe has:

| Recipe | Reception | Capability-specific rooms |
|---|---|---|
| Communications and schedules | Post or dispatch hall with a desk and a timetable board | Sorting stations, messaging booths, timetable wall (3 rooms min) |
| Documents and storage | Archive storefront with intake desk and scanning desk | Archive shelves, loading aisle, document processing room (3 rooms min) |
| Data and analytics | Data utility hall with service panels and a query room | Rack aisles, query room, display tables (3 rooms min) |
| Development and operations | Fabrication workshop with workbench and build bays | Workbench, build bays, run status board (3 rooms min) |
| Media | Studio with edit desks and production floor | Edit desks, production floor, equipment storage (3 rooms min) |
| Security | Civic inspection station with reception and review workstations | Reception, review workstations, evidence lockers (3 rooms min) |
| Home, commerce and general services | Small shop with reception and capability-specific room | Reception + one capability room (2 rooms min) |

Each recipe declares: exterior modules (from the kit), room graph (connectivity), semantic slots (live data bindings), required frontage types (from the mapping catalog), public and service portals, and a minimum parcel envelope (from the growth rules).
