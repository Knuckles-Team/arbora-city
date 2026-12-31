# CITY-SIMULATION — Research

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Grounding

- `src/engine/runtime/sim.worker.ts:80` — `createSimHost` owns the simulation worker and its command loop.
- `src/engine/runtime/cityRun.ts:84` — `createCityRun` drives the fixed substeps and the tick clock of the running world.
- `src/engine/runtime/save.ts:19` — the save carries the state with a size bound and refusal codes; the sim log rides this schema.
- `src/engine/render/particles/system.ts:115` — the render particle system is transient: it spawns, updates and compacts, and holds no persistent state.
- `planet-engine/src/graph/registry.rs:202` — the seeded noise graph carries distance nodes the sim can read for terrain-linked detail.
- `CITY-PLANET-R016.6` — the bounded simulated window carries transient water near the player; the sim hands its boundary state to it.
- `CITY-ECOLOGY-R006` — fire crosses the land and life returns; the sim consumes one plank, the ecology owns the front.
- `CITY-KIT-R026.3` — rock breaks along joints and then weathers; the sim throws the sparks and debris of that break.
- `CITY-ARCH-R015` — simulation math gives the same bits on every engine; the sim draws its randomness from the seeded stream.
- `CITY-RUNTIME-R001.2` — one snapshot layout carries every moving entity; the delta log follows it.
- `CITY-PERF-R010.1` — per-pass millisecond budgets gate every pass; the sim passes carry one.

## Assumptions

- A-1: The persistent truth is the seed plus the delta log, not the GPU buffers. Status: decided D-1. Decision: a load rebuilds by replaying the log, and the buffers are a cache.
- A-2: The GPU updates the state in ping-pong passes and the CPU reads back only digests and edit events. Status: decided D-2. Decision: the worker never copies the full state to the main thread.
- A-3: The sim covers the scene-scale material near the player only. Status: decided D-3. Decision: planetary hydrology, wildfire spread and fracture rules stay with their owning specs and the sim cross-references them by ID.
- A-4: The old deltas seal into a checkpoint so the save stays bounded. Status: decided D-4. Decision: the seal writes the sealed state into the log at a checkpoint and drops the replayed deltas.

## Gap sweep

- crud: `CITY-SIMULATION-R001.7` carries every edit through the delta log and rebuilds only the touched cells.
- consumers: `CITY-SIMULATION-R001.8` wires the sim tick into the worker the renderer and play already read.
- config: n/a: the sim reads its tier from the device budgets and adds no configuration of its own.
- docs: n/a: the row text and this spec carry the behaviour; no user-facing document ships with the sim.
- observability: `CITY-SIMULATION-R001.9` proves the digests a replay reports; the worker posts them with the run.
- security-privacy: n/a: the sim holds no data beyond the seed and the log and reads no network.
- performance: `CITY-SIMULATION-R001.6` keeps the start instant; the owning change measures every pass against the per-pass budget gate.
- deploy: n/a: the sim ships inside the engine bundle and needs no separate deploy.
- non-goals: n/a: the planetary water, the wildfire spread and the material fracture rules stay with their owning specs and are not duplicated here.

## Contradictions

- same-repo: the planet water window and this sim could both move water near the player. Resolution: decided D-3 — the sim fills only its own cells and hands boundary state to the planet window.
- cross-repo-index: none found; no row of another repository enters this family.
- constitution: none found; the sim keeps the seeded-math, no-network and never-commit rules of the constitution.
- ecosystem-boundaries: none found; the family stays inside the city engine part and adds no service.

## Decisions

- D-1: The seed plus the delta log is the persistent truth; the GPU buffers are a rebuildable cache.
- D-2: Ping-pong GPU passes update the state; the CPU reads back digests and edit events only.
- D-3: The sim owns scene-scale material near the player; macro systems keep their rows and take hand-offs by ID.
- D-4: Old deltas seal into a checkpoint at a bounded save size.
- D-5: The material families are one module each over one GPU store, so a new family is a record and no new pass.

## Alternatives

- Store the full voxel state in the save. Rejected: the state grows without bound and the save schema carries a seed plus deltas.
- Simulate on the CPU with typed arrays. Rejected: the particle counts of one frame exceed the budget and the GPU passes keep the sim off the main thread.
- Reuse the render particle system for deposition. Rejected: it is transient by design and holds no persistent state.
- One pass for every material family. Rejected: each family has a different state layout; one record per family over one store keeps the passes independent.

## External sources

Each source was looked up on 2026-12-31.

| Subject | Source | Used for |
|---|---|---|
| A world simulated as pure GPU math with everything persisted as a seed and recorded edits | [the reference talk](https://www.youtube.com/watch?v=pRxf0iEnzio) | `CITY-SIMULATION-R001` |
| Compute passes and ping-pong buffers on the browser GPU | [the WebGPU guide](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | `CITY-SIMULATION-R001.2` |

The talk shows a world of sand, water and rock simulated on the GPU with no assets, persisted as a seed plus recorded edits. The numbers in the rows are design values until the bench records confirm them.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-31.
