# CITY-COSMOS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The galaxy, system, planet and terrain generators are pure seeded functions behind one lazy catalog. One atlas controller moves the camera through them, and the renderer reads the resulting pose. The atlas navigation build order below sequences the controller work.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; saves go through the city save of `CITY-RUNTIME-R003.1`, and Arbora and the engine of record hold every platform fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers, including the iPhone 14 and Galaxy S20 mobile browsers; a 4 GB server hosts shared worlds
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: galaxy view at most 500 draw calls with 200K stars; ocean sphere at most 100 draw calls; catalog lookups under 1 ms for a cached system
- **Constraints**: a 4 GB server; at most 25 sectors and 64 system records resident; deterministic output per seed
- **Scale/Scope**: 9 galaxy types, up to 200K stars per galaxy, 0 to 30 planets per system

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. No row names a connector; play content is labelled play.
- R-III Live and demo never mix unlabelled: pass. These rows are play content; any live layer is `CITY-UNIVERSE` and `CITY-VOYAGE`.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/`.
- R-V Budgets are gates: pass. Each budget in a row names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, states and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds a harm action.
- R-IX The city never decides; Arbora authorizes: pass. No row writes to the platform; the game exposes player actions through `CITY-CONTROL` only.
- R-X Demo is never a fallback: pass. No row substitutes demo data for a failed live read.
- R-XI The simulation is deterministic: pass. Every generator takes a seeded PRNG and every step reads no clock.
- R-XII A world has one authoritative server, and it fails small: pass. The change adds no server state.

## Project Structure

```text
src/engine/galaxy/catalog.ts        (moved)
src/engine/galaxy/galaxy.ts         (new)
src/engine/galaxy/blackhole.ts      (new)
src/engine/galaxy/stars.ts          (new)
src/engine/galaxy/system.ts         (new)
src/engine/galaxy/belts.ts          (new)
src/engine/galaxy/habitable.ts      (new)
src/engine/galaxy/orbits.ts         (new)
src/engine/galaxy/galaxyRender.ts   (new)
src/engine/galaxy/cinematic.ts      (new)
src/engine/galaxy/atlasController.ts (new)
src/engine/planet/terrainFields.ts  (new)
src/engine/planet/ocean/            (new)
e2e/atlas.browser.ts                (new)
tests/engine/cosmos/                (new)
```

## Phase 0: Research

No unknowns. The research is in the rows: the initial mass function and the luminosity, radius and lifespan laws are the standard main-sequence relations; the habitable band uses the published runaway and maximum greenhouse flux limits (1.1 and 0.53 of the solar flux). The two numeric details the rows fix by decision are the star-class habitable bands (computed from luminosity, replacing a table that ignored it) and a 0 to 1 habitability score that matches `CITY-PLANET-R004.1`.

## Phase 1: Design

1. **Owner.** This repository: the catalog and generators live in `src/engine/galaxy/` and `src/engine/planet/`; the surface itself is `CITY-PLANET`, water presentation `CITY-WATER`.
2. **Cohesion.** Star class tables, luminosity and the habitable band change together in `stars.ts` and `habitable.ts`; rendering changes for another reason and stays in `galaxyRender.ts`.
3. **Dependency direction.** Rendering depends on the catalog; the catalog depends on the seeded PRNG; nothing in generation imports rendering.
4. **Interface depth.** `galaxyCatalog` (`galaxy`, `sector`, `system`, `links`, `start`) and `atlasController`; callers are `src/embed/universe-preview.ts` and `src/engine/core/render3d/cinematic.ts`.
5. **Special cases.** Every galaxy type and star class uses one table-driven generator; no branch names a seed.
6. **State.** The cinematic and focus ease are explicit machines inside `atlasController`; generation is stateless.
7. **Environment.** The tier and seed are `MountOptions` fields with stated defaults; no environment variable exists.

## Phase 2: Task approach

Catalog and star tables first, then system generation and belts, then the habitable report, orbits, terrain, ocean, galaxy rendering, the cinematic and the atlas wiring.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pnpm run test:e2e -- atlas`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`).

## Production caller chain

The preview page -> `atlasController.dispatch` (`src/engine/galaxy/atlasController.ts`) -> `galaxyCatalog.system(id)` -> `generateSystem` -> `generateStar`, `placePlanets`, `generateBelts`; the frame loop -> `renderGalaxy`; `habitabilityReport` is read by the inspector in `src/embed/universe-preview.ts`.

## Cross-repo seams

none

## Build order

| Stage | Implement | Exit test |
| --- | --- | --- |
| 1. System camera | Give the existing preview a navigation controller. Add drag to pan, wheel and pinch to zoom around the active anchor, optional orbit and explicit keyboard focus. Clicking a body eases position and look target together. Follow a moving body by applying its displacement to both. Manual input cancels an ease and starts from the displayed pose. Keep body selection distinct from camera focus. | Start with the seeded system, focus a moving body, interrupt the move by dragging, then return to it. Check that the camera responds on the next update without jumping and the selected body stays framed when following. Repeat with touch. |
| 2. Selectable galaxy | Generate seeded galaxy morphologies with deterministic catalog entries and stable system IDs. At maximum zoom, frame the galaxy center and mark the active system in the same coordinates. Keep the orbital plane horizontal in the system overview. Use the starter system as the first known target, then show at least one other deterministically generated system. Draw distant stars in bounded point batches. Resolve picking against the visible catalog through a spatial index and show labels for selected and nearby systems. Load a catalog sector and a selected system only when needed. | Pan away and back, focus two systems, evict the first sector, and return. Compare system IDs and orbital records. A clicked visible star must resolve to the same system as the keyboard selection. |
| 3. Galaxy to system to globe | Compose galaxy and solar geometry from the same focus state. A selected star keeps its projected position as system detail becomes ready. Display dim orbital paths, selected-body emphasis, planet rings and nearby moons in the solar view. Use the same orbit evaluation for path samples and body positions. Keep physical distances in the simulation and distinguish enlarged display markers. Connect a focused body to its coarse spherical globe through the body ID. | Focus a star from the galaxy, inspect a planet, pause halfway and zoom back out. Delay system data once and confirm the atlas stays visible and accepts input. Switch between two targets during loading and ensure only the latest request changes the view. |
| 4. Globe to settlement | Refine the planet with stitched spherical tiles and a common terrain sampler. Support selection and claim on the globe. Use the chosen site to produce streets and parcels and place one kit building. Render distant footprints and detailed buildings from the same IDs and anchors. Keep one continuous camera from the fully framed globe to street inspection. | Claim a site on a seeded planet, place city hall, zoom out to the whole globe and return to the same entrance. Reverse in mid-zoom, delay detail, cross a tile edge and reload. Run the route on a recommended delta and on a valid inland site. |
| 5. Device and visual pass | Add a seeded visible-light nebula sky, star photosphere and corona, textured planet proxies, atmosphere, and tiered surface detail. The sky starts with a coarse mipmapped procedural texture and refines to 2048 × 1024 in a worker. Directional cloud detail stays visible as the camera turns. The star corona uses one sprite. Profile the full route after warm-up on the two target phones. Tune the workload against the existing release profiles before expanding the atlas contents. | Browser tests cover mouse and touch. Real-device runs record frame intervals, draw calls, visible triangles and estimated memory. Compare the route against the [mobile release gates](../../docs/vision-reconciliation.md#release-gates). |

The [game execution plan](../README.md#execution-plan) ties this delivery order to sandbox, headless and agent gameplay milestones. Start the [live development sandbox](../package/plan.md#live-game-development-sandbox) alongside Stage 1. Each browser slice should be playable in that sandbox as well as through its deterministic smoke test. Stage 1 is the first implementation change. Stage 4 completes the first playable settlement milestone. Additional galaxy types, binary systems, cinematic tours, complex lighting and tide effects can follow a verified base route. Orbital inspection is a camera action. Ship travel and boarding have their own frame handoff requirements.

## Module boundaries and wiring

| Owner | Proposed implementation |
| --- | --- |
| Atlas navigation | A pure controller under `src/engine/galaxy/` accepts pan, zoom, focus, cancel and tick inputs. Store a target address, heading, pitch, logarithmic distance, selection and optional focus motion. Keep DOM events in the preview adapter. Route all gestures through the controller and remove direct OrbitControls pose updates when the new controller takes over. |
| Galaxy and system catalog | Extend the starter seed/ID contract into a lazy sector catalog. Use parent ID, sector key and child index to generate stable system descriptors. Load orbital records on demand for a selected system and keep render objects out of catalog state. A single seed and catalog version must regenerate the same initial IDs and geography despite request reordering. Gameplay state belongs to the running instance and its save. |
| Rendering | Retain one WebGL2 renderer in the preview. On each frame, resolve the focus address, derive one camera-relative pose, and choose detail from projected size with hysteresis. Use point batches for distant stars, simple meshes and line loops for nearby systems, then pass the target body ID to the planet renderer. Use a consistent per-frame origin and keep selection IDs independent of the render objects. |
| Planet and settlement | The planet renderer uses the same body-fixed point for zoom focus, raycast picking, terrain refinement and settlement LOD. Near the ground, the existing surface frame supplies metre precision. The renderer uses the current pose as its origin shifts. The city save owns the claim, roads, building and entrance. |

The live path begins at `universe-preview/index.html`, then `src/embed/universe-preview.ts` dispatches input to the controller. The controller resolves the target via the catalog, the planet terrain service or a moving body pose. The frame update consumes the resulting camera pose and visible-detail request, then draws the resident content. A worker may build sector or terrain buffers. Tag each request with its target, detail key and generation so stale work can be discarded. Bound request count, resident bytes and upload work. Preserve a drawable coarse representation on delay, cancellation or zoom reversal.

## Reference extraction

| Reference code | First extraction or adaptation |
| --- | --- |
| [System rendering sample](https://github.com/SoumyaEXE/3d-Solar-System-ThreeJS/blob/0d305ae/main.js#L1245) | Isolate ring geometry, orbit styling and body materials behind a descriptor-based renderer. Port narrow MIT-licensed source with attribution and use project-authored or separately cleared textures. |
| [Body focus example](https://github.com/lekaren-web/Space-Exploration-Three.js/blob/e39db71/src/main.js#L160) | Implement the observed behavior in our controller. Interpolate position and target together, inherit the focused body's motion, and let manual input interrupt the ease. The reviewed revision has no clear project license. |
| [Map gesture example](https://github.com/jstrait/city-tour/blob/4e35fbe/src/app/gesture_processor.js) | Adapt the MIT gesture handling for pinch centroid, tilt and inertia. Resolve cursor anchors against an orbital plane in the system view and the actual spherical surface in the planet view. |

See the [reference inventory](../../docs/engine-references.md) for provenance and other candidates.

## Acceptance route

Use one versioned seed with two inspectable systems, a solid planet and a real settlement claim. Keep the existing preview smoke test until the full route takes it over. Add deterministic catalog and camera tests as those paths appear, then extend the normal Playwright entry point to run the player route.

1. Pan through the galaxy and click a star. Inspect its moving body markers, focus a planet and enter the globe view while retaining the body ID.
2. Choose a site and place city hall. Zoom in to inspect the building, out until the globe fits, then back to the same footprint. Use both pointer and touch input, reverse direction midway and compare pose and target continuity.
3. Delay a sector, orbital record or terrain tile. Confirm the previous coarse content remains visible, input stays responsive, and the newest request wins. Check that a coordinate rebase keeps the anchor under the pointer within one CSS pixel in a static fixture.
4. Return to the initial galaxy location and reopen the settlement after a reload. Check system, body, claim and building IDs and the building position. Record scene and asset counts before and after repeated traversals, then run physical-device profiling.

The full proof follows CITY-COSMOS-R009.6 for atlas controls, CITY-PLANET-R008 for the same-planet camera, and CITY-PLANET-R002.4 for the integrated route.
### CITY-COSMOS-R014
Keep the home terrain stream. Vary home orbit from 0.92 to 1.08 AU and adjacent ratios from 1.45 to 2.05. Use independent spiral morphology.
