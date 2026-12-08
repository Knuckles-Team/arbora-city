# Arbora City improvement plan

Draft, 2026-12-05. Built from [GAME-AUDIT.md](GAME-AUDIT.md), which grades all 308 terms of
the game-dev vocabulary against the code at commit `74de098d`: 50 HAVE, 161 PARTIAL,
78 MISSING, 19 N/A. Every PARTIAL and MISSING term that fits the game is a work item below;
the rest are listed under "Left out on purpose". Coverage is checked: all 239 PARTIAL and
MISSING terms appear in this document, as an item or with a one-line reason. Related
documents: `specs/*/plan.md` (the row plans), `docs/concepts.md` (the concept mapping),
`specs/VISION.md` (the design baseline). Where this plan and a spec row disagree, the row
wins and this plan is amended.

## What the audit says, in five lines

1. Strongest area: the simulation spine — determinism, the 20 Hz fixed-step worker, replay
   digests, physics feel primitives, closed-loop economy. Weakest: the motivation layer
   (progression is a types file) and accessibility (rich spec, one orphan helper).
2. Most surprising: chunk streaming is built and unit-tested but has zero runtime callers —
   `src/engine/core/chunks.ts` does not exist, which also blocks the LOD wiring row
   (`CITY-RENDER-R008.4`) and the batching rows.
3. Real drift: `CITY-RUNTIME-R001.4` names `src/engine/runtime/interpolate.ts` but
   interpolation lives inline in `worldSync.ts:498` with no test; `CITY-RUNTIME-R002.6`'s
   acceptance test does not exist; the constitution cites `tests/server/wsServer.test.ts`
   which does not exist; `profiles.ts` declares `renderScale: 0.75` that nothing reads;
   `src/game/renderer/create.ts` claims "60 fps pacing" but is an untested mock.
4. Largest quality gaps: the tested-but-un-wired feel primitives (`src/engine/core/feel.ts`),
   the second unwired post/audio stacks, the spec-only sky/water/online domains, and the
   gradient-dome sky against VISION's promised hurricanes.
5. Safety-net gaps: no fuzzing or property-based testing, no allocation lint (tests only),
   visual regression machinery not wired to CI, and no GPU timers — image work would start
   without measurements.

## Rules every item follows

- Frame budget: the three device profiles carry every budget (`CITY-PERF-R014.1`,
  `src/engine/arch/profiles.ts`); draw calls 150/300/500 per district (`src/engine/core/budgets.ts`);
  the frame ladder targets 120, floors at 60 (`src/engine/core/frameBudget.ts`). A change that
  breaks a budget fails CI (constitution R-V).
- Kill switch per feature: a quality profile, `?quality=`, a mod, or "opt-in until reviewed"
  (the `?clusters=1` pattern). Off equals the previous output.
- Cost per bench path for every runtime item: the `perf.yml` lanes and the perf-project tests.
- No visual claim from functional checks: look items close with matched before/after captures
  (`city-evidence`), feel items with frame-step captures or numbers.
- Spec-first: every behaviour item opens as rows in its owning `specs/<domain>/`
  (requirements.md, plan.md, test-spec.md, tasks.md) before code, per AGENTS.md.
- One row per commit; Conventional Commits; `Spec:` trailer; acceptance test at the exact
  `path::name`; a row is VERIFIED only when its acceptance test ran.

## Left out on purpose

