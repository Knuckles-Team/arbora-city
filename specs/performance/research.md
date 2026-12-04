# CITY-PERF — Research

## The empty city misses 120 fps at p95 on a desktop GPU (measured)

Measured with `pnpm run perf:frame` (`CITY-PERF-R014.6`) on a desktop-class GPU (GTX 1080), Chromium with the GPU on,
vsync and the frame-rate limit off, 1920 by 1080, `desktop` profile, tier `high`, seed 42, scenario `outage`, no crowd.

Baseline: frame p50 6.9 to 7.0 ms, p95 9.6 to 9.9 ms. The main thread idles 0.3 percent of the time: the frame is bound by
main-thread work in the node renderer, not by the GPU. The p95 target of `CITY-PERF-R016` is 6.67 ms.

The scene holds 1,894 objects: 673 meshes (25 instanced, none batched, 68 skinned), 456 shadow casters, 207 materials,
230 geometries, and every object has `matrixAutoUpdate` on. The last pass reports about 330 draw calls and 70,000
triangles. The cost is the per-object overhead of the renderer across its passes, not raw draw count or triangles.

Profile of the main thread (CPU sampling at 100 microseconds, 15 s, ms per frame of 7.5), attributed leaf-first:

| Rank | Cause | ms per frame | Share | Fixed by |
|---|---|---|---|---|
| 1 | Per-object draw submission in the node renderer (state compare, bindings, uniforms) | 3.4 main pass, 0.4 post | about 50% | `CITY-PERF-R016.3` |
| 2 | Matrix updates: 17 hidden character rigs (about 1,500 of the 1,838 objects) updated bone by bone, and the scene walked again by each nested render call | 1.1 | 15% | `CITY-PERF-R016.1` |
| 3 | Particle CPU: rain emit and `spawnParticles` 0.44, `dropOldest` 0.40 (a full copy of every array per call at the cap), `updateParticles` 0.59. Rain was emitted per frame, so a faster display made heavier rain: the system sat at its 20,000 cap | 1.1 | 14% | `CITY-PERF-R016.2` |
| 4 | Shadow-map pass, 456 casters, redrawn on a share of frames | 0.8 (0.4 of it matrices) | 11% | `CITY-PERF-R016.4` |
| 5 | Native driver time (GL binding calls) | 0.6 | 8% | follows from rank 1 |
| 6 | Scene traversal, culling, sorting | 0.4 | 5% | `CITY-PERF-R016.3`, `.4` |
| 7 | The city's own per-frame scene updates | 0.25 | 3% | none planned |
| 8 | Interface, labels, frame budget, garbage collection | 0.15 | 2% | none planned |

The main thread no longer steps the simulation: the worker mirror (`onWorld`, `apply`, `interpolate`) costs about 0.12 ms
per frame, so removing frame-loop simulation work gains nothing for frame time.

The p95 tail is not one spike. The slowest 7 percent of frames average 8.7 ms against 5.2 ms for the rest, and the extra
2.7 ms sits in the main scene pass and 0.4 ms in the shadow pass. Lowering the steady cost lowers the tail with it.

Crowd: the shipped renderer draws no crowd agents. A stand-in of N instanced capsules in the city scene (one draw call, a
matrix write per agent per frame) adds 0.3 ms at 4,000 agents, so a crowd cap does not limit the frame while the crowd
is drawn that cheaply. The crowd step on the simulation thread is 1.3 ms (1,400) to 5.0 ms (4,000) at p50 of a 50 ms tick.
