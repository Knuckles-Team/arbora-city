# CITY-ARCH — Research

Findings that support or limit the decisions in [plan.md](plan.md), taken from a set of architecture prototypes and design studies. Every number below says how it was obtained. Prototype tests are named `tests/arch-proto/<file>` at revision `8abc9d00`.

How to read the confidence: **run** means the code executed and the value came out of the run; **bound** means the test only asserted an upper limit and the actual value was not recorded; **arithmetic** means the figure is computed from a formula, with no timing or hardware involved; **modelled** means a simulated network or workload. All runs used a synthetic workload on one development machine, in the server runtime and in a headless browser with software graphics. None ran on a target phone or on the 4 GiB server. A number here is a starting point for a budget, never a proof that a budget holds.

## Prototype measurements

### Saves and serialisation

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| A seed-based save (5 bodies, 10 colonies, player and game state) is small | 7,549 bytes as JSON; 1,860 bytes gzip (4.1x). Run. | `tests/arch-proto/save-system.test.ts` | `CITY-RUNTIME-R003.1`, `CITY-ONLINE-R010.1` |
| A delta save of modified chunks is smaller still | 50 modified chunks: about 600 bytes JSON, 346 bytes gzip. Run. | `tests/arch-proto/save-system.test.ts` | `CITY-RUNTIME-R003.1` |
| Saving every simulated entity is far larger | 10 colonies, each with 500 buildings and 100,000 characters: 149.1 MB JSON, 35.4 MB gzip (4.2x). That is about 149 bytes of JSON per record. Run, random positions so gzip is pessimistic. | `tests/arch-proto/save-system.test.ts` | `CITY-RUNTIME-R003.1` (2,000,000 character cap) |
| A v1 save migrates to v2 by a pure function over parsed data | Adds the new fields and keeps the old ones. Run, trivial case. | `tests/arch-proto/save-system.test.ts` | `CITY-RUNTIME-R004.2` |
| `structuredClone` keeps types that JSON loses | Preserves `Map`, `Set`, `Date`, `BigInt`, `undefined` fields and cycles; JSON drops them or throws. Correctness run. | `tests/arch-proto/structuredclone.test.ts` | `CITY-RUNTIME-R001.2` (why entity state does not cross the worker boundary as objects) |
| `structuredClone` is faster than JSON for plain state | Not measured. The test asserts only a speed ratio above 0.1 to 0.5; no ratio was recorded. | `tests/arch-proto/structuredclone.test.ts` | none |

### Simulation tick cost

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| A 20-step economy loop is far inside a 10 Hz budget | 10, 100 and 500 buildings: 0.056, 0.054 and 0.210 ms per tick. Run. The loop is a toy of about ten arithmetic operations per building-step, not the real economy. | `tests/arch-proto/economy-10hz.test.ts` | `CITY-ARCH-R006` |
| Cost scales linearly with building count | 2x buildings gives 1.0x to 2.0x time (asserted band). A binary search puts the 10 ms limit between 8,000 and 12,000 buildings. Run, same toy loop. | `tests/arch-proto/economy-scaling.test.ts` | `CITY-ARCH-R006` |
| Dormant buildings cost nothing when skipped | 50 active and 450 dormant: 0.004 ms. Run. When dormancy only zeroes occupants and still visits every building, the speed-up is under 2x (asserted floor 0.8x); a real saving needs the loop to skip the entity. | `tests/arch-proto/economy-10hz.test.ts`, `tests/arch-proto/economy-scaling.test.ts` | `CITY-ARCH-R006` |
| Many colonies on one server tick cheaply | 50 colonies of 200 buildings, 50 rounds, every colony ticked each round: 15.33 ms total, 0.31 ms per round, about 30 ns per building update. Run. | `tests/arch-proto/server-capacity.test.ts` | `CITY-ONLINE-R001.1` |
| Ticking only dirty colonies saves work | 500 colonies, 10 dirty: 53.75x faster. Run, but the ratio is 500 divided by 10; it shows only that skipped work costs nothing. | `tests/arch-proto/server-capacity.test.ts`, `tests/arch-proto/delta-simulation.test.ts` | `CITY-ARCH-R006` |
| Colony state is small in memory | 500 colonies of 20 buildings: resident memory grew 0.079 GB (79 MB) after one tick, including runtime growth. Run, low confidence. | `tests/arch-proto/server-capacity.test.ts` | `CITY-ONLINE-R001.1` |
| Saving 500 colonies of 200 buildings as JSON is quick | Asserted under 60 ms to write and under 60 ms to read. Bound; the times were not recorded. | `tests/arch-proto/server-capacity.test.ts` | `CITY-ONLINE-R009.4` |
| Object pooling lowers allocation and pause time | Not measured. Assertions allow a speed ratio of 0.3 to 1.05; the 1000-entity tick asserts only above 1.05. | `tests/arch-proto/object-pooling.test.ts` | none |
| A WASM hot path is 5x to 7x faster | Not measured. The "WASM" functions are JavaScript mocks that run at about 1x. | `tests/arch-proto/wasm-hotpaths.test.ts` | none |

