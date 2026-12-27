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

## Measured series, one fix at a time

`pnpm run perf:frame -- --crowd 0`, 20 s of intervals without the profiler, desktop profile, tier `high`, the same GPU,
one run per row except where noted. Run-to-run noise is about 0.15 ms at p95.

| State | Frame p50 | Frame p95 | Render objects | Matrices | Particles | Draw |
|---|---|---|---|---|---|---|
| Before the fixes | 6.38 ms | 8.47 ms | 652 | 1.14 ms | 1.11 ms | 2.90 ms |
| One matrix walk, hidden rigs detached (`R016.1`) | 5.41 ms | 7.24 ms | 329 | 0.18 ms | 1.10 ms | 2.81 ms |
| Particles by time, cheap drop and compaction (`R016.2`) | 4.68 ms | 6.63 ms | 329 | 0.16 ms | 0.48 ms | 2.76 ms |
| Houses and bus shelters batched (`R016.3`, first half; three runs) | 4.56 to 4.68 ms | 6.52 to 6.72 ms | 273 | 0.14 ms | 0.47 ms | 2.6 ms |

Batching 56 objects of houses and shelters changed the frame by less than the noise: the renderer's cost per object is
smaller than first estimated (about 5 microseconds), and the shadow and post passes repeat the work of the objects they
draw. The p95 target of 6.67 ms is inside the noise of the last three rows.

## Measurement method (stable numbers)

Identical code gave 6.35 to 7.37 ms at p95 with the CPU frequency governor on `powersave`, which is too wide to judge a
change of 0.2 ms. The reference GPU host now measures like this:

1. Set the CPU governor to `performance` on every core (`cpupower frequency-set -g performance`, needs root) and confirm
   with `sort /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor | uniq -c`.
2. Check that nothing else is busy: `ps -eo pcpu,comm --sort=-pcpu | head`. On this host the cluster agents, kubelet and
   the craft stack idle at 1 to 6 percent of one core each; a run starts only when the load average is under 1.
3. Run `pnpm run perf:frame -- --crowd 0 --seconds 20` five times and report the median of the five p95 values, with the range.

Result with the reserved-plot markers batched (207 render objects): p95 6.15, 6.20, 6.32, 6.33, 6.36 ms; median 6.32 ms.
p50 4.34 to 4.46 ms. The run-to-run spread falls from about 1.0 ms to 0.2 ms, and the rollup target of 6.67 ms holds on
the median with 0.35 ms of margin.

## Shadows (R016.4)

The 63 building meshes were 63 of the 97 shadow casters. Baking them into one proxy cut the casters to 20 and the shadow
section from 0.45 to 0.44 ms, within noise: the cost was not the draws. A CPU profile of the shadow pass put its time in
`_projectObject`, `updateForRender` and `getForRender`, which run for every object of the scene (208), caster or not. Restricting the
shadow camera to layers 1 and 2, with every caster on layer 2, skips those for the non-casters: shadow 0.45 to 0.37 ms and
the median of five p95 values 6.32 to 6.03 ms (5.86, 6.01, 6.03, 6.03, 6.23; p50 4.18 to 4.35 ms; governor `performance`).

A cached static shadow map was designed and rejected: it needs the static depth copied under the dynamic pass each frame,
and the WebGL backend of the node renderer has no depth-texture copy.

Upper bound for the remaining shadow cost: the shadow pass is still a second walk of the scene (traverse, render list,
render-object lookup per caster), at about 0.37 ms. Cutting it further needs fewer objects in the scene, which is
`CITY-PERF-R016.3` (render objects 208, draw 2.4 ms).

## Section budgets (median of five plus 20 percent)

The section bars of `CITY-PERF-R016.1` to `.4` were estimates that served the frame target, which holds. They are now
derived like the CI stage budgets: the median of five 20 s runs on the reference GPU host (governor `performance`, crowd 0,
`desktop` profile, tier `high`) plus 20 percent, enforced by `perf:frame --assert`, and only tightened from here.

