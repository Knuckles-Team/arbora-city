# CITY-COSMOS — Atlas navigation implementation plan

Start at a seeded galaxy, pan to a star, inspect its system, focus a planet, and zoom down to a settlement on the spherical surface. Return to galaxy view with the same selections and geographic context. The player can interrupt a focus move, reverse zoom, or pan at any point. Surveying the world leaves the avatar where it is.

The current [world preview](../../src/embed/universe-preview.ts) continuously zooms from one seeded system to spherical terrain and a metre-scale survey site. Its camera-relative renderer and adaptive terrain preserve body identity over the range. Selectable systems and settlements extend that route. Use it as the delivery entry point for the stages below. The [planet plan](../planet/plan.md#one-camera-from-globe-to-city) owns spherical detail and local placement. The [settlement plan](../world/plan.md#first-settlement-on-the-globe) owns terrain-aware streets, parcels, construction and persistence.

## Build order

| Stage | Implement | Exit test |
| --- | --- | --- |
| 1. System camera | Give the existing preview a navigation controller. Add drag to pan, wheel and pinch to zoom around the active anchor, optional orbit and explicit keyboard focus. Clicking a body eases position and look target together. Follow a moving body by applying its displacement to both. Manual input cancels an ease and starts from the displayed pose. Keep body selection distinct from camera focus. | Start with the seeded system, focus a moving body, interrupt the move by dragging, then return to it. Check that the camera responds on the next update without jumping and the selected body stays framed when following. Repeat with touch. |
| 2. Selectable galaxy | Generate one spiral galaxy with deterministic sector addresses and stable system IDs. Use the starter system as the first known target, then show at least one other deterministically generated system. Draw distant stars in bounded point batches. Resolve picking against the visible catalog through a spatial index and show labels for selected and nearby systems. Load a catalog sector and a selected system only when needed. | Pan away and back, focus two systems, evict the first sector, and return. Compare system IDs and orbital records. A clicked visible star must resolve to the same system as the keyboard selection. |
| 3. Galaxy to system to globe | Compose galaxy and solar geometry from the same focus state. A selected star keeps its projected position as system detail becomes ready. Display dim orbital paths, selected-body emphasis, planet rings and nearby moons in the solar view. Use the same orbit evaluation for path samples and body positions. Keep physical distances in the simulation and distinguish enlarged display markers. Connect a focused body to its coarse spherical globe through the body ID. | Focus a star from the galaxy, inspect a planet, pause halfway and zoom back out. Delay system data once and confirm the atlas stays visible and accepts input. Switch between two targets during loading and ensure only the latest request changes the view. |
| 4. Globe to settlement | Refine the planet with stitched spherical tiles and a common terrain sampler. Support selection and claim on the globe. Use the chosen site to produce streets and parcels and place one kit building. Render distant footprints and detailed buildings from the same IDs and anchors. Keep one continuous camera from the fully framed globe to street inspection. | Claim a site on a seeded planet, place city hall, zoom out to the whole globe and return to the same entrance. Reverse in mid-zoom, delay detail, cross a tile edge and reload. Run the route on a recommended delta and on a valid inland site. |
| 5. Device and visual pass | Add atmosphere, limited star glow, visual hierarchy for routes and labels, and tiered texture and mesh detail. Profile the full route after warm-up on the two target phones. Tune the workload against the existing release profiles before expanding the atlas contents. | Browser tests cover mouse and touch. Real-device runs record frame intervals, draw calls, visible triangles and estimated memory. Compare the route against the [mobile release gates](../../docs/vision-reconciliation.md#release-gates). |

The [game execution plan](../README.md#execution-plan) ties this delivery order to sandbox, headless and agent gameplay milestones. Start the [live development sandbox](../package/plan.md#live-game-development-sandbox) alongside Stage 1. Each browser slice should be playable in that sandbox as well as through its deterministic smoke test. Stage 1 is the first implementation change. Stage 4 completes the first playable settlement milestone. Additional galaxy types, binary systems, cinematic tours, complex lighting and tide effects can follow a verified base route. Orbital inspection is a camera action. Ship travel and boarding have their own frame handoff requirements.

## Module boundaries and wiring

| Owner | Proposed implementation |
| --- | --- |
| Atlas navigation | A pure controller under `src/engine/galaxy/` accepts pan, zoom, focus, cancel and tick inputs. Store a target address, heading, pitch, logarithmic distance, selection and optional focus motion. Keep DOM events in the preview adapter. Route all gestures through the controller and remove direct OrbitControls pose updates when the new controller takes over. |
| Galaxy and system catalog | Extend the starter seed/ID contract into a lazy sector catalog. Use parent ID, sector key and child index to generate stable system descriptors. Load orbital records on demand for a selected system and keep render objects out of catalog state. A single seed and catalog version must regenerate the same IDs despite request reordering. |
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