| term | why |
|---|---|
| Multi-bounce GI, path tracing, ReSTIR (DI / GI), next-event estimation, Russian roulette, radiance cache / irradiance cache, DDGI (dynamic diffuse GI probes), surfels, voxel GI | Path-tracing/probe family; no RT pipeline in the WebGPU/WebGL2 stack (N/A) |
| Ray tracing (hardware ray queries), BVH / BLAS / TLAS | three.js raster stack exposes no ray-query pipeline (N/A) |
| Screen-space reflections (SSR), planar reflections, ray-traced reflections, hybrid reflections (screen-space + ray traced + probe fallback) | `specs/render/plan.md:18` fixes env-probe-only reflection as the designed choice |
| Mesh shaders, order-independent transparency, hair and fur strands, cloth simulation | No mesh-shader stage on either backend; low-overlap transparency; stylized low-poly city (N/A) |
| Scanned / photogrammetry materials | Kit is hand-authored Blender + Material Maker; constitution R-VII bans external files (N/A) |
| Camera lead / look-ahead, air control, apex hang / gravity modulation, fast fall, corner correction, ledge forgiveness | Grounded first-person city sim; jump is a fixed hop; gravity is planet-driven; no platformer mechanics; stick-to-floor + step-up cover kerbs |
| Squash and stretch, motion matching, procedural animation | 2D technique / kit clips + crossfade blender suffice; baked clips are the kit style (weapon sway is the one procedural exception) |
| Adaptive triggers | Browser Gamepad API does not expose them |
| Rubber-banding (difficulty) | Single-player city sim; difficulty options are the specced mechanism |
| Hick's law | Notification queue cap (`CITY-HUD-R016`) covers the need |

| State changes, Hierarchical Z-buffer (HZB), Variable rate shading (VRS), register pressure / occupancy | Abstracted by three.js/WebGPU or no seam exists; batching reduces state implicitly |
| Global illumination, Screen-space GI (SSGI), importance sampling | Baked AO + IBL + hemisphere light cover the ambient need within budget; prefiltering lives in three's PMREM |
| Volumetric fog / froxels, God rays / light shafts, participating media | Analytic fog fits the phone budgets; the bloom/tone-map chain covers shafts |
| Area lights, Photometric lights / IES profiles | Stylized palette lighting; point registry + emissive heads own street light |
| Multi-scatter / energy compensation, clear coat, sheen, anisotropy, Thin-film interference, Parallax occlusion mapping (POM), Triplanar mapping, virtual texturing, Material layering / blending | three's GGX approximation fits the stylized look; none has a demand row |
| Contact shadows, Shadow bias / acne / peter-panning, specular occlusion, bent normals, capsule shadows (characters), virtual shadow maps | Grounding reads via shadow maps + baked AO; 2048 px map fits the ≤400 m range; three's PCF defaults cover bias |
| TAA (temporal anti-aliasing), TAAU / temporal upscaling, ghosting, Disocclusion, denoising (SVGF / a-trous), specular aliasing | No temporal passes exist; MSAA/FXAA cover AA; revisit if a temporal pass is specced |
| Lens flare, Film grain / sensor noise, lens distortion, halation | Style choices with no demand row |
| Tree growth models (space colonization, L-systems), grass blades | No flora simulation anywhere in specs; kit tufts are the style (blades could reopen as a kit row) |
| FFT ocean | The spec deliberately chose Gerstner sums (`CITY-RENDER-R002.4`, `CITY-WATER-R001.1`) |
| Alpha to coverage | Sorted blending + no cutout foliage today |
| Culling (frustum, occlusion, distance, small-object) — occlusion and small-object halves | Frustum + distance + shadow-caster culling landed and tested; occlusion and small-object culling have no demand at ≤400 m city scale |
| Async compute | Compute dispatches exist for meshlet culling; no overlap scheduling need within the budgets |
| Thermal throttling | CPU-throttled phone gates + the tier ladder landed; no thermal model exists for a browser game |
| Ambient occlusion (SSAO / GTAO / RTAO) — screen-space half | Baked COLOR_0 AO is the designed mechanism (`CITY-KIT-R006`, `CITY-PERF-R006`); the screen-space term stays unwritten (`aoPass: null`) |
| Translucency / transmission | Glass opacity + water screen refraction are the designed translucency; physical material transmission has no demand row |
| Displacement / tessellation | Gerstner vertex displacement is the spec's chosen approach (CPU-tested); tessellation is absent from both backends |
| Detail maps | Authored grain is baked into the macro terrain map; no tiling-overlay system demanded |
| Silhouette detail | LOD LockBorder + golden renders protect silhouettes; no dedicated detail row demanded |
| Temporal stability / flicker — image-level | LOD hysteresis + tier stability landed; image-level stability needs a temporal pass (none specced) |
| Blind review | Single-team repo; golden approvals are the review gate |
| Livelock, starvation, diegetic UI, progressive enhancement, gestalt principles, Fitts's law, HLOD, impostors, shader precompilation / pipeline cache, overdraw, Subsurface scattering (SSS), texel density, A/B captures, animation principles (anticipation, follow-through, overshoot), readability / telegraphing, white balance | Reframed into landed mechanisms — see the item tables (P0.4 program guard, S10 concepts pass, F8 kit guidance, F9 tell rows, I12 kit gates, Q4 golden compare) |

