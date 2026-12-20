# CITY-PLANET — Cross-package notes

This note lists the rows other repositories need for the editable-planet work of `CITY-PLANET-R019` and the WebGPU hand-off of the splat renderer. No row of another repository is written here; each owning repo adds its own rows. The city side already declares the seam: `saveEdits(e: EditLayerPut)` (`CITY-SOURCE-R001.1`), the operations `fleet.city.edit_layer.get` and `fleet.city.edit_layer.put` (`CITY-SOURCE-R001.3`), and the preview-then-confirm write flow (`CITY-SOURCE-R008`). The payload shape is defined in `CITY-PLANET-R019.5`: `EditLayerPut = { planetId, recipeVersion, entries, snapshots }` with entries `{ seq, planetSeed, bricks, op, params, author, timeMs }`.

## Arbora

Proposed row (ID assigned by the arbora lane; fleet family):

> **The edit-layer store serves the planet edit log.** `fleet.city.edit_layer.put` stores one `EditLayerPut` per planet: an append-only edit log of `{ seq, planetSeed, bricks, op, params, author, timeMs }` entries plus periodic brick snapshots. The confirmed put assigns the next `seq` for that planet (one assigner), rejects an out-of-order or duplicated `seq`, and returns the assigned `seq` in the write result. `fleet.city.edit_layer.get` returns the log entries after a cursor and the latest snapshot for a planet. Records carry no secret-named fields.

Why it matters: `CITY-PLANET-R019.5` persists through this operation and `CITY-PLANET-R019.7` makes the confirmed put the single `seq` assigner; without a stored log and one assigner, two clients cannot fold one total order.

## Medulla

Proposed row (ID assigned by the medulla lane; store family):

> **A per-planet edit-record store keeps the edit log and the snapshots.** An append-only edit-log table keyed by planet id with `seq` as the total order, and a brick-snapshot table for the edited bricks. A write is idempotent per `seq`; a read serves a cursor over the log and the latest snapshot. The store holds no secrets and no secret-named fields.

Why it matters: the owner standard routes persistence through the city data contract via Arbora, and the backend stores the records; the city engine never calls a store directly (`src/engine/` and `src/source/` hold no network code).

## Understory hand-off

The splat planet renderer requires WebGPU (`CITY-RENDER-R019.6`). On a browser or phone without WebGPU, the embed page keeps its non-planet views, shows a handoff panel describing what the phone user sees (a static globe preview of the same seed), and offers to open the planet in the understory app with the same seed and save.

Proposed note for the understory repo: an entry point that accepts `{ seed, recipeVersion, save ref }` and opens the same planet, so the hand-off lands on the same world. The exact mechanism (link, deep link or account hand-off) is an owner decision; this lane records the behaviour the city page must show, not the understory implementation.