| Section | Runs | Median | Budget |
|---|---|---|---|
| Frame p95 | 6.19, 6.17, 6.34, 5.97, 6.12 ms | 6.17 ms | 6.67 ms (the frame target, not derived) |
| Matrices | 0.11, 0.11, 0.11, 0.11, 0.10 ms | 0.11 ms | 0.13 ms |
| Particles | 0.47, 0.47, 0.48, 0.47, 0.48 ms | 0.47 ms | 0.57 ms |
| Shadow | 0.37, 0.37, 0.37, 0.38, 0.36 ms | 0.37 ms | 0.45 ms |
| Draw | 2.45, 2.48, 2.48, 2.44, 2.43 ms | 2.45 ms | 2.95 ms |
| Render objects | 208 in every run | 208 | 250 |
| Shadow casters | 20 in every run | 20 | 24 |

## Buildings batching is dropped

Hiding the 14 building groups (77 meshes) in a probe lowered draw from 2.3 to 1.6 ms and p95 from 6.3 to about 5.1 ms, so that
is the ceiling for any building work. Only the cores and walls could batch: each window mesh carries a per-building
emissive texture that changes every frame, and each roof a per-building flash intensity. Cores and walls are 28 of the 77
meshes, about 0.25 ms, and batching them means an instance table in the picking path and per-frame instance matrices
during layout edits and construction. With the frame target met with margin, that is not worth the risk, so `CITY-PERF-R016.3`
covers the houses, the shelters and the markers.

## The far terrain ring budget comes from the frame, not from a measurement

Question: what time may the far terrain rings cost?

Resolution: the specs state no figure for ring work, so it is derived from the product requirement. The city holds 120 fps
(`CITY-PERF-R016`), a frame of 8.33 ms. Ring work runs on the main thread inside `updateChunks`, so any single
`terrainRings.update` call that is longer than its share of the frame drops frames. `CITY-PERF-R014.1` gives dynamic props a
quarter of the frame; ring work takes the same share, 2 ms per call. The budget is the slowest single call while the rings of
the whole island build from a cold start, because a cold start and a camera jump are the cases that stall.

The percentile follows the target: the 120 fps rows state p95 (`CITY-PERF-R016`), so the p95 of the call times is held to the
budget. A first call that took 8.7 ms was a visible hitch, so world load now does the warm-up (plot means, 56 rings over the
branches of the height function, the scan), and the test also holds the slowest in-game call to 2 ms. The slowest call is the
best of five cold builds: a collector or scheduler pause lands in one build, a real regression in all five.

Cause of the remaining spikes: a run with the performance observer on showed the calls over 1.5 ms were the calls that
overlapped a collection (11 of 14, 1 of 1 and 2 of 2 in three passes). The pauses were 0.6 to 3 ms, 12 a pass. The drop pass
iterated the ring map, which allocates an entry array per ring on every call (up to 1,024 a call), and every built ring
allocated a mesh, a geometry, a position array and a bounding sphere. After the drop pass walks a typed list and the meshes,
geometries and positions are allocated at creation, a pass has 3 scavenges of 0.4 to 0.6 ms and no call over 1.5 ms overlaps
one; a clean pass's slowest call is 0.7 to 0.8 ms and the p95 is 0.3 to 0.4 ms. `steady_state_update_allocates_nothing`
guards the cause.

Evidence and consequence: `update` once built every missing far ring in one call. A development host measured 2.4 to 3.1 s for
the 1,024 chunks, about 2.4 ms a chunk, because each ring generated a full 65 by 65 chunk and kept every fourth sample. That was
about 300 frames in one call. `CITY-PERF-R012.7` builds one ring per call from the 17 by 17 ring samples only. The plot-mean
lookup used a string key per height sample, which made chunks under a district plot ten times slower; it is now one array
slot per plot. The budget was not widened to fit the code.

## Fill rate at the overview scale (measured)

Question: is the overview frame fill-rate bound, and how does frame time scale with resolution? The
measurement feeds the dynamic-resolution decision (the `CITY-ARCH-R016` profiles and `frameBudget.ts`):
if the frame is fill bound, resolution scaling is the dominant lever, and the adaptive `renderScale`
state machine reads it against the frame budget.