### Coordinates and precision

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| Double precision holds a 1 m step at half the circumference of a Jupiter-sized body | 1 m step reads exactly 1.0 at 2.2e8 m. Run, but it is double arithmetic and holds by construction. | `tests/arch-proto/coordinate-conversion.test.ts` | `CITY-ARCH-R002` |
| Single precision spacing at city range | Arithmetic, computed for this document: 0.12 mm at 2,000 m, 0.98 mm at 10,000 m, 1.95 mm at 20,000 m, 7.8 mm at 100,000 m. The prototype's own "32-bit" check used double arithmetic and proves nothing. | none (formula) | `CITY-ARCH-R002` (10,000 m vertex limit), `CITY-ARCH-R003` (2,000 m rebase), `CITY-MULTISCALE-R001.5` |
| A blended per-scale coordinate remap is unsound | Found by run: mapping a value into the source scale's range instead of the target's produced negative values at boundaries. A clamp patched it. The remap is not carried forward; positions stay addresses plus local frames. | `tests/arch-proto/coordinate-conversion.test.ts` | `CITY-ARCH-R002` |
| A log-zoom curve crosses six scale boundaries | 1000 zoom steps give 6 transitions. Run, true by construction of the curve. | `tests/arch-proto/coordinate-conversion.test.ts` | none |

### Generation, pathfinding and allocation

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| Terrain grids generate in tens of milliseconds | 50 terrains at 128x128: 324 ms; at 256x256: 1.4 s. Per-terrain times of 21 to 23 ms at 64, 128 and 256 and 2.7 ms at 512 do not scale with size, so they reflect warm-up, not cost. Run, low confidence. | `tests/arch-proto/terrain-generation.test.ts`, `tests/arch-proto/planet-generation.test.ts` | `CITY-PERF-R012.1` |
| Memory for stored heights | 256x256 float32 grid is 256 KB; 50 of them 12.5 MB. Arithmetic. | `tests/arch-proto/planet-generation.test.ts` | `CITY-PERF-R010.4` |
| Pathfinding at four layers stays small | A* on a 10 by 8 room grid under 1 ms; on a 100 by 100 road grid (10,000 nodes) under 15 ms; great-circle distance and a two-body transfer calculation under 0.1 ms each; room, city and planet chained under 10 ms. Bound; actual times not recorded. | `tests/arch-proto/pathfinding.test.ts` | `CITY-TRAFFIC-R008.2` |
| A shared resource pool allocates exactly and deterministically | Demands 300, 300, 400 against 600 available give 180, 180, 240; an owner is served first (500 and 100); 10,000 units at 1,200 demand per tick and no regeneration depletes in 9 ticks; with regeneration 10 it settles at 10; 10 runs give identical results. Run, pure arithmetic. | `tests/arch-proto/resource-pool.test.ts` | `CITY-PLANET-R005.1` |
| A seeded generator replays | A 32-bit linear generator gives no repeats in 100,000 draws and equal sequences from one seed; a second generator ran 1,000,000 calls under 10 ms (asserted). Run in one process only; no second engine was compared. | `tests/arch-proto/seeded-prng.test.ts` | `CITY-ARCH-R001` |
| Planet physics gives sensible values from 0.62 to 24.79 m/s2 | Jump height for a fixed take-off speed: 10 m at 0.62, 0.25 m at 24.79. Terminal velocity 42.8 m/s on Earth and 5.6 m/s in a 65 kg/m3 atmosphere (7.6x lower). Arithmetic from formulas; no physics engine ran. | `tests/arch-proto/planet-physics.test.ts` | `CITY-MULTISCALE-R006.1`, `CITY-PLANET-R001.5` |

### Compression and network

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| Structured state compresses 2x to 5x better than noise | gzip ratio about 100% for random vertex data, 60% to 80% for building parameters, 40% to 60% for colony JSON, 5% to 15% for a delta of 5 in 500. Run with gzip only, on random-valued data; the tests assert looser bounds than these ranges. | `tests/arch-proto/compression-benchmark.test.ts` | `CITY-ONLINE-R002.3` |
| zstd beats gzip | Not measured. The "zstd" arm fell back to deflate level 9, and one other test used an identity wrapper. Every zstd figure in the study is invalid. | `tests/arch-proto/compression-benchmark.test.ts`, `tests/arch-proto/zstd-compression.test.ts` | none |
| Network cost of many colonies | Modelled: 500 colonies at 10 Hz about 1 MB/s, at 1 Hz about 100 KB/s; delivery in a simulated link stays under 2x to 3x the set latency. Message sizes were assumed. | `tests/arch-proto/network-simulation.test.ts` | none (server-to-server; the current budget is per client) |

