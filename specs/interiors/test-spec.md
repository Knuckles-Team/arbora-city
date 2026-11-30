# CITY-INTERIORS — Test Specification

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Unit Tests

### `tests/engine/interiors/templates.test.ts`
- `arbora_gateway`: 4 rooms, Admission Hall 20×15, 3 counters, 4 benches, 80 m² total
- `medulla_hall`: 9 rooms, Catalog Desk 10×6, Graph Table 15×10, each room has sockets
- `meristem_workshop`: 6 rooms, Run-Loop 30×20, 4 workstations, sockets on all rooms
- `overstory_exchange`: 4 rooms, Graph Gallery 25×15, board has network socket
- `scion_interchange`: 5 rooms, Identity Checkpoint 10×6, all rooms have sockets
- `tuig_terminal`: 3 rooms, Terminal Desks 15×8
- `axil_cockpit`: 3 rooms, Specialist Desks 20×12
- 7 connector recipe templates, each with ≥ 2 rooms, connected room graph, all rooms have sockets

### `tests/engine/interiors/generate.test.ts`
- `deterministic`: same building + same seed = identical interior
- `single_floor`: 1-storey building generates one floor
- `two_floors`: 2-storey building generates two floors with half furniture count
- `three_floors`: 3-storey building generates three floors with descending counts
- `height_cutoff`: 3.2 m per floor, capped at 3

### `tests/engine/interiors/look.test.ts`
- `cutaway_walls`: walls facing within 60° of view are cut at 1.0 m
- `density`: at least 1 furniture piece per 4 m²
- `no_overlap`: no two pieces overlap
- `walkway`: every door reaches every room centre with 0.9 m clearance
- `sign_text`: front desk sign equals the form label from the mapping catalog

### `tests/engine/interiors/entry.test.ts`
- `valid_transitions`: Outside → FadingIn → Inside → FadingOut → Outside
- `illegal_transitions`: 8 pairs raise IllegalInteriorTransition
- `no_entry`: building without template refuses Enter with "No entry"
- `unpublished_connector`: planned plot shows "No entry"

### `tests/engine/interiors/nav.test.ts`
- `cross_floors`: path uses stairs to reach upper floor
- `exit_by_any_door`: reaching any exterior door sends ExitBuilding
- `collision`: 0.3 m walker radius respects walls and ceilings

### `tests/engine/interiors/data.test.ts`
- `medulla_data`: 3 memory events → 3 items on graph table display
- `empty_state`: failed read → empty state (not error message)
- `connector_props`: communications connector shows routes; data connector shows queries
- `connector_empty_state`: failed read → empty state

## Browser Tests

### `e2e/interiors.browser.ts`
- Select Medulla landmark → enter → fade runs → cutaway renders with 9 rooms
- Navigate through rooms using arrow keys
- Walk to exterior door → exitBuilding event fires
- Props show live data from the event source
- Props show empty state when data read fails
- Select a planned connector → enter → "No entry"
- Select a served connector → enter → reception room renders
- Multi-storey building: navigate up/down via stairs