Method: one page, demo source, seed 42, quality high, profile desktop, the software profile under
swiftshader, the clock paused (a static scene), tier pinned low. One page with `setViewportSize`
between samples — the page's ResizeObserver drives `renderer.onResize`, so the drawing buffer really
rescales — 15 s to settle, then `requestAnimationFrame` frames counted over a 12 s wall-clock window.
The engine's own `frameMs` cannot carry these numbers: `dt` is clamped at 100 ms, so every slow frame
reads exactly 100.00. The round trip back to the first viewport is the drift control.

| Viewport | Pixels | fps visit 1 | fps visit 2 |
|---|---|---|---|
| 640 × 360 | 230 k | 19.8 | 21.1 |
| 1280 × 720 | 922 k | 3.2 | 1.8 |
| 1920 × 1080 | 2 074 k | 1.2 | 1.4 |

Findings: frame time grows superlinearly with pixel count — 9× the pixels cost about 15× the frame
time (about 49 ms at 360p, 400 ms at 720p, 760 ms at 1080p), so the overview frame is fill bound
under the software rasterizer: shading dominates and submission does not. Draw calls are not the
driver: they stayed in the 1 k to 2 k range across the whole run while fps moved 15×, and the last
360p sample (2 269 draw calls, the most of the run) still ran at 21 fps. The 360p and 1080p round
trips agree within 7 to 15 percent; the 720p pair is the noisy one (3.2 against 1.8) and is recorded
as measured.

One caveat on the engine's own readout: `getPerf`'s `avgFps` stayed near 20 through the slow samples,
because the budget monitor records only frames under 200 ms (`render3d.ts`) and a 1080p frame takes
700 to 820 ms. The numbers above are wall-clock rAF counts, not the monitor's.

Evidence and consequence: the absolute fps belong to the software profile — swiftshader rasterizes on
the CPU. What the dynamic-resolution decision takes is the regime: the overview frame is fill bound,
and resolution scaling moves frame time superlinearly, more than the pixel count alone predicts. One
step from 1080p to 720p already halves frame time here (about 760 ms to about 400 ms), and the step
from 720p to 360p is worth about 8×. The adaptive `renderScale` lever reads exactly this against the
frame budget. The protocol — one page, resize between samples, frozen clock, round-trip control — is
reusable for the resolution lever's budget tests.

## The planet frame budgets (owner standard)

The owner target is 120 frames per second with photoreal detail at close range. So the planet view has a frame p95 of at
most 8.33 ms at 2560 by 1440 with the upscaler on. At 3840 by 2160 it has 16.67 ms with the upscaler and 21 ms without
it. All GPU memory of the view is at most 3200 MiB, which is 39 percent of the memory of the planet reference GPU host.
That host is a desktop-class discrete GPU with 8 GB of video memory, the class that a runner offers.

The memory table follows from that class. Targets and history (256 MiB), textures (256), water (96), air (64) and the reserve (96)
depend on the output size and not on the GPU, so they stay the same on every desktop. Plants need 448 MiB: 16 MiB of instances
for one million plants, and shapes and far cards of the species in view. The ground store takes the rest of 1984 MiB. It degrades
softly: a full store makes the view one step coarser (`CITY-PLANET-R020.6`). The other 4992 MiB belong to the screen, the
browser, other programs and the fragmentation of the driver. The frame target does not follow from the memory. When the class
misses it, the gate reports the number and the release does not claim the target (`CITY-PERF-R019.9`).

A target for the frame needs a share for each system, because eleven systems with a comfortable ceiling each would add up to
more than two frames. `CITY-PERF-R019.1` gives the shares and they add up to 8.33 ms. `CITY-PERF-R019.4` gives a ceiling for
each system in its own worst scene. The ceilings do not add up to a frame, and the governor of `CITY-PERF-R019.2` covers the
moments when two worst cases meet.

The measurement is `pnpm run perf:planet` (`CITY-PERF-R017.1`): 20 s of raw per-frame intervals per
resolution, no profiler, the same governor and idle discipline as the city measurement (performance
governor, load average under 1), applied on the planet reference GPU host. The p95 of a run is the
nearest-rank 95th percentile of the raw intervals: with N sorted intervals, the value at rank
`ceil(0.95 x N)`; no binning and no averaging, because the tail is what the budget judges. The
census counts every GPU buffer and texture of the view at its creation and release.