## Lanes

- **Lane feel** (`specs/avatar`, `specs/driving`, `specs/control`, `specs/combat`): movement,
  camera and input feel — wire the tested primitives, land the game-level layer above physics.
- **Lane play + interface** (`specs/hud`, `specs/accessibility`, `specs/progression`,
  `specs/empire`, `specs/explore`, `specs/discovery`, `specs/render` photo rows): the world
  that is fun to explore, easy to navigate and playable by everyone.
- **Lane systems + performance** (`specs/runtime`, `specs/arch`, `specs/performance`):
  streaming, pacing, measurement and the safety nets.
- **Lane image** (`specs/render`, `specs/kit`, `specs/water`): light, shadow, materials and
  the look, gated on the Phase 0 measurements.
- **Lane audio** (`specs/audio`): the engine audio layer the rows already name.
- **Lane online** (`specs/online`, `src/server`, `src/net`): held until owner decision 1.
- **Lane world + planet** (`specs/planet`, `specs/world`): biomes, flora, hydrology, POIs.
- **Lane production** (`specs/package`, `specs/capture`, `specs/performance`): gates,
  telemetry, kill switches and bisecting.

Lanes touch different files and run in parallel. Phase 0 runs first in every lane.

## Phase 0 — fix and measure (about 1 week)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| P0.1 | entity interpolation, bisecting regressions | Reconcile drifted rows: `CITY-RUNTIME-R001.4` (interpolate.ts vs inline untested `worldSync.ts:498`) and `CITY-RUNTIME-R002.6` acceptance test; fix the constitution's `tests/server/wsServer.test.ts` citation | spec:runtime + constitution | — | rows match the tree; suite green | S |
| P0.2 | frame pacing | Remove or implement the "60 fps pacing" mock `src/game/renderer/create.ts` | spec:runtime | — | no mock claims left | S |
| P0.3 | dynamic resolution / upscaling | `profiles.ts` `renderScale: 0.75` is never read: read it or drop the field | spec:arch | — | profile test asserts the used value | S |
| P0.4 | shader permutations, shader precompilation / pipeline cache | Guard compiled program count (`render3d.ts:345` unguarded): a budget row; three.js compiles lazily, so the guard is the precompile story | spec:render | — | budget test fails on growth | S |
| P0.5 | visual regression testing | Wire the golden machinery to CI: `test:golden` script + golden job + complete the capture harness (`e2e/capture/`) | spec:capture | — | CI job runs the goldens | M |
| P0.6 | profiling / GPU timers | Land `gpuTimer.ts`/`passTimer.ts` (CITY-PERF-R010.1/.3) so image work has measurements | spec:performance | debug only | measured GPU ms per pass | M |
| P0.7 | bandwidth-bound / fill-rate-bound | Measurement note: fill-rate at the overview scale, feeding the dynamic-resolution decision | research (specs/performance/research.md) | — | note cites numbers | S |
| P0.8 | test robustness (found during PR verification) | `pipelines-hook spec-standard` caches its pass verdicts, and a warm hit prints `REUSED …` instead of the `clean` verdict: `tests/package/specs.test.ts::passes_the_spec_standard_gate` fails on warm local re-runs (CI is unaffected — ci mode never reads the local store). Make the gate test cache-tolerant — accept the verdict or `REUSED`, which only replays trusted green results — or force a fresh computation. | spec:package | — | the test passes on warm and cold caches | S |

