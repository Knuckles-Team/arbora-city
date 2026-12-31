# CITY-SIMULATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The primary requirement is `CITY-SIMULATION-R001`: the world near the player simulates as persistent material on the GPU. The chosen approach is one GPU store with one pass per material family (sand, water, rock, fire), a persistent truth of seed plus delta log carried by the runtime save, and an instant start that draws the first frame before the sim catches up.

## Technical Context

- **Language/Version**: TypeScript 5.x for the engine modules; WGSL and GLSL compute passes for the GPU state.
- **Primary Dependencies**: three.js render targets and the runtime worker host; the seeded noise graph of the planet engine for terrain-linked detail.
- **Storage**: the seed and the delta log ride the runtime save schema; checkpoints seal the GPU state into the log at a bounded size.
- **Testing**: vitest unit tests for the store and the passes; a browser suite for the dig, pour and burn journey.
- **Target Platform**: browsers on desktop and phone; the low tier and devices without compute keep the fresh-frame path.
- **Project Type**: game engine feature inside the city engine part.
- **Performance Goals**: the sim passes stay inside the per-pass budgets of `CITY-PERF-R010.1`; the world starts instantly from its seed.
- **Constraints**: no unseeded randomness and no clock reads in the sim math; the engine never imports network code; generated artifacts are never committed.
- **Scale/Scope**: scene-scale material near the player; planetary hydrology, wildfire spread and material fracture rules stay with their owning specs.

## Constitution Check

- R-I The engine shows; the host fetches: pass. The sim runs in the worker and fetches nothing.
- R-II The city is a projection of classes: pass. The sim reads material classes, not pictures.
- R-III Live and demo never mix unlabelled: pass. The sim state carries the run label of the session.
- R-IV Generated assets are built, never committed: pass. The sim state is seed plus deltas; no artifact is committed.
- R-V Budgets are gates: pass. The sim passes carry a budget in `CITY-PERF-R010.1`.
- R-VI Every lifecycle is an explicit machine: pass. The sim adds no new machine; the delta log is the only state carrier.
- R-VII Original identity: pass. The material behaviour is our own math on seeded fields.

## Project Structure

- `src/engine/sim/store.ts` (new): the seed, the delta log, the checkpoint seal, the replay rebuild and the sim tick.
- `src/engine/sim/sand.ts` (new): the sand pass — angle of repose, piles, footprints.
- `src/engine/sim/water.ts` (new): the water pass — flow, pit fill, planet boundary hand-off.
- `src/engine/sim/fracture.ts` (new): the fracture pass — sparks, debris, pile.
- `src/engine/sim/fire.ts` (new): the fire pass — fuel consumption, charcoal, ecology hand-off.
- `tests/sim/` (new): the unit tests of the store and the passes.
- `e2e/sim.browser.ts` (new): the hot-path suite.
- Edits: `src/engine/runtime/sim.worker.ts` and `src/engine/runtime/cityRun.ts` join the sim tick; `src/engine/runtime/save.ts` carries the log.

## Phase 0: Research

The unknowns and their resolutions are in [research.md](research.md).

## Phase 1: Design

- **Owner.** The sim family owns the persistent GPU world state; planet, ecology, kit and runtime keep their rows.
- **Cohesion.** One module per material family over one GPU store; a new family is a record and no new pass.
- **Dependency direction.** The runtime worker calls the sim; the sim reads material classes and the seed; nothing in the sim imports the renderer or the network.
- **Interface depth.** One entry — the sim tick on the worker — over the GPU passes.
- **Special cases.** The low tier and devices without compute keep the fresh-frame path; the sim never blocks a frame.
- **State.** The GPU ping-pong buffers hold the live state; the save holds the seed and the delta log.
- **Environment.** Browser workers; the replay proof runs in the browser suite against the real worker host.

## Phase 2: Task approach

Tasks follow the rows, producer first.

## Complexity Tracking

none

## Build contract

- `PIPELINES_RESULT_REUSE=0 pipelines-hook spec-standard --root .` — the spec gates stay clean.
- `node scripts/next-rows.mjs` — the row order stays valid.
- `pnpm run typecheck` and `pnpm run lint` — the engine stays typed and clean.
- `pnpm test` — the unit tests stay green.

## Production caller chain

`createSimHost` in `src/engine/runtime/sim.worker.ts:80` receives the worker commands and drives `createCityRun` in `src/engine/runtime/cityRun.ts:84`; the sim tick joins that fixed-substep loop and calls the `src/engine/sim/` modules; the effect boundary is the delta log the worker posts back with the run.

## Cross-repo seams

none