The numbers are the owner's standard, not a measurement of this code: no planet frame has been
recorded yet, and the rows are implementation-ready so the first run of the bench reports against
them.

## The water family budgets (owner standard)

The water budgets are the owner's standard for the hydrology work of `CITY-PLANET-R016`: the
survey, the basin recomputes an edit causes, the transient simulation and the water pass all hold
their latencies on the planet reference GPU host, and the water costs at most 2 ms p95 over the same
dry frame. The stated targets: a cold full survey p95 of at most 2000 ms (the one-time load cost), a
local-edit basin recompute p95 of at most 50 ms and a 1 km brush recompute p95 of at most 5000 ms
(the edit layer's convergence budgets, measured here), a transient-simulation pass p95 of at most
4 ms per frame at the high tier with WebGPU, and a water overhead of at most 2 ms p95 over the dry
frame with the planet frame budgets still holding.

The measurement is `pnpm run perf:water` (`CITY-PERF-R018.1`): 20 s of raw per-frame intervals with
the water on and with the water off, 20 cold survey durations and 20 basin-recompute durations, no
profiler, the same governor and idle discipline as the planet measurement. Every p95 is the
nearest-rank 95th percentile of the raw values: with N sorted values, the value at rank
`ceil(0.95 x N)`; no binning and no averaging. The simulation budget is tier-gated to the high
tier: the low tier never runs the transient simulation and keeps the equilibrium water only, so a
weak host pays nothing for it and the water pass budget of `CITY-PERF-R010.1` (the drawing pass)
is untouched.

The numbers are the owner's standard and standard hydraulic geometry, not a measurement of this
code: no water frame has been recorded yet, and the rows are implementation-ready so the first run
of the bench reports against them.

## Grounding

- The render budget rows: `CITY-PERF-R001` to `CITY-PERF-R009`.
- The pass timing rows: `CITY-PERF-R010.1` to `CITY-PERF-R010.6`.
- The debug rows: `CITY-PERF-R011.1` to `CITY-PERF-R011.7`.
- The terrain rows: `CITY-PERF-R012.1` to `CITY-PERF-R012.7`.
- The telemetry rows: `CITY-PERF-R013.1` to `CITY-PERF-R013.6`.
- The budget and frame rows: `CITY-PERF-R014.1` to `CITY-PERF-R016.4`.
- The planet frame rows: `CITY-PERF-R017` to `CITY-PERF-R017.4`.
- The planet system rows: `CITY-PERF-R019.1` to `CITY-PERF-R019.11`.
- The water family rows: `CITY-PERF-R018` to `CITY-PERF-R018.4`, on the hydrology survey and the transient window of `CITY-PLANET-R016`.
- The bound suites carry `CITY-PERF-R001` to `CITY-PERF-R016.4` under `tests/engine/perf/`, `tests/perf/` and `e2e/perf.browser.ts`, and `CITY-PERF-R017` to `CITY-PERF-R018.4` under `tests/package/`.

## Assumptions

- A-1: Nine legacy rows keep their clauses; the four malformed triggers and four multi-outcome outcomes were rewritten. Status: resolved-by-fact `CITY-PERF-R016.1`. Decision: the budgets stay in the rows.
- A-2: Four rows carried their refusal codes in code spans. Status: resolved-by-fact `CITY-PERF-R014.2`. Decision: the clauses carry the bare codes.
- A-3: The measurement medians, the before figures and the screenshot agreement stay in research.md. Status: resolved-by-fact `CITY-PERF-R016.4`. Decision: the rows keep one budget figure each.
- A-4: The telemetry rows are planned until their files land. Status: resolved-by-fact `CITY-PERF-R013.1`. Decision: the clauses state the specified behaviour.
- A-5: The water numbers (a 2000 ms survey p95, 50 ms local and 5000 ms brush recompute p95, a 4 ms simulation pass p95, a 2 ms water overhead p95) come from the owner standard and standard hydraulic geometry, not from a measurement on this host. Status: resolved-by-fact `CITY-PERF-R018.2`. Decision: the rows carry the numbers and the first `pnpm run perf:water` run reports against them.
- A-6: The shares of the planet systems are design values and no measurement of this code. Status: decided D-5. Decision: the first runs of the bench may move time between shares, and the sum stays 8.33 ms.
- A-7: A runner with the reference GPU class is available to CI. Status: decided D-6. Decision: until it runs, the release check reports `not measured`, which blocks a release that claims the planet view.

## Gap sweep

- crud: `CITY-PERF-R013.4` (the report is generated, exported and sent).
- consumers: `CITY-PERF-R010.5` (the tier controller consumes the GPU p50).
- config: `CITY-PERF-R014.1` (each profile holds the upstream budget numbers).
- docs: n/a: the row text names the figures.
- observability: `CITY-PERF-R011.1` (the HUD shows the pass breakdown).
- security-privacy: `CITY-PERF-R013.3` (no event holds chat text).
- performance: `CITY-PERF-R010.1` (the pass budgets sum to the frame target).
- deploy: n/a: the family ships in the package build.
- non-goals: n/a: the family measures the frame and edits no facts.

## Contradictions

- same-repo: none found; the rows agree with the rollups.
- cross-repo-index: none found; no row cites a row of another repository.
- constitution: none found; the family holds no network code.
- ecosystem-boundaries: none found; the family owns the render budgets in this repository.

## Decisions

- D-1: The budgets in the rows are gates and the medians live in research.md.
- D-2: One matrix walk serves every nested render pass of the frame.
- D-3: The water measurement uses the same nearest-rank p95 rule and the same planet reference GPU host as the planet frame budgets; discrete operations (the survey, the recomputes) take the nearest-rank p95 of their raw durations, frames take the nearest-rank p95 of their raw intervals.
- D-4: The transient-simulation budget is tier-gated to the high tier with WebGPU: the low tier keeps the equilibrium water only, a weak host pays nothing for the simulation, and the water pass budget of `CITY-PERF-R010.1` (the drawing pass) is a separate pass the family does not change.
- D-5: Shares add up to the frame, and ceilings guard single systems. One number cannot do both.
- D-6: A result that was not measured never counts as a pass.
- D-7: The governor lowers looks and never play. Two players with different devices must see the same threats.
- D-8: The device class is chosen once at start by features, limits and memory, never by the name of a device.
- D-9: An overrun is a record, not an alarm: the measured number is written per scene and per device class, the report reads it, and no design value is restated in the record (`CITY-PERF-R021`).

## Alternatives

- A cached static shadow map. Rejected: the WebGL backend cannot copy a depth texture.
- Building batching for the building groups. Rejected: the per-building textures make it not worth the risk.
- Transient water simulated at every quality tier. Rejected: weak hosts pay the compute for a feature the low tier never draws; the equilibrium survey is the water authority and the low tier keeps it.
- Running the hydrology survey inside the frame loop. Rejected: the survey is the one-time load cost and the budget judges it as a discrete operation; inside the frame it would pollute the frame budgets and hide the recompute latency the rows gate.
- One frame number without shares. Rejected: no one could tell which system broke it.
- Timing by the clock of the page around a submit. Rejected: it measures the queue and not the work.
- A planet view with half the features on phones. Rejected: the memory of a page on a phone does not hold the ground store, and the native app does it better.
- Softening an overrun number in the record. Rejected: the record exists so the overrun stays visible; a softened number hides the budget it measures.

## External sources

| Subject | Source, read on 2026-12-21 | Used for |
|---|---|---|
| Rounding of GPU timestamps to 100 microseconds and the developer flag | [browser developer features](https://developer.chrome.com/docs/web-platform/webgpu/developer-features) | `CITY-PERF-R019.5` |
| Cost of table-based sky and air on a desktop GPU | [doi 10.1111/cgf.14050](https://doi.org/10.1111/cgf.14050) | `CITY-PERF-R019.1` |

The overrun record of `CITY-PERF-R021` holds measured values only: no external source is cited, and the numbers of a run belong to that run.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: The medians, the before figures and the screenshot agreement stay out of the row outcomes. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 52 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: Independent review marked 4 row(s) in this spec whose acceptance cited a bound test absent from the repository as `(planned)` — the test is missing behaviour the owning change adds; each cited test was verified genuinely absent (file missing, or present with no matching test title). First affected row: CITY-PERF-R010. Closed by: CITY-PERF-R010
