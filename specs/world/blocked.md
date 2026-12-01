# CITY-WORLD — Blocked cross-repo dependencies

This file lists every CITY-WORLD row that is blocked by upstream specifications in other repositories. Each entry names the upstream spec, the owning repo, the PR or issue target, and what the city-side row must wait for.

## Summary

| # | Row | Blocked by | Upstream repo | Status |
|---|---|---|---|---|
| 1 | `CITY-WORLD-R021` | MEDULLA-WORLD-VIEW-R001–R003, ARBORA-FLEET-R084, R086, R087, R088 | medulla, arbora | Follow-on delivery |
| 2 | `CITY-WORLD-R022` | MEDULLA-ORCH-VOCAB-R800 | medulla, meristem | Follow-on delivery |
| 3 | `CITY-WORLD-R032` | CITY-WORLD-R021 (which depends on above) | medulla, arbora | Blocked on R021 |
| 4 | `CITY-WORLD-R040` | MEDULLA-WORLD-VIEW-R002, ARBORA-FLEET-R087 (and R032) | medulla, arbora | Blocked on R021/R032 |
| 5 | `CITY-WORLD-R047` | Arbora city-state snapshot + heartbeat, Medulla durable city state | arbora, medulla | Blocked on upstream |

---

## R021 — Medulla-backed world layout

**Row text excerpt:** Layout is read from the Medulla world-view ontology through a served Arbora operation. The client evaluates the mapping and the growth where the evaluation is pure (R035, R039).

