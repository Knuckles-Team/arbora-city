# CITY-CRAFT — Crafting, items, inventory and freeform construction

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City crafting and construction
Part: city.game — Open-ended game

## Outcome

A player gathers materials, crafts tools and parts, carries them in an inventory and builds freeform structures from sockets on any ground. A structure carries its load, collapses in order when a support fails and shares power, water, air and data. The same pieces build huts, towers and the hulls of small to massive ships.

## User Scenarios & Testing

### User Story 1 - A player builds a structure that stands (Priority: P1)

A player picks wall, floor, roof and support pieces and places them on sloped ground. The pieces snap to sockets and a lamp on a solar array runs.

**Acceptance Scenarios**:

1. **Given** a ghost piece within 0.5 m of a socket, **When** the player confirms, **Then** the piece snaps and joins the structure.
2. **Given** a roof on one pillar beyond its rating, **When** the player places it, **Then** the placement is refused with the reason.
3. **Given** a hut with a solar array and a lamp, **When** the player removes the pillar, **Then** the roof collapses in order from the pillar.

### User Story 2 - A player crafts an item (Priority: P1)

A player opens the crafting menu, picks a recipe and crafts at a bench.

**Acceptance Scenarios**:

1. **Given** all ingredients and a bench within 3 m, **When** the player starts the craft, **Then** the ingredients leave the inventory and the output arrives after the recipe time.
2. **Given** a running craft, **When** the player cancels, **Then** the ingredients return in full.

### User Story 3 - A player manages items (Priority: P2)

A player stacks, equips, uses and trades items and reads maps.

**Acceptance Scenarios**:

1. **Given** a stack of 30, **When** the player splits 10, **Then** two stacks of 20 and 10 show.
2. **Given** a trade with one confirmation, **When** an offer changes, **Then** both confirmations clear.

### Edge Cases

- A full inventory drops a finished output at the station.
- A piece that overlaps another by more than 0.01 m is refused.
- A recipe with a missing ingredient starts nothing.
- A free placement on a slope follows the terrain under the piece.
- A tunnel is dug under a tower: the tower keeps its load path or falls in order, and beams in the tunnel save it. Rows: `CITY-CRAFT-R003.7`, `CITY-CRAFT-R003.8`.

## Requirements

- **FR-001**: One catalog of pieces with sockets and flags, covering walls, floors, roofs, glass, supports, access, special, conduit and generator pieces. Rows: `CITY-CRAFT-R001`, `CITY-CRAFT-R001.1`, `CITY-CRAFT-R001.2`, `CITY-CRAFT-R001.3`, `CITY-CRAFT-R001.4`, `CITY-CRAFT-R001.5`, `CITY-CRAFT-R001.6`, `CITY-CRAFT-R001.7`, `CITY-CRAFT-R001.8`, `CITY-CRAFT-R001.9`, `CITY-CRAFT-R001.10`.
- **FR-002**: Freeform placement with preview, transforms, mirror, copy, combine, paint and unlimited undo. Rows: `CITY-CRAFT-R002`, `CITY-CRAFT-R002.1`, `CITY-CRAFT-R002.2`, `CITY-CRAFT-R002.3`, `CITY-CRAFT-R002.4`, `CITY-CRAFT-R002.5`, `CITY-CRAFT-R002.6`, `CITY-CRAFT-R002.7`, `CITY-CRAFT-R002.8`, `CITY-CRAFT-R002.9`.
- **FR-003**: Structural load, ordered collapse and shared utility networks. Rows: `CITY-CRAFT-R003`, `CITY-CRAFT-R003.1`, `CITY-CRAFT-R003.2`, `CITY-CRAFT-R003.3`, `CITY-CRAFT-R003.4`, `CITY-CRAFT-R003.5`, `CITY-CRAFT-R003.6`, `CITY-CRAFT-R003.7`, `CITY-CRAFT-R003.8`.
- **FR-004**: Recipes, categories, craft jobs, stations, special recipes and item effects. Rows: `CITY-CRAFT-R004`, `CITY-CRAFT-R004.1`, `CITY-CRAFT-R004.2`, `CITY-CRAFT-R004.3`, `CITY-CRAFT-R004.4`, `CITY-CRAFT-R004.5`, `CITY-CRAFT-R004.6`, `CITY-CRAFT-R004.7`, `CITY-CRAFT-R004.8`, `CITY-CRAFT-R004.9`.
- **FR-005**: Inventory, stacks, equipment and loadouts, item use, trade, consumables, ammunition, keys, maps and a flashlight. Rows: `CITY-CRAFT-R005`, `CITY-CRAFT-R005.1`, `CITY-CRAFT-R005.2`, `CITY-CRAFT-R005.3`, `CITY-CRAFT-R005.4`, `CITY-CRAFT-R005.5`, `CITY-CRAFT-R005.6`, `CITY-CRAFT-R005.7`, `CITY-CRAFT-R005.8`, `CITY-CRAFT-R005.9`, `CITY-CRAFT-R005.10`, `CITY-CRAFT-R005.11`, `CITY-CRAFT-R005.12`, `CITY-CRAFT-R005.13`.

## Success Criteria

- **SC-001**: A build of 500 pieces places, validates its load and ticks utilities inside the frame budget on the phone profile. Rows: `CITY-CRAFT-R003.1`, `CITY-CRAFT-R003.4`.
- **SC-002**: A cancelled craft restores the inventory exactly. Rows: `CITY-CRAFT-R004.4`.
- **SC-003**: Every build action undoes and redoes without loss. Rows: `CITY-CRAFT-R002.7`.
- **SC-004**: A dig under a foundation gives the same result on every client. Rows: `CITY-CRAFT-R003.7`.

## Assumptions

- Fiction and play: pieces, recipes and items are game content and carry no platform data.
- Ship interiors and hulls use the same pieces; the ship builder of `CITY-SHIPBUILD` owns the blueprint and its physics.
- The inventory saves with the city save of `CITY-RUNTIME-R003.1`.

## Why a new spec

Search: `git grep -n -i "recipe\|inventory\|piece\|craft" -- specs`. The earlier game backlog held 40 folders of crafting, item and construction-piece rows. No owner spec held them. Interiors owns the furnished rooms inside a building, and ship building owns blueprints and ship physics. This spec owns the pieces, the recipes and the items they use.

## Scope and interfaces

Owned: the piece catalog, freeform placement and editing, structural load, utility networks, recipes, craft jobs, items, inventory, equipment, trade, ammunition, keys, maps and the flashlight. Not owned: door behaviour (`CITY-INTERIORS-R008`), ship blueprints and physics (`CITY-SHIPBUILD`), weapons and damage (`CITY-COMBAT`), money and shops (`CITY-WORLD-R120`), the avatar controls (`CITY-AVATAR`).