### Browser prototypes (capability checks and arithmetic)

| Claim | Measured value | Method | Informs |
|---|---|---|---|
| Procedural textures generate in 135 ms | The run filled three buffers (2048, 1024, 512 square) with random bytes on the CPU. It measures an array fill, not a terrain generator. Run, not representative. | `tests/arch-proto-browser/arch-proto.test.ts` | `CITY-MULTISCALE-R004.4` (150 ms budget has no better basis) |
| Geometry streams 100,000 vertices in under 200 ms | The run filled one float array of 300,000 random values. No tile, upload or decode was involved. | `tests/arch-proto-browser/arch-proto.test.ts` | `CITY-MULTISCALE-R004.3` (same caveat) |
| 200 audio voices fit in memory | 200 source nodes were created without error. The "0.34 MB" is 441 samples x 4 bytes x 200 computed on paper. | `tests/arch-proto-browser/arch-proto.test.ts` | `CITY-AUDIO-R002` |
| Four shadow cascades cost 2.3 MB | Computed at 1 byte per texel for 1024, 1024, 512 and 256 square. At 16-bit depth it is 4.6 MB and at 32-bit 9.25 MB. Arithmetic, wrong format assumption. | `tests/arch-proto-browser/arch-proto.test.ts` | `CITY-PERF-R010.2`, `CITY-PERF-R010.4` |
| Instancing reduces draw calls by 90% | The context reports instancing support; "500 buildings in 1 draw call" is true by construction. The browser used software graphics. | `tests/arch-proto-browser/arch-proto.test.ts`, `tests/arch-proto-browser/gpu-integrated.test.ts` | `CITY-PERF-R002` |

### Corrections to figures in the design studies

| Figure in the study | Corrected value | Method |
|---|---|---|
| Horizon distance from 1.8 m: Jupiter 23.4 km, Saturn 21.5 km, Mars 4.1 km, Mercury 3.9 km | 15.9 km, 14.5 km, 3.5 km and 3.0 km (Earth 4.8 km is right). Formula `sqrt(2Rh + h^2)`. Altitude rows for Jupiter are also high: 100 m gives 118 km, not 381 km. | arithmetic |
| Governor actor of 32 inputs, three hidden layers of 64, 10 outputs has 10,891 parameters | 11,082 with biases (10,880 weights and 202 biases); 44 KB as float32. | arithmetic |
| Economy tick for 500 active buildings, 5 workers, about 100 ms | The prototype loop took 0.21 ms. The two differ by about 500x because the prototype is a toy. The real cost is unknown until the real economy code is timed. | comparison of study and `tests/arch-proto/economy-10hz.test.ts` |
| 8K by 4K RGBA texture "256 MB" | 128 MB (8192 x 4096 x 4 bytes). | arithmetic |

## Design decisions carried forward