## Phase 1 — wire what is already tested (lanes feel + play, 2–4 weeks)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| F1 | coyote time, jump buffering, hitstop, impact frame, juice | Owning rows that wire `src/engine/core/feel.ts` into the tick; jump-buffer row beside CoyoteWindow | spec:avatar, spec:combat | opt-in until reviewed | tests at exact path::name; frame-step capture | M |
| F2 | variable jump height, input buffering | Land `CITY-AVATAR-R003` walk/sprint/stamina/jump and `R019` tap buffer (`inputSystem.ts`) | spec:avatar | quality | tests; walk capture | M |
| F3 | acceleration curves, deceleration / friction curves, weight / heft, momentum preservation | `drive.ts`: throttle ramp, braking, surface scaling above the tested tuning; a heft row | spec:driving | quality | tests extend `tuning.test.ts`; drive capture | M |
| F4 | screen shake / trauma, camera damping / smoothing, turn rate / sensitivity curves, input dead zones / response curves, image stability | Trauma model + reduced-motion gate (`CITY-ACCESS-R001.1`); test `smooth.ts`; dead-zone test; look curve `R017` | spec:avatar | reduced-motion gate | tests; shake capture gate on/off | M |
| F5 | haptics / rumble | Row-shaped `rumble(kind, scale)` + touch `navigator.vibrate` + tests + a caller | spec:avatar | gamepad only | unit tests | S |
| F6 | animation cancelling, easing curves, inverse kinematics (IK) / foot planting, root motion | Cancel-window rules; camera tween easing; an explicit IK decision (skip row or wire) | spec:avatar | — | tests | S |
| F7 | feedback layering (sound + visual + haptic) | One event fan-out row across the three layers | spec:audio | — | tests | M |
| F8 | animation principles (anticipation, follow-through, overshoot) | Kit clip-authoring guidance in the kit skill | standards | — | skill doc review | S |
| F9 | readability / telegraphing | Tell rows in `specs/combat` (VISION names the goal at `specs/VISION.md:31`) | spec:combat | — | tests | S |
| PL1 | minimap / compass, waypoints / markers, wayfinding, breadcrumbing | Wiring rows `CITY-HUD-R015.5/.6`: mount the tested HUD modules into the live page + e2e | spec:hud | quality | e2e browser proof | M |
| PL2 | contextual prompts, affordance, signifiers, recognition over recall | Implement `promptFor` (`CITY-HUD-R011`) + reticle tests; the encoding legend is the recall-side half | spec:hud | — | tests + e2e | S |
| PL3 | onboarding / first-time user experience (FTUE), progressive disclosure, mental model | Tests for `renderTour` + a tutorial wiring decision (untested today) | spec:hud | first-visit flag | tests | M |
| PL4 | skeleton screens / placeholders, loading masking, instant feedback | Test `CITY-HUD-R029` overlay; test the feedback widgets; a travel-fade decision (`CITY-MULTISCALE-R004`, `CITY-AVATAR-R002`) | spec:hud | — | tests | S |
| PL5 | optimistic UI, debounce / throttle | Wire `src/engine/core/optimistic.ts` or keep verbs refusing, as a row decides | spec:control | — | tests | S |
| PL6 | photo mode | `photoMode` action wiring + `e2e/photo.browser.ts` (`CITY-RENDER-R003.3/.4`); decision 7's full physical camera rows ride I5 | spec:render | — | e2e | S |