**Blocked by:**
| Upstream row | Repo | Description | PR / issue target |
|---|---|---|---|
| `MEDULLA-WORLD-VIEW-R001` | medulla | World-view ontology: spatial vocabulary (places, relationships, dimensions) | [Open issue in knuckles-team/medulla](https://github.com/Knuckles-Team/medulla/issues) |
| `MEDULLA-WORLD-VIEW-R002` | medulla | Layout rules, growth rules, seed, edit layer, graph neighbourhoods | [Open issue in knuckles-team/medulla/issues](https://github.com/Knuckles-Team/medulla/issues) |
| `MEDULLA-WORLD-VIEW-R003` | medulla | Served spatial query (the query that returns the layout) | [Open issue in knuckles-team/medulla/issues](https://github.com/Knuckles-Team/medulla/issues) |
| `ARBORA-FLEET-R084` | arbora | Tenant registry (the operation the city reads) | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |
| `ARBORA-FLEET-R086` | arbora | Growth rules read-through Arbora | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |
| `ARBORA-FLEET-R087` | arbora | Edit layer read-through Arbora | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |
| `ARBORA-FLEET-R088` | arbora | Connector classes read-through Arbora | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |

**What the city must wait for:** The Medulla world-view ontology must land and be served through an Arbora operation that returns the layout graph, growth rules, seed, edit layer, and chunk read. Only then can `src/apps/city/api.ts` be wired to replace the in-repo `layout.ts` authority.

**City-side blocker:** The layout client in `src/apps/city/api.ts` cannot exist until the served layout operation exists. Until then, the in-repo `layout.ts` remains the authority.

---

## R022 — prompt-driven NPC dialogue

**Row text excerpt:** Approaching or selecting an NPC opens a dialogue panel; the reply loop executes in Meristem through a served operation. The NPC's prompt is a revisioned prompt asset in Medulla.

**Blocked by:**
| Upstream row | Repo | Description | PR / issue target |
|---|---|---|---|
| `MEDULLA-ORCH-VOCAB-R800` | medulla | Prompt-template class (orchestration vocabulary) | [Open issue in knuckles-team/medulla/issues](https://github.com/Knuckles-Team/medulla/issues) |
| *(Meristem row)* | meristem | The served operation that runs the reply loop (prompt + memory → structured in-world actions) | [Open issue in knuckles-team/meristem/issues](https://github.com/Knuckles-Team/meristem/issues) |

**What the city must wait for:** The prompt-template class in Medulla must exist, and the Meristem serve operation must exist. Only then can the city open a dialogue panel and route to the served operation.

**City-side blocker:** The dialogue panel in `src/engine/core/ui.ts` and the dialogue client in `src/apps/city/api.ts` cannot exist until the upstream operations exist.

---

## R032 — Operators shape the city (layout edits)

**Row text excerpt:** An operator can move/rotate a building, draw/remove a road, set a district style. Each edit is validated, animates, re-routes characters, and is stored as a layout override through the served layout (R021).

**Blocked by:**
| Upstream row | Repo | Description | PR / issue target |
|---|---|---|---|
| `CITY-WORLD-R021` | medulla, arbora | Served layout write (the operation that persists the layout override) | Blocked on R021 blockers |
| `OVERSTORY-DESIGN-R012.6` | arbora (overstory) | Shared fidelity bar design requirement | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |

**What the city must wait for:** R032 depends on R021, which depends on Medulla/Arbora rows. The city cannot persist layout edits until the served layout write exists.

**City-side blocker:** The edit tools in `src/engine/core/ui.ts` can implement validation and animation locally, but the write to `agent/overstory/apps/city/gateway.py` (the city gateway) must go through the served layout operation, which does not exist yet.

**Partial v1 approach:** The city can build the UI, validation, and local animation without the persisted write. The "stored" portion of the requirement is the blocked part.

---

## R040 — The user edit layer

**Row text excerpt:** The derived city is the default. The user takes over completely: move, restyle, replace any building, redraw any road, terraform, place decorative elements. Edits are a persistent layer over the derived layout. The layout, the edit layer and the seed are Medulla facts read through Arbora (R021, R032).

**Blocked by:**
| Upstream row | Repo | Description | PR / issue target |
|---|---|---|---|
| `CITY-WORLD-R032` | medulla, arbora | Layout edit persistence (R032 is blocked on R021) | Blocked on R032 |
| `MEDULLA-WORLD-VIEW-R002` | medulla | Layout rules, growth rules, seed, edit layer (same as R021) | Open issue in knuckles-team/medulla |
| `ARBORA-FLEET-R087` | arbora | Edit layer read-through Arbora (same as R021) | Open issue in knuckles-team/arbora |

**What the city must wait for:** R040 depends on R032, which depends on R021, which depends on Medulla/Arbora rows. The edit layer cannot be persisted as Medulla facts until the upstream operations exist.

**City-side blocker:** `src/engine/core/editLayer.ts` can implement the local edit overlay (pins, overrides, regrow-around-pins), but the round-trip through `agent/overstory/apps/city/gateway.py` must go through the served layout operation, which does not exist yet.

**Partial v1 approach:** The city can build the local edit layer UI and the `applyEditLayer` / `regrow` / `resetArea` functions locally. The "stored as Medulla facts" portion is blocked.

---

## R047 — Shared authoritative city state

**Row text excerpt:** The browser hydrates characters from Arbora's revisioned city-state snapshot rather than recreating a private world on refresh. Every viewer receives the same positions, headings, activity state, and layout revision. A verified human publishes only its own avatar heartbeat through the host.

**Blocked by:**
| Upstream row | Repo | Description | PR / issue target |
|---|---|---|---|
| `fleet.city.presence` | arbora | Arbora operation for city-state snapshot read | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |
| `fleet.city.presence.heartbeat` | arbora | Arbora operation for avatar heartbeat publish | [Open issue in knuckles-team/arbora/issues](https://github.com/Knuckles-Team/arbora/issues) |
| City-state store | medulla | Durable Medulla-backed city state that Arbora reads from | [Open issue in knuckles-team/medulla/issues](https://github.com/Knuckles-Team/medulla/issues) |

**What the city must wait for:** The Arbora fleet must expose the `fleet.city.presence` snapshot read and `fleet.city.presence.heartbeat` publish operations. The Medulla city-state store must be the authoritative source that Arbora reads from.

**City-side blocker:** `src/engine/core/cityState.ts` cannot hydrate from a revisioned snapshot until Arbora's presence route exists. The anonymous sandbox read path also depends on the heartbeat capability existing in Arbora.

**Partial v1 approach:** The city can implement the local `cityState.ts` module with the shape and the `getDebug()` / `getPerf()` interfaces, but the actual hydration and heartbeat publishing must wait for Arbora to expose the routes.

---

## Dependencies graph

```
CITY-WORLD-R021 (layout)
  ├── MEDULLA-WORLD-VIEW-R001 (medulla) ← open issue
  ├── MEDULLA-WORLD-VIEW-R002 (medulla) ← open issue
  ├── MEDULLA-WORLD-VIEW-R003 (medulla) ← open issue
  ├── ARBORA-FLEET-R084 (arbora) ← open issue
  ├── ARBORA-FLEET-R086 (arbora) ← open issue
  ├── ARBORA-FLEET-R087 (arbora) ← open issue
  └── ARBORA-FLEET-R088 (arbora) ← open issue

CITY-WORLD-R022 (dialogue)
  ├── MEDULLA-ORCH-VOCAB-R800 (medulla) ← open issue
  └── Meristem served operation (meristem) ← open issue

CITY-WORLD-R032 (layout edits)
  └── CITY-WORLD-R021 (blocked on above)

CITY-WORLD-R040 (edit layer)
  ├── CITY-WORLD-R032 (blocked on R021)
  ├── MEDULLA-WORLD-VIEW-R002 (blocked on R021)
  └── ARBORA-FLEET-R087 (blocked on R021)

CITY-WORLD-R047 (city state)
  ├── fleet.city.presence (arbora) ← open issue
  ├── fleet.city.presence.heartbeat (arbora) ← open issue
  └── Medulla city-state store (medulla) ← open issue
```

## What ships in v1

All five rows are **follow-on delivery** — no v1 code is planned. The city ships without them with the following fallbacks:

- **R021 fallback:** In-repo `layout.ts` is the authority (not served).
- **R022 fallback:** No NPC dialogue; NPCs have no dialogue panel.
- **R032 fallback:** The edit UI can validate and animate locally, but edits are not persisted.
- **R040 fallback:** The edit layer is local only (pins, overrides), not stored as Medulla facts.
- **R047 fallback:** Each browser tab hydrates a private world on refresh; no shared state.

Each fallback is explicitly documented in the city's "simulated mode" story so the viewer understands what they are seeing.