- Never simulate a colony that has not changed; a demoted colony is a capsule that is rebuilt on promotion. Supports `CITY-ARCH-R006`.
- Time the real economy code, not a stand-in, before any tick-rate or building-count figure becomes a gate. Supports `CITY-ARCH-R006`, no new row.
- Keep economy and character state in fixed point or quantised integers and let only rendering use floats. Supports `CITY-ARCH-R001`.
- Save a seed plus the non-procedural state (edits, commissioned entities, colonies, player), never generated content, and store changes since the seed as a delta. Supports `CITY-RUNTIME-R003.1`.
- Size the demo save for the entity count: about 149 bytes of JSON per record means 16,384 records exceed the 2,000,000 character cap, so large state stores deltas or a binary form. Supports `CITY-RUNTIME-R003.1`.
- Keep a version number, a pure migration per step and a checksum on every save. Supports `CITY-RUNTIME-R004.2`.
- Autosave every 5 minutes and on scale or colony milestones into a ring of 10 slots beside manual slots. No row yet (`CITY-RUNTIME-R003.2` has one slot).
- Compress bulk payloads only with what the platform provides (gzip or deflate in a compression stream); a faster codec needs a WASM decoder and a measured gain first. Supports `CITY-ONLINE-R002.3`.
- Resolve shared-state conflicts by domain: server wins for resources, governance and status; merge by id for inventories and event logs; last write wins for pose. No row yet.
- Serialise contested mining and claims through a server-side lock with a timeout and a lowest-id tie-break, with every conflict logged. No row yet.
- Allocate a shared pool in proportion to demand, serve the owner first, and test depletion with and without regeneration. Supports `CITY-PLANET-R005.1`.
- Run a coarse tier of governance and a fast tier of citizen behaviour at different rates (strategic 0.01 to 0.1 Hz, operational 0.1 to 1 Hz, tactical 1 to 10 Hz). Supports `CITY-NPC-R001.1`, `CITY-ARCH-R006`.
- Activate rigid-body physics only near a surface; analytic orbits elsewhere; gravity and atmosphere density are per-body parameters. Supports `CITY-MULTISCALE-R006.1`, `CITY-ARCH-R006`.
- Draw the horizon as a curved shader from surface scale, flat from approach scale, and cull beyond `sqrt(2Rh + h^2)`. No row yet.
- Evaluate noise on the unit direction in three dimensions so the sphere has no longitude seam. Supports `CITY-PLANET-R002.5`.
- Give the terrestrial archetype an Earth-like relief range (about -11,000 m to 8,850 m) as a starting profile. Supports `CITY-PLANET-R012.3`.
- Pick an on-screen budget for phones from practical draw-call limits of 300 to 1,000 per frame on mobile GPUs (an estimate, not measured). Supports `CITY-PERF-R008`.
- Compare reference cameras pixel by pixel and transient scenes by structure or perceptual hash. Supports `CITY-PERF-R010.6`.
- Run fixed seeds on every change and compare digests across engines. Supports `CITY-RUNTIME-R002.6`.
- Add a text-to-speech option, a reduced-complexity mode and a single-switch input to the accessibility set. No row yet (`CITY-ACCESS-R001` covers motion, colour, captions, screen readers, keyboard and persistence).
- Use WebSocket for transport, with the server as authority and the client predicting its own movement. Supports `CITY-ONLINE-R002.1`, `CITY-ONLINE-R003.1`.

## Upstream engines and tools

The owner reviewed the hand-written physics, navigation and asset steps against permissive upstream projects. Each project now has one tier (constitution R-XIII, `CITY-PACKAGE-R013`). This section records why, what each replaces and what a reference project lends.

### Tiers and licences