## Phase 2 — stream and scale (lane systems + performance, 2–3 weeks)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| S1 | streaming, LOD (level of detail) — wiring | `src/engine/core/chunks.ts` (`CITY-PERF-R003/R012.5`), `updateChunks` + runtime callers; unblocks `CITY-RENDER-R008.4` and the batching rows | spec:performance, spec:render | quality | streaming tests + frame budget | L |
| S2 | entity interpolation | The reconciled `R001.4` acceptance test on the inline `WorldMirror.interpolate` (P0.1 reconciled the row onto the tree); the `src/engine/runtime/interpolate.ts` extraction waits for `CITY-PERF-R002` | spec:runtime | — | tests | S |
| S3 | profiling / GPU timers, CPU-bound vs GPU-bound | Pass-breakdown HUD (`CITY-PERF-R011.1`) on the P0.6 timers + an automated bound classification | spec:performance | debug only | HUD shows per-pass ms | M |
| S4 | memory pools / allocation-free frames, data-oriented design / cache locality | An allocation lint beside the heap-growth tests; a locality audit of the SoA layouts | standards + spec:arch | — | lint gate | S |
| S5 | dynamic resolution / upscaling | Decision 4 builds the lever: an adaptive-resolution state machine reading `renderScale` against the frame budget (`CITY-ARCH-R016` profiles, `frameBudget.ts`); P0.7's fill-rate numbers feed its thresholds, they no longer gate the work | spec:arch, spec:performance | quality profile | budget tests + frame-step captures | M |
| S6 | job system / multithreading | `genPool.ts` (`CITY-ARCH-R012`) | spec:arch | — | tests | M |
| S7 | frame pacing | Render-side pacing cap (with P0.2) | spec:runtime | — | tests | S |
| S8 | hitches / stutter | Spike-detector row: a worst-frame-window budget gate | spec:performance | quality | budget test | M |
| S9 | fuzzing, property-based testing | Rows under spec:runtime: fuzz input-log commands through the replay harness; property laws for seed, quantisation and digests | spec:runtime (+ research note) | — | CI job | M |
| S10 | systems correctness, liveness, deadlock freedom, livelock, starvation, linearizability, vacuously true | Formal-properties pass in `docs/concepts.md`: define each for this repo's queues, tier controller and single-writer boundary | standards | — | doc review | S |
| S11 | race conditions | Concurrency stress suite across the worker boundary | spec:runtime | — | tests | M |
| S12 | input-to-photon latency, perceived latency | A local measurement row (the online-gated `CITY-ONLINE-R003.5` proof stays for the online lane) | spec:performance | debug only | numbers per profile | M |

## Phase 3 — the look (lane image, 3–5 weeks, starts after P0.6)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| I1 | physically based sky / atmospheric scattering, physically based sun and sky intensity | Decision 6 adopts `SkyMesh`: implement `CITY-RENDER-R002.1` as written with three's addon SkyMesh; the gradient dome goes, golden re-approvals and a lighting retune ride with it | spec:render | quality | tier tests + golden render | M |
| I2 | light clustering / tiled lighting | Wire `nightLights.ts`: register lamps, tiled node on WebGPU, nearest-8 on WebGL2 | spec:render | quality | tests + e2e night capture | M |
| I3 | light probes / reflection probes, reflection probes / box projection, glossy reflections | `src/engine/render/probe.ts` bake + rebake rules (`CITY-RENDER-R005.4/.7`); box projection included in the decision | spec:render | quality | tests + capture | M |
| I4 | cascaded shadow maps, PCF / PCSS soft shadows | Land or re-spec the cascade row `CITY-RENDER-R006.1`; add `e2e/shadows_follow_the_sun_per_tier` | spec:render | quality | e2e shadows | M |
| I5 | exposure / eye adaptation, physical camera (aperture, shutter, ISO) | Decision 7 goes full physical camera: extend `CITY-RENDER-R003.1` with aperture/shutter/ISO/DOF; adaptation loop (`CITY-RENDER-R007.3`); photo EV applied at capture; the f-stop and depth-focus primitives get their rows and tests | spec:render | — | tests + capture | M |
| I6 | colour grading / LUT, depth of field / bokeh, motion blur, chromatic aberration, vignetting, motion vectors, blue noise / dithering | Decision 3 adopts `src/game/rendering/*`: build the `frameEnvironment` seam first, then wire each effect behind a quality tier; the R008.3 dither pattern joins the live pipeline | spec:render | quality | tier tests + capture | L |
| I7 | foam / whitecaps, shoreline wetness, refraction (city-scale), Fresnel, underwater scattering / absorption | Start `CITY-WATER-R001` wind waves — the boat `waveHeight` seam already consumes it; the underwater view (`CITY-WATER-R005.1-3`) joins the same domain | spec:water | quality | CPU tests + e2e water | M |
| I8 | leaf litter | Wire the debris registry to a renderer + test (`CITY-RENDER-R005.6`) | spec:render | quality | tests | S |
| I9 | wind animation (trunk, branch, leaf) | `windVisuals.ts` GPU sway (`CITY-RENDER-R010.1`) | spec:render | quality | tests + capture | M |
| I10 | height fog, aerial perspective | `src/engine/render/fog.ts` height type (`CITY-RENDER-R005.3`); an aerial-perspective row | spec:render | quality | tests | S |
| I11 | snow / dust accumulation, wetness / puddles, weathering / wear masks | Accumulation masks (`CITY-RENDER-R010.2`), rendered puddles (`CITY-WORLD-R053`), wet sand (`CITY-WATER-R004.1`), weathered facades (`CITY-WORLD-R057`) | spec:render, spec:world, spec:water | quality | e2e captures | M |
| I12 | bevelled edges / edge wear, texel density, foliage translucency | Bevel per material class (`CITY-KIT-R003`); px-per-metre gate in kit budgets; a foliage material class | spec:kit | — | kit:validate sections | M |
| I13 | skinning / blend shapes, player expression | Morph targets: a row or an explicit skip (`CITY-CHARACTER-R001.4` head morphs); traits and scale classes are tested today | spec:character-creation | — | decision or row | S |
| I14 | mip mapping, anisotropic filtering | City-view mip QA gate; an anisotropy policy in the standards docs | spec:kit + standards | — | gate | S |
| I15 | alpha testing vs alpha blending | A governing cutout row or an explicit skip | spec:render | — | decision | S |
| I16 | decals | Land the dent-decal row (`CITY-AVATAR-R004`, file absent) or re-spec it; test the customize decals; the light-pool decal decision rides `CITY-RENDER-R002.5` | spec:avatar, spec:render | quality | tests + capture | S |
| I17 | MSAA / FXAA / SMAA | SMAA: land or drop the enum stub; the `CITY-RENDER-R007.8` performance guard is the real gap | spec:render | — | tests | S |
| I18 | GPU-driven rendering (clusters default) | Decision 5: flip `?clusters=1` to the WebGPU default once P0.5's CI goldens confirm no visual regression; the e2e proof (≥30% triangle cuts, no p50 cost) already stands | spec:render | — | golden confirm + tier tests | S |

## Phase 4 — the world that plays (lane play + interface + world, 4–8 weeks)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| PL7 | meta loop, core loop, flow, mastery curve, difficulty curve / pacing, intrinsic vs extrinsic motivation, collections / completionism, golden path, teach by doing, replayability | Implement `CITY-PROGRESSION-R001…R004` above the types file; test and wire the tutorial; an end-to-end loop proof; the difficulty/assist rows (`CITY-COMBAT-R032`, `CITY-DRIVING-R009.3`) and New game (`CITY-HUD-R027`) join here | spec:progression | new-game flag | tests + loop e2e | L |
| PL8 | meaningful choice, emergence, risk vs reward, player agency | Policy preview (`CITY-EMPIRE-R003.2`), colony evolution (`R005`), trader risk (`R007`); the claim ranking (`CITY-PLANET-R003.1`) completes player agency | spec:empire, spec:planet | — | tests | L |
| PL9 | discoverability / secrets, variable reward | Anomaly outcomes (`CITY-EXPLORE-R004`) + fog-of-discovery (`CITY-DISCOVERY-R001.1`) | spec:explore, spec:discovery | — | tests | M |
| PL10 | accessibility (remapping, subtitles, colour-blind modes, motion comfort), focus states / controller navigation | Implement `CITY-ACCESS-R001.1–.8`: motion comfort, colour+glyph, captions, aria, keyboard, settings, wiring, e2e; a gamepad-UI-navigation row | spec:accessibility | settings | e2e proofs | L |
| PL11 | visual hierarchy, Fitts's law, safe area / overscan | HUD layout row `CITY-HUD-R032`: regions, touch targets, safe-area insets, `viewport-fit` | spec:hud | — | tests + e2e | M |
| PL12 | diegetic UI | Concepts note: dashboards/tool boards are the in-world candidates | standards | — | doc | S |
| PL13 | points of interest density, weenies / landmarks (navigation magnets) | Civic anchors (`CITY-WORLD-R051`) + fauna (`R054`) + a landmark-magnet role row | spec:world, spec:mapping | quality | placement tests | M |
| PL14 | volumetric clouds (planet side), physically based sky (planet side) | The planetary atmosphere/cloud chain (`CITY-RENDER-R004.1–.4`) that VISION's hurricane needs | spec:render, spec:planet | quality | e2e planet capture | L |
| PL15 | biome / ecotope rules, procedural scattering | Planet biome map + flora scattering (`CITY-PLANET-R011.1–.4`) | spec:planet | — | tests | M |
| PL16 | erosion / hydrology, terrain blending (objects into ground) | Planet drainage/rivers (`CITY-PLANET-R002.5`, `CITY-WATER-R003`) from plan stage; a terrain-blending row (objects seat on groundHeight today) | spec:planet, spec:world, spec:water | — | research note + rows | M |
| PL17 | sandbox / toybox, environmental storytelling | Test the freeform craft pieces (`CITY-CRAFT-R001/R002`, written untested) and the interior prop data binding (`CITY-INTERIORS-R006`) | spec:craft, spec:interiors | — | tests | S |
| PL18 | Localization (i18n) | Decision 2 opens rows now: the first row fixes the seam spec-first — string tables, locale files, font coverage, RTL-aware HUD layout — in its owning domain (candidates: `specs/hud` text rows, `specs/control` dialog text, `specs/package` boot/error strings; a dedicated domain only if the index accepts it); later rows move each surface's text onto the table and add a locale test per surface | spec:hud, spec:control, spec:package | locale flag | per-surface tests + e2e | L |