| Project | Tier | Licence (verified from the upstream licence file) | Used for | Owner rows |
| --- | --- | --- | --- | --- |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) through [JoltPhysics.js](https://github.com/jrouwe/JoltPhysics.js) (npm `jolt-physics` 1.1.2) | Runtime | MIT (Jorrit Rouwe) | Rigid bodies, the character controller, vehicles, moving-frame interiors | `CITY-AVATAR-R009`, `CITY-ARCH-R003`, `CITY-ARCH-R020` |
| [Recast/Detour](https://github.com/recastnavigation/recastnavigation) through [recast-navigation-js](https://github.com/isaac-mason/recast-navigation-js) (npm `recast-navigation` 0.44.0) | Runtime | Zlib (Mikko Mononen) and MIT (Isaac Mason) | Navmesh tiles per chunk, Detour paths, crowd avoidance | `CITY-TRAFFIC-R008`, `CITY-NPC-R015`, `CITY-ARCH-R020` |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) (npm `meshoptimizer` 1.3.0) | Pipeline | MIT (Arseny Kapoulkine) | Compression (already), simplification for LOD chains, meshlets | `CITY-KIT-R010`, `CITY-KIT-R005`, `CITY-KIT-R022`, `CITY-RENDER-R012` |
| [Material Maker](https://github.com/RodZill4/material-maker) 1.8 | Authoring tool | MIT (Rodolphe Suescun and contributors); no clause restricts exported maps | Procedural PBR materials baked to texture maps | `CITY-KIT-R023` |
| [FastNoise2](https://github.com/Auburn/FastNoise2) 1.1.1 and its node editor | Authoring tool | MIT (Jordan Peck) | Terrain noise node graphs, evaluated by our own Rust in `planet-engine` | `CITY-PLANET-R015` |
| [Effekseer](https://github.com/effekseer/Effekseer) 1.80.8 editor | Authoring tool | MIT (Effekseer Project) | Visual effects | `CITY-KIT-R024` |
| [EffekseerForWebGL](https://github.com/effekseer/EffekseerForWebGL) 1.80.8 | Trial | MIT (Effekseer Project) | Effect playback, measured against the particle system | `CITY-RENDER-R011` |
| [ozz-animation](https://github.com/guillaumeblanc/ozz-animation) | Deferred | MIT | Skeletal animation for large skinned crowds | `CITY-PERF-R015` |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | Reference | MIT | Clipmap terrain design | none; see below |
| [godot_voxel](https://github.com/Zylann/godot_voxel) | Reference | MIT | Chunked voxel streaming and destruction design | none; see below |
| [The Forge](https://github.com/ConfettiFX/The-Forge) | Reference | Apache-2.0 | Renderer architecture; it has no web target | none; see below |

### Why the hand-written physics and navigation give way

- The avatar research chose a small kinematic solver while the city had no combat, joints or destruction. Combat, ragdolls, destruction and explosions now exist under `src/game/physics/`, so the revisit trigger of that decision fired.
- A compiled engine gives stacking, joints, a character controller with stairs and slopes, and a wheeled vehicle controller. Writing these by hand repeats solved work.
- Recast builds a walkable mesh from real geometry with agent radius, climb and slope. Detour gives tiled path queries and a crowd with local avoidance. The hand-written `buildNavmesh`, `hierRoute.find` and `stepCrowd` rows keep their public functions as adapters.

### Determinism findings

- The published `jolt-physics` packages do not set `CROSS_PLATFORM_DETERMINISTIC`. That flag guards native compilers against fused multiply-add and x87 differences. One WebAssembly binary without relaxed SIMD gives the same float results in every engine, so the pinned single-thread `.wasm` is expected to be deterministic across Node and browsers. `CITY-ARCH-R020.4` proves it with a digest fixture; it does not assume it.
- The multithread builds use a job system with nondeterministic order. They are excluded.
- A save holds our fixed-point records, not an upstream state blob. Loading rebuilds the engines in id order. A loaded run therefore matches another load of the same save, not the uninterrupted run, because warm-started contact caches are not saved.
- The `wasm-compat` variants embed the binary as base64 in JavaScript. They bypass the digest check of the loader, so they are excluded.

### Upstream runtime engines

Measured by `tests/bench/upstream.bench.ts` (`CITY-ARCH-R020.7`), which writes `build/bench/upstream.json`. The `phone` rows are Node measurements times the 4 times throttle with the phone scene (100 bodies and 4 vehicles; 500 agents); the real CDP throttle is applied by the browser proof of `CITY-ARCH-R020.8`. Step is the p95 of one tick: 3 physics substeps with 1 character, or one crowd update; the recast tile is one 256 m flat tile through our adapter at 0.32 m cells. Each row is the minimum of 5 bench runs on a shared host whose load average was above 20 (a single run was up to 1.5 times slower; the run-to-run spread of the minimums is under 5%).

Measured against `CITY-PERF-R014.1`: as the bench first found the engines, after the first pass (SIMD build, adapter tuning), and now (the patched build of `packages/jolt-wasm`):

| Measure | Budget (`laptop`) | First found | First pass | Now | Gap now |
| --- | --- | --- | --- | --- | --- |
| jolt step, 200 bodies, 1 character, 8 vehicles | 2.0 ms | 12.4 ms | 7.2 ms | 5.2 ms | 3.2 ms (2.6 times) |
| jolt linear memory after start | 160 MiB laptop, 96 MiB phone | 128 MiB | 64 MiB | 64 MiB | met |
| jolt start | 250 ms laptop, 600 ms phone | 168 ms, 671 ms phone | 152 ms, 608 ms phone | 108 ms, 432 ms phone | met |
| jolt `.wasm` brotli | 1536 KiB for both engines | 500 KiB | 459 KiB | 405 KiB | met (508 KiB with recast) |
| recast crowd step, 2000 agents | 3.0 ms | 7.8 ms | 5.0 ms | 5.1 ms | 2.1 ms (1.7 times) |
| recast 256 m tile | 250 ms | 512 ms | 286 ms | 285 ms | 35 ms (1.14 times) |
| jolt step, `phone` (100 bodies, 4 vehicles, times 4) | 6.0 ms | 22.7 ms | 15.0 ms | 11.7 ms | 5.7 ms (1.95 times) |
| recast crowd step, `phone` (500 agents, times 4) | 4.0 ms | 8.7 ms | 6.0 ms | 5.95 ms | 1.95 ms (1.5 times) |
| recast 256 m tile, `phone` (times 4) | 1000 ms | 2047 ms | 1145 ms | 1139 ms | 139 ms (1.14 times) |

What moved each number:

- **Jolt step 12.4 to 7.2 ms (SIMD, LTO, pointer-keyed lookups), then 7.2 to 5.2 ms (native contact listener).** The published package has no SIMD build; the pinned source built with WebAssembly SIMD and LTO is 1.45 times faster, with an identical state digest in Node, Chromium and Firefox. Patch `0002` of `packages/jolt-wasm/patches` adds `NativeContactListener`: pair filtering by layer, mask and ignore list, contacts and sensor crossings are recorded inside the engine and the adapter reads one buffer per step. The JavaScript listener had cost 1.7 ms of callback crossings; the native one costs nothing measurable (5.2 ms against 5.3 ms with no listener at all), and the state digest is unchanged. Settings changed nothing outside the noise (velocity steps 10 to 5, position steps 2 to 1, no active-edge check, a larger speculative distance, a coarser height field block, fewer bits per sample), and sleeping does not help, because the 95th percentile tick is the pile-up while the bodies land (the first 60 of 100 ticks): about 25% box-box and box-triangle narrow phase, 10% contact solver, 8% height field and wheel ray casts.
- **Jolt memory 128 to 64 MiB.** The build starts at 64 MiB and may grow. Patch `0001` exposes `mTempAllocatorSize`, so the temp allocator is the 8 MiB of `CITY-AVATAR-R009.1` instead of the engine's 10 MiB.
- **Jolt start 152 to 108 ms.** Patch `0003` trims the generated bindings to the 165 of 367 interfaces the adapter uses: the glue shrinks from 971 KB to 453 KB and the module from 2.45 MB to 2.13 MB, and the generated binding setup was the largest part of the start. The digest is unchanged.
- **Recast tile 540 to 286 ms.** The monotone partition replaces the watershed; the watershed took 237 of 510 ms. The rest at 0.32 m cells (800 by 800 cells): rasterising 44 ms, span filters 31, compact heightfield 31, erosion 30, detail mesh 68, contours and polygons 35.
- **Recast crowd 9.2 to 5.0 ms.** Neighbour grid cells of 3 m instead of 0.9 m (1.3 ms), and 5 directions on 1 ring over 2 refinements for avoidance (3 ms). With every update flag off a 2000 agent update still costs 4.7 ms, so the floor of Detour's per-agent corridor, steering and collision work is above the 3 ms budget.
- **Recast on SIMD.** A build of the same source with `-msimd128` changed the crowd step by under 7% and the tile build not at all, so the engine stays on the published bytes.

The package and the build: `@knuckles-team/arbora-city-jolt` is built by `scripts/build-jolt-wasm.sh` from `packages/jolt-wasm/build.lock.json` (source commits, emsdk 6.0.13, the commands, the digest of each of 4 patches and of each output file). Clean builds of the final series (patches, single-thread and threaded modules) in two separate work directories, each with a fresh emsdk install, are byte-identical in every output file and in the lock, and a CI job rebuilds from the lock and fails on any digest difference. The publish step is written (`.github/workflows/jolt-release.yml`) but has not run: the first publish of a package the registry does not know needs the repository secret `NPM_TOKEN` and the one-time trusted-publisher registration by the owner, and `pnpm-lock.yaml` of the main package gains the alias entry only after that publish. The shared npm lane checks the tag against the package version as `v` plus the version, so the tag `jolt-wasm-v*` of the workflow needs the lane to accept a prefix, or the package needs a `v` tag of its own repository.

The threaded Jolt build (pthreads over shared memory), measured with the bench scene:

| Job threads besides the caller | p95 of a 3 substep tick, best to worst of 6 interleaved runs | Median tick |
| --- | --- | --- |
| 0 (single-thread module) | 5.0 to 6.6 ms | 2.9 to 3.6 ms |
| 2 | 2.7 to 5.8 ms | 1.6 to 3.5 ms |
| 4 | 2.3 to 4.4 ms | 1.5 to 3.2 ms |

- The results are bimodal on this host: a run either gets the parallel speedup (2.3 to 3.1 ms) or loses it (4.3 to 5.8 ms), depending on where the host places the worker threads, so the threaded step cannot be budgeted below about 4.5 ms without controlling the cores.
- The state digest of the 1200 tick scene is `69b1450bdc49608f` at 0, 1, 2 and 4 job threads in Node, Chromium and Firefox, and equals the single-thread digest of the fixture (`tests/engine/arch/upstreamThreads.test.ts`, `e2e/upstream.browser.ts`). Jolt's job system gives the same result at every thread count; our adapter sorts contacts by id.
- Start grows by 40 to 70 ms (module with a worker pool of 4, patch `0004`) and the module is 2.17 MB. WebKit does not run the threaded build.
- The page must be cross-origin isolated: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless` in Chromium and Firefox) on the document and on the worker script, and every cross-origin subresource (kit assets, tiles, fonts, images) must send `Cross-Origin-Resource-Policy` or CORS. A host that embeds the page in an iframe must be isolated itself and grant `allow="cross-origin-isolated"`; an embedding page that is not isolated cannot create a `SharedArrayBuffer`, so the single-thread module must stay the fallback. The adapter takes `workerThreads` in `PhysicsSettings` (default 0), the bench records `variant` and `threaded` per Jolt row, and the loader serves only the single-thread module, so the profile shows which build ran. Turning the threaded module on in the product needs row changes: `CITY-ARCH-R020.4` (single-thread builds only, no `SharedArrayBuffer`), `CITY-ARCH-R020.1` (the one file the loader copies), and a host requirement row for the isolation headers.

Remaining gaps and the spec options that close them (none is in place; the rows and budgets are the owner's):

- **Jolt laptop step, 5.2 against 2.0 ms (gap 3.2 ms).**
  - Threaded build with 4 job threads: 2.3 ms at best (gap 0.3 ms), 4.4 ms when the host places the threads badly. Cost: the isolation headers and the row changes above; no gain on WebKit and iOS; 4 more workers; start 40 to 70 ms later. It does not meet 2.0 ms by itself.
  - A settled-scene budget: the median tick of this scene is 2.9 to 3.1 ms single-thread (1.5 to 2.0 ms with job threads), because the 8 driven vehicles never sleep. A budget on the median of the settled scene with job threads would hold; a budget on the single-thread median would not.
  - A smaller scene: the step is linear in the load, 5.3 ms at 200 bodies and 8 vehicles and 2.9 ms at 100 bodies and 4 vehicles, so 2.0 ms single-thread is about 60 colliding bodies and 2 vehicles. Cost: the rows that name 200 bodies and 8 vehicles (`CITY-ARCH-R020.7`, `CITY-PERF-R014.1`).
- **Jolt phone step, 11.7 against 6.0 ms (gap 5.7 ms).** The phone scene needs 1.5 ms on the laptop: about 40 bodies and 1 to 2 vehicles single-thread. Job threads do not help on iPhone (no threaded WebKit build) and Android phones are not modelled by the throttle.
- **Recast crowd, 5.1 against 3.0 ms (gap 2.1 ms).** One crowd update costs about 1.2 ms plus 1.8 ms per 1000 agents (measured: 500 agents 1.5 ms, 1000 agents 2.6, 1200 agents 3.0, 1500 agents 3.7, 2000 agents 4.8).
  - `crowdAgents` 1200 on `laptop` meets 3.0 ms with no margin; 1000 gives 2.6 ms. Cost: 40 to 50% fewer simulated pedestrians on a laptop; the phone profile already runs 500.
  - Staggering (half the agents per tick, 1000 per update at 2.6 ms): each agent steers at 10 Hz instead of 20 Hz, and two half crowds stop avoiding each other, so one crowd with two priority groups needs a fork of Detour or a row change to `CITY-TRAFFIC-R008.3`.
  - 0.4 m cells with a simplification error of 1.0 cell (below) also lower the crowd step to 3.6 ms (0.6 ms above budget) because the mesh has fewer polygons.
- **Recast tile, 285 against 250 ms (gap 35 ms), phone 1139 against 1000 ms.** Every stage is linear in the 640 000 cells, so 0.4 m cells (640 by 640 cells, a 256 m tile is still exact, so neighbouring tiles abut) meet both profiles. Measured on the bench tile: 0.4 m cells alone 186 ms (phone 744 ms); 0.4 m cells with a simplification error of 1.0 cell 131 ms (phone 526 ms), crowd 3.6 ms (phone 3.4 ms). What they lose:
  - The erosion radius is `ceil((0.3 m + simplification error times cell) / cell)` cells, the slack that keeps simplified polygons 0.3 m clear of boxes. Today (0.32 m, error 1.3 cells) that is 3 cells, 0.96 m per side, and the narrowest walkable strip a 12 m passage keeps open is 2.45 m wide (measured with a strip between two plazas at 0.05 m steps). A walkable strip, alley or pier deck narrower than 2.45 m is already closed today; the 0.3 m agent radius alone would allow 0.6 m.
  - 0.4 m cells with the error left at 1.3 cells: 3 cells are 1.2 m per side and the narrowest open strip becomes 3.25 m, so every walkable strip between 2.45 and 3.25 m wide closes. That includes the sidewalks, alleys between buildings and pier decks of that width.
  - 0.4 m cells with the error at 1.0 cell: the erosion is 2 cells, 0.8 m per side, and the narrowest open strip stays 2.45 m, so no passage is lost. The polygon edges snap to a 0.4 m grid instead of 0.32 m (0.08 m coarser) and the simplification is 1.0 cell (0.4 m) instead of 1.3 cells (0.42 m). With these two numbers in `NAV_CONFIG` all of `tests/engine/traffic`, `tests/engine/nav` and `tests/game` pass except `tests/engine/traffic/navConfig.test.ts`, which pins the numbers of `CITY-TRAFFIC-R008.7`; the recipe version changes, so cached tiles rebuild, and the recast digest of `tests/fixtures/upstream-digest.json` is regenerated.
  - Dropping the three span filters (31 ms) would meet 250 ms at 0.32 m cells but changes which pier edges are walkable.

Measured table of this pass (`tests/bench/upstream.bench.ts`, minimum of 5 runs; the `phone` start and step rows are Node times 4):

| Engine | Profile | `.wasm` bytes | Brotli bytes | Start ms | Memory MiB | Step ms |
| --- | --- | --- | --- | --- | --- | --- |
| jolt | laptop | 2131413 | 414516 | 108 | 64 | 5.16 (200 bodies); threaded 2.3 to 5.2 (2 and 4 job threads) |
| jolt | phone | 2131413 | 414516 | 432 | 64 | 11.71 (100 bodies) |
| recast | laptop | 340097 | 105092 | 28 | 64 | 5.09 (crowd 2000); tile 285 |
| recast | phone | 340097 | 105092 | 113 | 64 | 5.95 (crowd 500); tile 1139 |

### What the reference projects lend

- **Terrain3D (clipmap terrain).** Borrow nested clipmap rings around the camera with a fixed vertex count per ring, and geomorphing between rings so a level change never pops. Borrow the split of one height source into collision regions near the player and render-only rings further out. Do not borrow its region texture layout: our planet uses cube-sphere tiles and the shared height field of `CITY-PLANET-R002.5`. Candidate rows: `CITY-PLANET-R002.2` and `CITY-ARCH-R005`.
- **godot_voxel (voxel streaming and destruction).** Borrow chunked storage with a fixed block edge (16 voxels), a load radius with hysteresis, and a priority queue that loads the blocks under the player first. Borrow edits stored as sparse deltas over the generator output, so a dig saves only what changed. Borrow mesh rebuilds of the touched block and its neighbours only. Candidate rows: the mining and digging rows of `CITY-EXPLORE`, and the save delta rule of `CITY-RUNTIME-R003.1`.
- **The Forge (renderer architecture).** It has no web target, so nothing ships from it. Borrow the frame graph discipline of declared pass inputs and outputs, the triple-buffered per-frame resources, and the visibility buffer idea for many small meshes. Candidate rows: `CITY-RENDER-R007` and `CITY-RENDER-R012`.
- **ozz-animation (deferred).** Borrow nothing until `CITY-PERF-R015` fires. Its sampling and blending jobs on structure-of-arrays data are the reason it is the candidate.

## Rejected

- A blended coordinate remap between scales: it produced out-of-range values and is replaced by addresses and local frames.
- Treating the prototype tick times as validation of the 10 Hz city update: they time a toy loop about 500 times cheaper than the study's own estimate.
- Any claim about zstd, WASM speed-ups, object pooling gain or `structuredClone` speed: none was measured.
- The "77 exabyte" texture framing: tiles are generated from the body-fixed height field on demand, so no planet-sized texture is ever stored.
- A 59 to 299 MB static audio library: every sound is synthesised and no audio file ships (`CITY-AUDIO-R001.7`).
- An audio engine budget of 50 to 150 MB: unmeasured, and the pool is capped at 6 MB on a phone (`CITY-AUDIO-R002`).
- A 32-core shard with 64 GB, a message bus and auto-scaling per planet: it contradicts the 4 GiB target and is out of scope (`CITY-ONLINE` Assumptions).
- A server memory plan of 400 MB for 50 players and 10 colonies: the per-colony figures disagree by 10x inside the same study.
- The multithread and base64-embedded builds of the upstream engines: they break replay or bypass the digest check (`CITY-ARCH-R020.4`).
- A schema-less binary map format for the wire: the typed codec of `CITY-ONLINE-R002.1` is smaller and checked.
- Shared memory between server colonies: the server is one process, so there is no boundary to cross.
- Online reinforcement learning with a shared critic per settlement in the browser: see the governance findings; it breaks replay and the save cap.
- Offline play with later merge of divergent world state: the session server is the only authority, and saves conflict by revision (`CITY-ONLINE-R010.2`).
- A dev-sandbox plan for the platform auth chain and a playtest harness built on it: tooling, not architecture, and it names private services.
- Proposed multi-browser and multi-GPU test matrices and benchmark runtimes: estimates with open TODOs and no measurements.