## Phase 5 — sound and sense (lane audio, 2–3 weeks)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| A1 | spatial audio / HRTF, sound priority / voice limiting | Decision 8 re-specs onto legacy: amend `CITY-AUDIO-R001.2`/`R009` spec-first onto the tested `src/game/audio/spatialize` modules, then wire listener-follows-camera + the 24-voice cap; `src/engine/audio/*` is not built | spec:audio | — | tests + e2e audio | M |
| A2 | ambience beds | Time-of-day periods + `beds.json` (`CITY-AUDIO-R001.3`) | spec:audio | — | tests | M |
| A3 | doppler effect | The ±8% clamp (`CITY-AUDIO-R001.5`) + `dopplerRatio` (`R013`) + tests | spec:audio | — | tests | S |
| A4 | reverb zones / convolution reverb | Reconcile `CITY-AUDIO-R010`'s six zones with the built-ins | spec:audio | — | tests | S |
| A5 | occlusion / obstruction | Jolt collision raycast per `CITY-AUDIO-R012`, or re-spec the grid mechanism | spec:audio | — | decision + row | S |
| A6 | randomized variation (pitch, volume), audio LOD | Bed variation + the `R001.2` range rules | spec:audio | — | tests | S |
| A7 | adaptive / dynamic music | `CITY-AUDIO-R018`: build or explicitly defer | spec:audio | — | decision | S |

## Phase 6 — ship it (lane production, 1–2 weeks)

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| Q1 | telemetry / heatmaps | `R013.4` export: test + row (capture untested today) | spec:performance | — | tests | S |
| Q2 | kill switches / feature flags | A feature-flag row: every new feature off equals the previous output | spec:package | — | tests | M |
| Q3 | bisecting regressions | Per-commit replay-digest automation (replay already exits 5 at the divergent tick) | spec:runtime | — | tests | M |
| Q4 | A/B captures | Concepts note: `CITY-WORLD-R048.6` before/after views + golden compare are the variant proof | standards | — | doc | S |
| Q5 | reference matching (photo targets) | Keep golden renders as the targets; no imported photos (kit recipes forbid them) | none | — | note | S |

## Lane online (in scope — decision 1, recorded 2026-12-05)

The lane is built after Phase 0. The 98 orphan modules under `src/game/networking/` and
`src/game/anticheat/` are lane work material: N2 wires each primitive the rows keep or the
row replaces it; none stays unowned.

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| N1 | authoritative server, tick rate (server-side), extrapolation / dead reckoning, interest management / relevancy, jitter buffer, clock synchronization, bandwidth budget, snapshot compression / delta encoding | `src/server/wsServer.ts` + `src/net/` + `replicate.ts` + `budget.ts` per `CITY-ONLINE-R001/.2`; the netcode delta/batch/compress row (`R002.3`) lives here | spec:online | — | `tests/server/` | L |
| N2 | client-side prediction, server reconciliation, lag compensation / rewind, rollback netcode, serializability, eventual consistency, social presence | Decision 1 puts the lane in scope: wire the orphan primitives the rows keep, re-spec the ones they replace; rollback gets a row or dies (spec chose predict+reconcile+rewind); chat testing joins the session work | spec:online | — | tests | L |
| N3 | cheat resistance | The `CITY-ONLINE-R006.1–.6` server ladder above the proven preview→confirm boundary | spec:online | — | tests | M |
| N4 | rubber-banding (network) | Left out: blend/snap reconciliation is the chosen mechanism | none | — | note | S |

## Lane world + planet extras

| id | terms | work | lands in | switch | check | size |
|---|---|---|---|---|---|---|
| T1 | tree growth models (space colonization, L-systems) | Left out: no flora simulation anywhere in specs; reopen only with a design | none | — | note | S |
| T2 | grass blades | Kit tufts are the style; a blade row would be a new kit row | spec:kit | — | decision | S |
| T3 | FFT ocean | Left out: Gerstner sums are the spec's chosen approach | none | — | note | S |

## Order and timing (estimate, confidence: medium — sized from the wave that just landed)

| weeks | Lane feel + play | Lane systems | Lane image | Lane audio | Lane production |
|---|---|---|---|---|---|
| 1 | Phase 0 | Phase 0 | Phase 0 | — | — |
| 2–4 | Phase 1 (F1–F9, PL1–PL6) | Phase 2 (S1–S12) | — | — | — |
| 3–8 | Phase 4 (PL7–PL17) | — | Phase 3 (I1–I17, after P0.6) | Phase 5 (A1–A7) | Phase 6 (Q1–Q5) |
| 2–6 | — | Lane online (N1–N3) starts after Phase 0 — decision 1 builds it | — | — | — |

Performance headroom before density: Phase 2 (streaming, GPU timers) precedes Phase 3 and
Phase 4's density items (PL13, PL15).

## Decisions — recorded 2026-12-05 (owner)

1. **Online scope — BUILD NOW.** The session server and netcode lane are in this milestone
   (lane online, N1–N3, after Phase 0). The 98 orphan modules under `src/game/networking/`
   and `src/game/anticheat/` become lane work material: N2 wires each primitive the rows
   keep or the row replaces it; none stays unowned.
2. **Localization — OPEN ROWS NOW.** i18n is structural work, not a skip: string tables,
   locale files, font coverage and RTL-aware layout get rows (item PL18). Its first row
   fixes the owning domain spec-first.
3. **Post stack — ADOPT.** `src/game/rendering/*` is adopted into the live pipeline behind
   quality tiers; the `frameEnvironment` seam is built first (I6).
4. **Dynamic resolution — BUILD THE LEVER NOW.** Adaptive resolution against the frame
   budget becomes rows (S5); the P0.7 measurement feeds its thresholds, it no longer
   gates the work.
5. **Clusters default — FLIP AFTER GOLDEN PROOF.** `?clusters=1` becomes the WebGPU default
   once P0.5 puts golden renders in CI and confirms no visual regression (item I18).
6. **Physical sky — ADOPT `SkyMesh`.** `CITY-RENDER-R002.1` is implemented as written with
   three's addon SkyMesh; golden re-approvals and a lighting retune ride with it (I1).
7. **Photo mode — FULL PHYSICAL CAMERA.** `CITY-RENDER-R003.1` is extended with
   aperture/shutter/ISO/DOF; the f-stop and depth-focus primitives get their rows and
   tests (I5, PL6).
8. **Audio — RE-SPEC ONTO LEGACY.** The audio rows are amended spec-first onto the tested
   `src/game/audio/*` modules, which get wired (A1–A7); `src/engine/audio/*` is not built.