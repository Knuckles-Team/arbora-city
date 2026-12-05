# Arbora City game audit

Draft, 2026-12-05. Read-only audit at commit `74de098d` (branch `feat/m0-m5-implementation`,
the M0–M5 wave). Code reading only: no visual or feel verdicts are made here; those close with
captures, playtests and numbers. Source of truth for rows: `specs/<domain>/requirements.md`;
the constitution is `.specify/memory/constitution.md`. Graded against the 308-term game-dev
vocabulary of [skills/city-game-audit](../skills/city-game-audit/references/vocabulary.md) in
19 disciplines, by eight read-only auditors, one per discipline group.

Status legend: **HAVE** implemented under `src/` and verified by a test. **PARTIAL** present in
some form — a spec row without implementation, an un-wired primitive, an implementation without
tests, or partial substance. **MISSING** no code and no spec row. **N/A** does not fit this game
or its rendering target. `lands in` names where a gap is formalized: a spec domain, the
constitution, a research note, the standards docs, or nothing.

## Game feel

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Coyote time | PARTIAL | `src/engine/core/feel.ts:14` `CoyoteWindow`; `tests/engine/feel.test.ts::allows a jump within the grace window after leaving the ground`; deliberately un-wired (`feel.ts:4-5`, `docs/concepts.md`); no CITY row | spec:avatar | Tested primitive, unwired; needs owning row |
| Jump buffering | MISSING | No code, no spec row (grep across `specs/` empty) | spec:avatar | Triage: build — pairs with tested CoyoteWindow |
| Input buffering | PARTIAL | `CITY-AVATAR-R019` pending-buffer row unimplemented (`inputSystem.ts` absent); `CITY-CONTROL-R004.3` `src/engine/control/inputBatch.ts:269` + test is agent batching, not feel-buffering | spec:avatar | R019 tap-buffer unimplemented; batch path tested |
| Hitstop | PARTIAL | `src/engine/core/feel.ts:55` `Hitstop`; `tests/engine/feel.test.ts::freezes the sim at the impact frame and releases freezeMs later`; no caller — sim never freezes; no row | spec:combat | Tested freeze primitive; unwired; no row |
| Impact frame | PARTIAL | `src/engine/core/feel.ts:75` `impactFrame()`; test `counts impacts as data — impact frames are never empty`; unwired | spec:combat | Anchor recorded and tested; unwired |
| Screen shake / trauma | PARTIAL | Row `CITY-AVATAR-R016`; code `src/game/camera/shake.ts:31` (amplitude API, not trauma), no test, no caller, no reduced-motion gate (`CITY-ACCESS-R001.1`) | spec:avatar | Untested, off-spec shape; trauma model absent |
| Camera lead / look-ahead | MISSING | No row, no code (chase cam `CITY-AVATAR-R010.3` also unlanded) | none | Triage: skip — first-person game, anchored cameras |
| Camera damping / smoothing | PARTIAL | `src/engine/core/render3d/scene.ts:1278-1279` OrbitControls damping, live; `src/game/camera/smooth.ts:32` (R017) untested; spring damping tested (`CITY-AVATAR-R025`) | spec:avatar | Orbit damping live; look-smoothing untested |
| Acceleration curves | PARTIAL | Torque curve + gearbox `CITY-DRIVING-R009.7`: `src/game/vehicles/vehicles/tuning.ts:55` + test; `CITY-DRIVING-R002.1` throttle ramp unimplemented (`drive.ts` absent); `src/engine/avatar.ts:375` linear ramp untested | spec:driving | Tuning tested; drive step missing |
| Deceleration / friction curves | PARTIAL | Friction curves tested in `tests/game/driving/tuning.test.ts::profile_numbers_reach_the_controller`; `CITY-DRIVING-R002.2`/`R002.6` brake/surface steps unimplemented | spec:driving | Curves + braking tested; surface scaling missing |
| Air control | MISSING | No row, no code | none | Triage: skip — grounded sim; jump is a fixed hop |
| Variable jump height | MISSING | `CITY-AVATAR-R003` jump is fixed 1.2 m; no height variation | spec:avatar | Triage: build — extends R003 when walk lands |
| Apex hang / gravity modulation | MISSING | No row; gravity is planetary physics (`src/engine/physics/integrate.ts:28`, `CITY-AVATAR-R023`) | none | Triage: skip — gravity is planet-driven, not felt |
| Fast fall | MISSING | No row, no code | none | Triage: skip — no fall mechanics beyond gravity |
| Corner correction | MISSING | No row; capsule slides along walls but no corner mechanic | none | Triage: skip — no platformer corners |
| Ledge forgiveness | PARTIAL | Stick-to-floor 0.2 m `src/engine/physics/jolt/character.ts:58` + kerb test (`CITY-AVATAR-R009.2`); no ledge mantle/grab | spec:avatar | Stick-to-floor covers kerbs; no ledge grab |
| Step-up / step offset | HAVE | `src/engine/physics/jolt/character.ts:59` (0.35 m); `tests/engine/physics/capsule.test.ts::slide_step_slope_and_snap`; `CITY-AVATAR-R009.2` | — | — |
| Slope handling | HAVE | `src/engine/physics/jolt/character.ts:46` (40° max, slide beyond); test refuses 45°; `CITY-AVATAR-R009.2` | — | Vehicle slopes (`CITY-DRIVING-R002.6`) still planned |
| Animation cancelling | PARTIAL | `cancelJump` `src/game/animations/character/jump.ts:31` + test; cross-fade on re-play `CITY-AVATAR-R014.1`; no cancel-window rules | spec:avatar | Cancel primitives tested; no cancel-window rule |
| Animation principles (anticipation, follow-through, overshoot) | MISSING | No row, no code | standards | Triage: reframe — kit clip-authoring guidance |
| Squash and stretch | MISSING | No row, no code | none | Triage: skip — 2D technique; rig is 3D skinned |
| Easing curves | PARTIAL | Minimap cubic ease-out + test; clip crossfade/turn easing + test; camera tween ease-in-out `CITY-AVATAR-R002` unimplemented | spec:avatar | Minimap/clip easing tested; camera tween missing |
| Root motion | PARTIAL | Clip root displacement drives travel speed `src/engine/scene3d/characters.ts:137,176` + test; position never animation-driven | spec:avatar | Clip displacement sets speed; not driven |
| Motion matching | MISSING | No row, no code | none | Triage: skip — kit clips + crossfade blender suffice |
| Inverse kinematics (IK) / foot planting | PARTIAL | No IK anywhere; foot-slide prevented by measured clip speed `src/engine/scene3d/characters.ts:6-7` + test | spec:avatar | No IK; slide-prevention via clip-speed matching |
| Procedural animation | PARTIAL | Weapon idle sway `src/game/animations/weapon/sway.ts:14` (`CITY-COMBAT-R010.1`) + test; everything else baked clips | spec:combat | Only weapon sway; rest is authored clips |
| Ragdoll / active ragdoll | HAVE | `src/engine/avatar/ragdoll.ts:39` `RagdollMachine` + `src/engine/physics/jolt/ragdoll.ts`; test `edges_limits_settle_and_cap`; `CITY-AVATAR-R024` | — | Passive knockout ragdoll; no active ragdoll |
| Juice | PARTIAL | `src/engine/core/feel.ts` primitives + `docs/concepts.md`; shake/particles/cues exist separately, unwired | spec:avatar | Primitives tested; wiring needs rows per domain |
| Feedback layering (sound + visual + haptic) | PARTIAL | Layers specced separately: `CITY-AUDIO-R001.5/6`, `CITY-ACCESS-R001.3`, combat visuals/sounds; no unified fan-out | spec:audio | Layers specced separately; no unified event fan-out |
| Haptics / rumble | PARTIAL | Row `CITY-AVATAR-R021`; code `src/game/input/gamepad/vibrate.ts:44` (dual-rumble presets), no test, no caller; row's `rumble(kind, scale)` shape and touch `navigator.vibrate` absent | spec:avatar | Untested vibration code; row's API absent |
| Adaptive triggers | MISSING | No row; `CITY-AVATAR-R020` reads analog triggers only | none | Triage: skip — browser Gamepad API lacks them |
| Input dead zones / response curves | PARTIAL | Radial dead zone 0.15 `src/game/input/gamepad/analog.ts:16`, untested; power-1.6 response curve `CITY-AVATAR-R017` unimplemented | spec:avatar | Dead-zone code untested; power curve missing |
| Turn rate / sensitivity curves | PARTIAL | Steering 35°→8° by speed `src/engine/physics/jolt/wheeled.ts:25` + test; look is linear `src/engine/avatar.ts:300`; gamepad curve `CITY-AVATAR-R017` missing | spec:avatar | Vehicle turn-by-speed tested; look curves missing |
| Readability / telegraphing | MISSING | No row, no code; `specs/VISION.md:31` only names "readable collisions and clear interaction feedback" | spec:combat | Triage: reframe — VISION names goal; no tell rows |
| Weight / heft | PARTIAL | Weight = mass × g tested `src/engine/physics/integrate.ts:60`; heft feel (recoil dip, weighty motion) has no row | spec:driving | Physics weight tested; heft feel has no row |
| Momentum preservation | PARTIAL | Wall-slide velocity projection + ground-velocity inheritance within 1% (`CITY-AVATAR-R009.2`); no corner-carry or air-momentum rows | spec:driving | Inheritance/projection tested; handling rows absent |

## Fun and motivation

The core loop the code implements today: a seeded, deterministic city simulation the player
edits and governs through tested economy controls, with replay and bug-report tooling; the
VISION survey→found→live→govern→expand arc exists mostly as spec rows and an unwired tutorial.

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Core loop | PARTIAL | VISION.md:7-11; tutorial written `src/game/tutorial/core/start.ts:1` (`CITY-PROGRESSION-R006.1`), untested, unwired; economy loop tested `tests/engine/economicLoop.test.ts:24` | spec:progression | Loop defined in VISION; tutorial untested/unwired; no end-to-end loop proof |
| Meta loop | PARTIAL | `CITY-PROGRESSION-R001…R004`; impl is types only `src/game/progression/progression/types.ts:5` | spec:progression | Rich spec; types only, no engine, no tests |
| Flow | PARTIAL | `CITY-COMBAT-R032` difficulty/assist, mission goals R001, tutorial R006; `setCombatDifficulty` absent | spec:combat | No flow row; difficulty/goal rows nearest, unimplemented |
| Emergence | PARTIAL | VISION.md:11; `CITY-EMPIRE-R005` colony evolution spec-only, no `src/engine/empire`; feedback loops tested `tests/engine/economicLoop.test.ts:80,114` | spec:empire | Economy feedback tested; colony evolution/diplomacy spec only |
| Systemic design | HAVE | `tests/engine/economicLoop.test.ts:24-142` (demand→construction→income, tax→decay→population loss); `tests/engine/economy.test.ts` (`CITY-WORLD-R069–R076`) | — | Closed-loop economy tested |
| Affordance | PARTIAL | Door/seat/stop triggers `src/engine/physics/jolt/triggers.ts` + test (`CITY-AVATAR-R009.6`); interaction prompt `CITY-HUD-R011` spec-only | spec:hud | Triggers tested; interaction-prompt row has no code |
| Signifiers | PARTIAL | Encoding table + legend tested (`CITY-WORLD-R025`); provenance marks; reticle `src/game/hud/crosshair/render.ts` untested | spec:hud | Legend/provenance tested; reticle and prompts lack tests |
| Discoverability / secrets | PARTIAL | `CITY-DISCOVERY-R001.1` fog→lit; `CITY-EXPLORE-R004` anomalies; secret flag `CITY-PROGRESSION-R003.1`; no impl | spec:discovery | Fog, anomalies and secret flags all spec-only |
| Variable reward | PARTIAL | Loot implemented `src/game/npc/npc/inventory/loot.ts:22` + test; anomaly outcome spread `CITY-EXPLORE-R004.3` spec-only | spec:explore | Loot tested; seeded outcome variety unimplemented |
| Intrinsic vs extrinsic motivation | PARTIAL | Extrinsic: `CITY-PROGRESSION-R001/R002/R003` rewards, unimplemented; intrinsic: survey, tutorial R006; no balance row | spec:progression | Both halves specced; neither implemented |
| Mastery curve | PARTIAL | Level curve `round(100×n^1.5)` `CITY-PROGRESSION-R002.2`; weapon kill XP `CITY-COMBAT-R006.7`; unimplemented | spec:progression | Curves specced only |
| Difficulty curve / pacing | PARTIAL | `CITY-COMBAT-R032`; driving aids `CITY-DRIVING-R009.3`; survival wave scaling written `src/game/modes/survival/difficulty.ts:1`, untested | spec:combat | Survival scaling written, untested; combat rows unimplemented |
| Rubber-banding (difficulty) | MISSING | No code, no spec row | none | Triage: skip — single-player city sim; difficulty options specced |
| Risk vs reward | PARTIAL | `CITY-EXPLORE-R004.3` salvage-vs-hazard; `CITY-EMPIRE-R007` trader risk; explore/empire unimplemented | spec:explore | Rows specced; explore and empire have zero code |
| Meaningful choice | PARTIAL | Policy preview `CITY-EMPIRE-R003.2` spec-only; local governance tested `tests/engine/economyControls.test.ts`; site ranking `CITY-PLANET-R003.1` has no code | spec:empire | Economy controls tested; policy preview and claim ranking missing |
| Player agency | PARTIAL | `recommendSettlement` `src/engine/planet/settlement.ts:136` + test; layout override tested (`CITY-WORLD-R032`); `claimSector/rankCandidates` unimplemented | spec:planet | Site choice tested; R003.1 claim/ranking row has no code |
| Player expression | PARTIAL | Character traits tested (`CITY-CHARACTER-R005/R006`); ship scale classes tested (`CITY-SHIPBUILD-R003`); body morphs untested | spec:character-creation | Traits and scale tested; body morphs and ship parts missing |
| Sandbox / toybox | PARTIAL | Constitution R-VIII; layout edit tested `tests/engine/layout-edit.test.ts`; freeform pieces `CITY-CRAFT-R001/R002` written, no tests | spec:craft | Editing tested; freeform construction untested |
| Environmental storytelling | PARTIAL | Interior props `src/engine/interiors.ts:90` (`CITY-INTERIORS-R006`); occupancy night windows tested (`CITY-WORLD-R066`); prop data binding untested | spec:interiors | Windows tested; prop data binding lacks tests |
| Ambient life | HAVE | `src/engine/core/activity.ts:3` (`CITY-WORLD-R050`) + tests; night windows; citizen pool; shared-world row `CITY-WORLD-R044` | — | Schedules, windows, population all tested and deterministic |
| Points of interest density | PARTIAL | Catalog-first placement tested (`CITY-WORLD-R067`); civic anchors R051 and fauna R054 spec-only | spec:world | Placement tested; anchor and fauna density rows unimplemented |
| Weenies / landmarks (navigation magnets) | PARTIAL | VISION.md:39 landmark identity; catalog roles tested; landmark labels; magnet role not stated in any row | spec:mapping | Landmarks placed by catalog, tested; navigation-magnet role unspecced |
| Golden path | PARTIAL | Tutorial five stages `CITY-PROGRESSION-R006`, written, untested/unwired; milestone proofs are process | spec:progression | Tutorial unwired/untested |
| Breadcrumbing | PARTIAL | Waypoints + objective tracker tested (`CITY-HUD-R015.3/R017`); compass objective bearing spec-only | spec:hud | Player-placed waypoints exist; no authored trails |
| Onboarding / first-time user experience (FTUE) | PARTIAL | First-visit tour `src/engine/core/ui.ts:1048` + trigger (`CITY-HUD-R004/R030`); tutorial `src/game/tutorial/core/start.ts:1`; named tests do not exist | spec:hud | Tour and tutorial written; every named test missing |
| Teach by doing | PARTIAL | Steps-with-triggers `CITY-PROGRESSION-R006.2/.3`; lessons written, untested, unwired | spec:progression | Lessons implemented; no tests, not in any command registry |
| Diegetic UI | MISSING | No code, no spec row | none | Triage: reframe — dashboard/tool boards are the in-world candidates |
| Social presence | PARTIAL | Presence heartbeat/subscribe tested (`CITY-SOURCE-R007`); chat untested; session server absent | spec:online | Single-visitor presence tested; multiplayer session layer absent |
| Collections / completionism | PARTIAL | Achievement gallery `CITY-PROGRESSION-R003.3` spec-only; player item systems untested | spec:progression | Gallery specced; player item systems untested |
| Daily rhythm / day-night routines | HAVE | `CityClockMachine` + test (`CITY-RUNTIME-R002.3`, 600 s day); scheduler by hour; night windows; time speed | — | Clock, routines, night windows and time speed all tested |
| Photo mode | PARTIAL | `PhotoModeMachine` + tests (`CITY-RENDER-R003.1/.2`); no `photoMode` case in actions; no e2e | spec:render | Machine and capture tested; wiring and e2e missing |
| Replayability | PARTIAL | Seed+log replay tested; bundle replay e2e; 14 scenarios; New game `CITY-HUD-R027` spec-only | spec:runtime | Replay/seed infra tested; no player-facing replayability design row |

## Responsiveness

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Perceived latency | PARTIAL | `docs/concepts.md:82-97` documents it and states it is "deliberately not faked"; lag rings `src/engine/core/perf.ts`; no spec row, no implementation | standards | Documented and measured; needs its own row |
| Optimistic UI | PARTIAL | `OptimisticAction` `src/engine/core/optimistic.ts` + test; un-wired per `docs/concepts.md:99-117` | spec:control | Primitive tested; control surface still refuses instead of previewing |
| Graceful degradation | HAVE | `RenderHostMachine` Schematic fallback + test (`CITY-RUNTIME-R001.5`); tier chain `src/engine/core/degradation.ts` + test | — | No-GPU fallback and tier chain both implemented and tested |
| Progressive enhancement | MISSING | No code, no spec row; nearest analog is the schematic fallback and 2D schematic view | none | Triage: reframe — fold into R001.5 degradation tiers |
| Skeleton screens / placeholders | PARTIAL | Loading overlay with progress strip + tips `src/game/ui/loading/index.ts:5` (`CITY-HUD-R029`), implemented but no tests; no skeleton layouts | spec:hud | Overlay placeholder written, untested |
| Instant feedback | PARTIAL | Feedback widgets written (crosshair, damage-indicator, killfeed) with no tests; control actions apply at 20 Hz | spec:hud | Widgets untested; the named reticle/damage tests do not exist |
| Debounce / throttle | PARTIAL | Input batch ≤20 samples, one applied per control tick + test (`CITY-CONTROL-R004.3`); no UI debounce utility; bandwidth cap spec-only | spec:control | Input batching throttles agent input; no UI-level debounce |
| Prefetching | HAVE | Chunk prefetch queue (nearest-first, ≤2 in flight, cancel) + tests (`CITY-PERF-R012.2`); boot asset verify | — | Streaming prefetch implemented and tested |
| Loading masking | PARTIAL | Boot overlay + machine + test; overlay-over-world untested; seamless travel `CITY-MULTISCALE-R004` and interior fades `CITY-AVATAR-R002` spec-only | spec:multiscale | Boot overlay tested; seamless transitions and fades unimplemented |

## Interface

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Progressive disclosure | PARTIAL | `docs/concepts.md:119-136` (rule, "not implemented everywhere"); bounded tail `src/engine/core/perf.ts:56,75` tested (`CITY-PERF-R011.6`); tour `src/engine/core/ui.ts:1048` untested | standards + spec:hud | Substance in debug view; no owning row; tour untested |
| Information scent | HAVE | `src/engine/control/descriptors.ts:19,47-63` + test (`CITY-CONTROL-R004.5`); `docs/concepts.md:138` | — | Scent lives on control surface, not HUD |
| Visual hierarchy | PARTIAL | Road hierarchy `src/engine/core/render3d/roads.ts:38`; label priority `src/engine/scene3d/labels.ts:54` + test; `CITY-HUD-R032` regions unlanded | spec:hud | No row owns UI hierarchy; scene-side substance only |
| Gestalt principles | MISSING | No code, no spec row | standards | Triage: reframe — label collision + encoding table already embody parts |
| Fitts's law | MISSING | No row; nearest `CITY-HUD-R032` touch rules unlanded | spec:hud | Triage: reframe — fold touch-target rules into a landed layout row |
| Hick's law | MISSING | No code, no spec row | none | Triage: skip; nearest: notification queue cap (`CITY-HUD-R016`) |
| Recognition over recall | PARTIAL | Encoding legend + test (`CITY-WORLD-R025`); prompts row `CITY-HUD-R011` unlanded | spec:hud | Legend tested; key-name prompts and no principle row missing |
| Consistency / standards | HAVE | One encoding table + test (`CITY-WORLD-R025`); palette `kit/style/style.json:2`; AGENTS.md rules; constitution R-VI | — | statusPalette CIEDE2000 check (`CITY-ACCESS-R001.2`) still spec-only |
| Mental model | PARTIAL | Mode/DEMO badges + provenance-tested (`CITY-SOURCE-R006`); tour untested | spec:hud | Badges provenance-tested; tour untested |
| Wayfinding | PARTIAL | Stack exists: compass (untested), minimap/waypoints tested-unwired, labels tested; no end-to-end row; R015.5/.6 unlanded | spec:hud | Components graded separately; no row owns wayfinding whole |
| Minimap / compass | PARTIAL | Minimap entities/objectives/rotation implemented + tested (`CITY-HUD-R015.2/.3/.4`); compass untested; unwired — no imports from engine/embed | spec:hud | Wiring rows R015.5/R015.6 and e2e not landed |
| Waypoints / markers | PARTIAL | Waypoints + test (`CITY-HUD-R015.3`), unwired; atlas markers spec-only (`CITY-CRAFT-R005.11`, `CITY-EXPLORE-R003.2`, `CITY-MULTISCALE-R007.2`) | spec:hud | Waypoint primitives tested; atlas-scale markers still planned rows |
| Contextual prompts | PARTIAL | Row `CITY-HUD-R011` (`promptFor` in `src/engine/hud/prompt.ts`); file absent; no test | spec:hud | Spec row without implementation |
| Focus states / controller navigation | PARTIAL | Focus-visible CSS; dialog focus tested (`tests/engine/control/confirmDialog.test.ts`); `CITY-ACCESS-R001.5` row, `src/engine/access/keyboard.ts` absent; regions primitive orphaned | spec:accessibility | Gamepad UI navigation owned by no row anywhere |
| Readable text at distance (legibility) | HAVE | `src/engine/scene3d/labels.ts:14` (12 CSS px floor) + tests; label bar in `tests/engine/cityFidelity.test.ts` | — | HUD text-size scaling (`CITY-ACCESS-R001.6`) still spec-only |
| Safe area / overscan | PARTIAL | Row `CITY-HUD-R032` (safe-area insets, layout); no `safe-area-inset` anywhere in src; viewport meta lacks `viewport-fit` | spec:hud | Spec row without implementation |
| Accessibility (remapping, subtitles, colour-blind modes, motion comfort) | PARTIAL | Full domain `CITY-ACCESS-R001.1–.8`; orphaned `src/engine/accessibility.ts` — unimported, untested; no `src/engine/access/*`; no e2e; remap row lacks `bindings.json` | spec:accessibility | Rich spec, one orphan helper file; all eight proofs unlanded |
| Localization | MISSING | No code, no spec row | none | Triage: skip for English-only campaign; open row only if hosts need it |

## Multiplayer

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Client-side prediction | PARTIAL | Row `CITY-ONLINE-R003.1` (`src/net/predict.ts` planned — dir absent); primitive `src/game/networking/networking/latency/predict.ts:23` unwired, untested | spec:online | Single-player sim needs none; multiplayer primitive orphaned |
| Server reconciliation | PARTIAL | Row `CITY-ONLINE-R003.1` (blend <5 cm/100 ms, snap); primitive `reconcile.ts:17` unwired, untested | spec:online | Spec row + orphan primitive only |
| Rubber-banding (network) | MISSING | No code, no spec row | none | Triage: skip — R003.1 blend/snap reconciliation is the chosen mechanism |
| Entity interpolation | PARTIAL | Render-side landed: `src/engine/runtime/worldSync.ts:498` + wired; but R001.4's test absent, no test calls `interpolate()`; remote side R003.2 planned | spec:runtime + spec:online | Implemented but untested; remote interpolation still planned |
| Extrapolation / dead reckoning | PARTIAL | Row `CITY-ONLINE-R003.2` (≤250 ms extrapolate then hold); no implementation, no primitive | spec:online | Spec row without implementation |
| Lag compensation / rewind | PARTIAL | Rows `CITY-ONLINE-R003.3/.4` (15-tick ring, 250 ms clamp); primitives `history.ts`, `rewind.ts`, `aim.ts` unwired, untested | spec:online | Spec rows + orphan primitives only |
| Rollback netcode | PARTIAL | Primitive `rollback.ts:14` (`StateRollback`) unwired, untested; no spec row owns rollback | spec:online | Orphan primitive; spec: add row or delete primitive |
| Authoritative server | PARTIAL | Constitution R-XII; local authority proven (`tests/engine/runtime/tick.test.ts`, zero main-thread `step`); session server mostly unlanded | spec:online | Local sim authority tested; session server mostly unlanded |
| Tick rate | HAVE | `src/engine/runtime/constants.ts:8-10` (`SIM_TICK_HZ=20`); test `fixed_tick_catchup_cap_and_no_main_thread_step` (`CITY-RUNTIME-R001.1`) | — | Server-side 20 Hz (R001.1) still planned |
| Snapshot compression / delta encoding | PARTIAL | Delta encoding landed for sim→render + tests; netcode delta/batch/compress (`CITY-ONLINE-R002.3`) planned; primitive `delta.ts:39` orphan | spec:online | Delta tested locally; wire compression unlanded |
| Interest management / relevancy | PARTIAL | Row `CITY-ONLINE-R001.3` (400 m, 256 entities, planned); local chunk streaming landed + tested (`CITY-ARCH-R005`) | spec:online | Network relevancy spec-only; local streaming tested |
| Jitter buffer | PARTIAL | No row names it; mechanism = R003.2 100 ms interpolation buffer (planned) + R002.2 sequenced unreliable channel (planned) | spec:online | Absorbed by planned buffers; no dedicated row |
| Clock synchronization | PARTIAL | Game clock machine landed + tested (`CITY-RUNTIME-R002.3`); multiplayer sync only R003.2 Ping/Pong (planned) | spec:online | In-game clock solid; server time authority unlanded |
| Input-to-photon latency | PARTIAL | `docs/concepts.md:82-97` (documented, deliberately not faked); lag/tick rings tested; true input-to-photon row absent | spec:performance + standards | Measurement primitives exist; row absent |
| Bandwidth budget | PARTIAL | Rows `CITY-ONLINE-R002.3` (token bucket) + `CITY-ONLINE-R001.1` planned; `src/server/budget.ts` absent; primitives orphan, untested | spec:online | Spec rows + orphan primitives only |
| Cheat resistance | PARTIAL | Rows `CITY-ONLINE-R006.1–.6` planned; anticheat primitives orphan, untested; trust boundary landed: preview→confirm write path proven in unit and e2e | spec:online | Write-trust boundary proven; server cheat ladder unlanded |

## Systems correctness

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Systems correctness | PARTIAL | AGENTS.md rules 5-6; constitution R-XI; renderHost machine tests | standards | Umbrella property; rests on tests, machines, gates — no formal proofs |
| Liveness | PARTIAL | `docs/concepts.md:183-200`; ticker and lobby promotion tested; no end-to-end "never stalls" assertion | standards | Documented; no global assertion |
| Deadlock freedom | PARTIAL | `docs/concepts.md:202-218` ("by construction, not by proof"); substep cap; single writer, no locks | standards | Freedom itself unproven and untested |
| Livelock | MISSING | No code, no spec row, no concepts entry | standards | Triage: reframe — fold into docs/concepts.md formal-properties pass |
| Starvation | MISSING | Only a CI-runner comment; no game/spec mention | standards | Triage: reframe — define for queues/tier controller or concepts doc |
| Race conditions | PARTIAL | MessageChannel single-writer + seq ordering tested; docs/concepts.md:220-237; no concurrency stress suite | spec:runtime | Single-writer + seq ordering tested; no race suite |
| Linearizability | PARTIAL | Tick boundary as contract documented; single-writer invariant documented; no dedicated test | standards | Documented invariant |
| Serializability | PARTIAL | Tick-level serialization tested (seq-ordered buffer apply); distributed serializability absent — no src/net, no tests/server | spec:online | Tick-level tested; distributed absent |
| Eventual consistency | PARTIAL | Source gaps + mirror sync tested (`CITY-SOURCE-R005`, ecosystemMirror); client reconciliation unimplemented | spec:online | Source gaps + mirror tested; reconciliation open |
| Idempotency | HAVE | `connector-create is idempotent` test; replay digest adds seed+log → identical state | — | Replay digest proves it |
| Atomicity | HAVE | `ten_manual_slots_quick_auto_and_atomic_write` test (corrupt overwrite refuses); plan/execute two-phase write tested | — | Saves and writes atomic |
| Determinism | HAVE | `seed_and_log_reproduce_every_digest` test; `simDeterminism` eslint block; seeded mulberry32 only | — | Constitution R-XI genuinely enforced |
| Fixed timestep | HAVE | `src/engine/runtime/constants.ts:8-14` (20 Hz, 50 ms, 3 substeps, catch-up cap) + test | — | Interpolation lives untested in worldSync.ts |
| Floating-point determinism | HAVE | `tests/engine/arch/detmath.test.ts`; quantisation test; cross-engine digests in CI browsers | — | detmath + 1 cm/16-bit quantisation |
| Large-world coordinates / origin rebasing | HAVE | `src/engine/arch/frames.ts` (addresses, float32Spacing); antimeridian round-trip test; planet surface frame tested | — | Facts at `specs/arch/research.md:39` |
| Invariants | HAVE | Explicit machines with per-edge tests (9+ every_edge suites); budget gates | — | Machine-per-edge culture |
| Vacuously true | PARTIAL | `docs/concepts.md:239-257`; nonVacuous guard in `tests/engine/feel.test.ts`; not repo-wide enforcement | standards | Guard exists but used in one test file |

## Testing

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Fuzzing | MISSING | No fuzz code or spec row; only fuzzyMatch in search code | research | Triage: build — fuzz input-log commands under spec:runtime; replay harness already exists |
| Property-based testing | MISSING | No fast-check/quickcheck in package.json; no property tests anywhere | research | Triage: build — seed/quantisation/digest laws are natural property candidates |
| Golden / snapshot tests | HAVE | `tests/kit/golden.test.ts`; `e2e/golden.browser.ts`; `tests/engine/capture/compare.test.ts`; `kit/golden/approved.json` | — | Kit golden judgement, capture grids, runtime snapshot all tested |
| Regression gates | HAVE | `.github/workflows/ci.yml` + `perf.yml` (required + nightly); `tests/package/ci.test.ts` pins the gate structure | — | Budgets fail CI (constitution R-V) |

## Performance

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Frame budget | HAVE | `src/engine/core/frameBudget.ts:14,50,111` (120/60, ladder) wired; p95→tier in pipeline; tests + CI (`CITY-PERF-R008`) | — | Monitor + ladder wired; scene gates in CI |
| Frame pacing | PARTIAL | rAF loop + clamped dt + fixed-step sim tested; `src/game/renderer/create.ts` claims "60 fps pacing" but is an untested mock | spec:runtime | No render-side pacing cap; mock-only file |
| Percentile frame times (p99 / 1% lows) | HAVE | `src/engine/core/perf.ts:85,121-123` (fpsP50, fpsP1); p95 tracker; tests; `CITY-PERF-R007/R011.6` | — | Telemetry ring (R013.1) still unbuilt |
| Hitches / stutter | PARTIAL | slowFrames + worst-1s floorFps + test; GC-hitch label throttle untested; no row names hitches | spec:performance | Slow-frame count measured; no spike detector or hitch gate |
| CPU-bound vs GPU-bound | PARTIAL | `specs/performance/research.md:8-9` (main-thread bound); CDP profiler sections + test; no GPU timer, GPU side unmeasured | spec:performance | Research ranks frames main-thread bound; no automated classification |
| Bandwidth-bound / fill-rate-bound | PARTIAL | Static 0.75 scale ("cuts the overview's fill-rate"); gpuMiB budgets; no fill-rate measurement, budget or row | research | Decision exists; no measurement or row |
| Draw calls | HAVE | `src/engine/core/budgets.ts:22` (150/district); measured from real scene graph; CI gate + profile caps (`CITY-PERF-R008`) | — | Measured per district; CI gate |
| State changes | MISSING | No code (three.js/WebGPU abstracts it); no spec row | none | skip — material batching (R016.3) reduces it implicitly |
| Instancing / batching | HAVE | One instanced draw per particle type; BatchedMesh static batches; traffic/canopy/boat InstancedMesh; e2e + tests (`CITY-PERF-R001/R002` batching.ts unbuilt) | — | Instanced broadly; R001/R002 batching.ts row unbuilt |
| GPU-driven rendering | PARTIAL | `src/engine/render/clusters.ts` full compute culler; e2e-proven; opt-in only, city scene draws no families yet (`CITY-RENDER-R012`) | spec:render | Built and proven; not adopted |
| Indirect draws | HAVE | `clusters.ts:103-104,162-175` (IndirectStorageBufferAttribute + setIndirect); e2e asserts exact per-stop triangle counts (`CITY-RENDER-R012`) | — | Opt-in; indirect args written by compute |
| LOD (level of detail) | HAVE | Kit 3-level chains + meshlets (`CITY-KIT-R022`); runtime switch/cross-fade (`CITY-RENDER-R008.2/.3`); 65 m rig swap; R008.4 wiring blocked on absent chunks.ts | — | Landed in layers, all tested; wiring missing |
| HLOD | MISSING | No code; no spec row | spec:performance | reframe — nearest owner is far-field impostors (R012.3) + rings (R012.4) |
| Impostors | PARTIAL | Row `CITY-PERF-R012.3` only; `impostors.ts` absent; far terrain answered by landed terrainRings (R012.4) | spec:performance | Row only; rings cover far-field terrain |
| Culling (frustum, occlusion, distance, small-object) | PARTIAL | Frustum (clusters), shadow-caster layers, distance rig swap: tested; occlusion/small-object: absent | spec:render | Three of four culled; two absent |
| Hierarchical Z-buffer (HZB) | MISSING | No code; no spec row | none | skip — meshlet cone culling covers the need |
| Streaming | PARTIAL | Queue, genQueue, worldgen worker, terrain, rings built+tested; zero runtime callers; `chunks.ts` absent | spec:performance | Built but unwired; chunks.ts is the blocker |
| Asset compression (texture, mesh) | HAVE | meshopt meshes + test; pinned toktx KTX2 ETC1S/UASTC + tests (`CITY-KIT-R023.3`); engine decodes both | — | Kit builds compressed; engine decodes |
| Shader precompilation / pipeline cache | MISSING | No code, no spec row; three.js compiles lazily; programs counted unguarded | spec:render | reframe — add a program-count guard |
| Shader permutations | PARTIAL | One node graph per class (`CITY-RENDER-R001.2`) + test; no variant budget | spec:render | Node materials replace permutations; no guard |
| Register pressure / occupancy | MISSING | No code; no spec row | none | skip — compiler domain |
| Async compute | PARTIAL | Compute dispatches exist (meshlet cull); no overlap/scheduling; no row | spec:render | Dispatch yes; overlap no |
| Time slicing / amortization | HAVE | Rings build ≤1/update + tests; fixed-step sim with catch-up cap; dt clamps; control accumulator | — | All tested |
| Job system / multithreading | PARTIAL | Sim/render/worldgen workers + threaded Jolt (2 job threads) tested; `genPool.ts` absent (`CITY-ARCH-R012`); no task graph | spec:arch | Workers tested; genPool absent |
| Data-oriented design / cache locality | PARTIAL | SoA snapshot, frame addresses, typed rings tested; no cache-locality row, audit or measurement | spec:arch | Structures tested; no locality audit |
| Memory pools / allocation-free frames | HAVE | `pool.ts` + frame/step heap-growth gates in unit and perf projects (`CITY-ARCH-R017`) | — | Genuinely gated; tests only, no lint |
| Dynamic resolution / upscaling | PARTIAL | `profiles.ts` renderScale 0.75 declared, never read; hardcoded `setPixelRatio(0.75)`; no adaptation or upscaler; no row | spec:arch | Static scale hardcoded; profile value unread |
| Variable rate shading (VRS) | MISSING | No code; no spec row | none | skip — WebGL2-first backend lacks it |
| Profiling / GPU timers | PARTIAL | CPU profiling + frame timers tested; GPU timestamp row (`CITY-PERF-R010.3`) unbuilt; no pass timers | spec:performance | CPU side real; GPU side spec-only |
| Overdraw | MISSING | No code; no spec row; nearest is R010.1 transparent-pass budget (unbuilt) | spec:performance | reframe — R010.1 is the natural home |
| Thermal throttling | PARTIAL | 4× CPU-throttled phone gates (on-demand e2e + CI perf job); phone budgets; tier ladder responds; no thermal model or sustained-load row | spec:performance | Throttled gates + ladder; no thermal model |
## Light

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| PBR (physically based rendering) | HAVE | `src/engine/render/materials.ts:61-68` (MeshStandardNodeMaterial); tests `one_node_material_per_class_and_no_raw_shader`; kit bakes PBR maps (`CITY-RENDER-R001.2`) | — | Raw shaders banned by lint |
| Linear colour space | HAVE | `src/engine/scene3d/pipeline.ts:82` (linear→sRGB output); colour-management tests | — | FXAA runs in linear |
| HDR rendering | HAVE | ACES + exposure 0.78; bloom threshold 1.25 needs HDR headroom; HDR buffer test (`CITY-RENDER-R007.3`) | — | Half-float target is three's default; not declared |
| Global illumination (GI) | MISSING | No code; no spec row | none | Triage: skip — baked AO + IBL + hemisphere cover ambient need |
| Multi-bounce GI | N/A | — | — | Offline/RT technique; fits neither raster target nor budgets |
| Path tracing | N/A | — | — | Out of scope for this stack |
| Ray tracing (hardware ray queries) | N/A | three.js WebGPU/WebGL2 stack exposes no ray-query pipeline; no row | — | — |
| BVH / BLAS / TLAS | N/A | No RT pipeline; meshlet clusters are frustum/cone culling, not BVH | — | — |
| Radiance cache / irradiance cache | N/A | Path-tracing light-cache technique; no row | — | — |
| DDGI (dynamic diffuse GI probes) | N/A | Probe/voxel GI; wrong fit for budgeted browser rasterizer | — | — |
| Surfels | N/A | Point-based GI rendering; not this game's target | — | — |
| Voxel GI | N/A | Out of scope for WebGPU/WebGL2 city | — | — |
| Screen-space GI (SSGI) | MISSING | No code, no spec row | none | Triage: skip — R005.5's screen-space term is occlusion, not GI |
| ReSTIR (DI / GI) | N/A | Reservoir light-transport method; path-tracing family | — | — |
| Importance sampling | MISSING | No own sampler; IBL prefiltering lives inside three's PMREMGenerator | none | Triage: skip |
| Next-event estimation | N/A | Path-tracing concept; no row | — | — |
| Russian roulette | N/A | Path-tracing termination trick; no row | — | — |
| Light probes / reflection probes | PARTIAL | Row `CITY-RENDER-R005.4`; primitive `src/game/environment/reflections/*` + test; scene binds static PMREM room env; never bakes or rebakes probes | spec:render | Probe primitive + tests; live bake absent |
| Image-based lighting (IBL) | HAVE | PMREMGenerator.fromScene(RoomEnvironment) `scene.ts:1093-1095`; environmentIntensity 0.25; every tier keeps env; tier tests | — | Env is static room, not sky bake |
| Area lights | MISSING | No RectAreaLight code, no spec row | none | Triage: skip — point registry + emissive heads own street light |
| Photometric lights / IES profiles | MISSING | No code, no spec row | none | Triage: skip — stylized palette lighting |
| Light clustering / tiled lighting | PARTIAL | `src/engine/render/nightLights.ts` (1024 tiled / 8 nearest / decal path) + test (`CITY-RENDER-R002.5`); selection unwired; no tiled node in scene | spec:render | Selection written+tested but unwired |
| Emissive surfaces | HAVE | `src/engine/core/render3d/windowEmissive.ts` (`CITY-WORLD-R066/R103`) + tests + e2e night_windows; bloom gated to emissives | — | Night windows live and tested |
| Caustics | HAVE | `src/engine/planet/surface-water.ts:117` + e2e `refraction_ripples_and_caustics_on_supported_profiles` (`CITY-PLANET-R002.6`) | — | Globe water only; city-water caustics pending |
| Physically based sun and sky intensity | PARTIAL | Rows `CITY-RENDER-R002.1/R002.2`; live: sunFromClock + tests; `sky.ts`/`lightCycle.ts` files and tests absent | spec:render | Artistic day/night cycle, not a physical sky model |

## Shadows and darkness

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Shadow maps | HAVE | `pipeline.ts:74-77` (PCFShadowMap, tier sizes 2048/1024/512); casters/receivers; tier tests; static casters merged into one proxy + test (`CITY-PERF-R016.4`) | — | Single directional map |
| Cascaded shadow maps | PARTIAL | Row `CITY-RENDER-R006.1` (3/2/1 cascades); primitive `src/game/rendering/shadows/cascades.ts` + test; live path is one map | spec:render | Cascade primitive tested; live renderer not cascaded |
| Virtual shadow maps | MISSING | No code, no spec row | none | Triage: skip — 2048px map within ≤400 m fits budget |
| Ray-traced shadows | N/A | No RT backend in the stack; no row | — | — |
| PCF / PCSS soft shadows | PARTIAL | PCF live + tests; softness 0–1 primitive; PCSS absent; no browser proof | spec:render | Basic PCF + softness; PCSS never specced |
| Contact shadows | MISSING | No code, no spec row | none | Triage: skip — grounding reads via shadow maps + baked AO |
| Shadow bias / acne / peter-panning | MISSING | No bias/normalBias code, no spec row | none | Triage: skip — three's PCF defaults cover these map sizes |
| Ambient occlusion (SSAO / GTAO / RTAO) | PARTIAL | Baked AO landed (`CITY-KIT-R006`); `tests/kit/ao.test.ts` asserts zero SSAO/GTAO passes; screen-space term: untested unwired primitive, `aoPass` always null | spec:render | Baked AO is the AO; screen-space term unwritten |
| Specular occlusion | MISSING | No code, no spec row | none | Triage: skip |
| Bent normals | MISSING | No code, no spec row | none | Triage: skip |
| Capsule shadows (characters) | MISSING | No code, no spec row; characters cast ordinary shadow-map shadows | none | Triage: skip |

## Materials and surfaces

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| BRDF | HAVE | three physically-based BRDF via node materials; audit refuses non-PBR lit surfaces | — | BRDF evaluation lives in three.js (peer-dep seam, R-XIII) |
| GGX / microfacet model | HAVE | MeshStandardNodeMaterial is a GGX microfacet BRDF; roughness/metalness wired + tests | — | Distribution inside three.js |
| Multi-scatter / energy compensation | MISSING | No code, no spec row | none | Triage: skip — three's approximation fits the stylized look |
| Clear coat | MISSING | No clearcoat code, no spec row | none | Triage: skip |
| Sheen | MISSING | No code, no spec row | none | Triage: skip |
| Anisotropy | MISSING | No code, no spec row | none | Triage: skip |
| Subsurface scattering (SSS) | MISSING | No code; only passing mention in `CITY-CHARACTER-R001.3` — no owning row | spec:render | Triage: reframe — skin is albedo-only today |
| Translucency / transmission | PARTIAL | Glass: opacity 0.35, transmission 0 by row + tests; water refraction via refract node + e2e; physical material transmission absent | spec:render / spec:water | Opacity translucency + screen refraction |
| Thin-film interference | MISSING | No code, no spec row | none | Triage: skip |
| Fresnel | PARTIAL | `surface-water.ts:131` fresnel term exercised by e2e; row `CITY-WATER-R002.1` reflectance ramp unimplemented; no direct assertion | spec:water | Term lives in globe-water shader; unasserted |
| Roughness / metalness workflow | HAVE | Swatch roughness/metalness; ORM split nodes; `tests/engine/render/materials.test.ts` | — | — |
| Normal mapping | HAVE | Catalog normalMap + kit normal maps + tests + golden material balls | — | — |
| Parallax occlusion mapping (POM) | MISSING | No code, no spec row | none | Triage: skip |
| Displacement / tessellation | PARTIAL | Water Gerstner vertex displacement via positionNode + CPU mirror tests; GPU readback acceptance unrunnable in unit env; tessellation absent | spec:render | Displacement written; GPU half unproven |
| Detail maps | PARTIAL | Authored grain baked into macro terrain map; trim-sheet bands; no tiling detail-overlay system, no row | none | Grain baked in; overlay system absent |
| Triplanar mapping | MISSING | No code, no spec row | none | Triage: skip — terrain uses biome vertex colours + macro map |
| Texture bombing / anti-tiling | HAVE | Shared 1024px trim sheet, disjoint bands; audit forbids flat-colour untextured surfaces; one sheet + bands asserted | — | Rows carry cross-repo OVERSTORY-DESIGN-R012.2/R012.10 IDs |
| Decals | PARTIAL | Rows: `CITY-AVATAR-R004` dent decals (file absent), `CITY-RENDER-R002.5` light-pool decals (selection only), `CITY-WATER-R004.3` splash marks; code: customize addDecal untested | spec:avatar / spec:render | No impact dents; customize decals untested |
| Weathering / wear masks | PARTIAL | Row `CITY-WORLD-R057` "weathered facades"; planned e2e absent; no implementation | spec:world | Spec row only; no wear masks |
| Wetness / puddles | PARTIAL | Wet-road shading wired+tested (`CITY-PLANET-R014.5` path); wetness/puddle sim tested; rendered puddle specular (`CITY-WORLD-R053`) and wet sand pending | spec:world / spec:water | Sim + road shading tested; no visible puddles yet |
| Snow / dust accumulation | PARTIAL | Snow sim + tests; terrain snow by elevation; winter config untested; dust lift; city-surface accumulation and foliage snow pending | spec:render / spec:planet | Sim snow + dust lift; no accumulation masks |
| Texel density | MISSING | No code, no row; nearest: texture-memory budgets + planned `kit:validate` (`CITY-KIT-R025`) | spec:kit | Triage: reframe — add px-per-metre gate to kit budgets |
| Virtual texturing | MISSING | No code, no spec row | none | Triage: skip — KTX2/basisU pinned maps are the owned path |
| Scanned / photogrammetry materials | N/A | Kit is hand-authored Blender + Material Maker .ptex; constitution R-VII bans external files | — | — |
| Material layering / blending | MISSING | No code, no spec row | none | Triage: skip |

## Reflections

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Screen-space reflections (SSR) | MISSING | No code; specs explicitly refuse it: `specs/render/plan.md:18` "no planar or screen-space reflection" | none | Triage: skip — env-probe-only reflection is the designed choice |
| Ray-traced reflections | N/A | No RT backend in the stack; no row | — | — |
| Planar reflections | MISSING | No code; rows explicitly exclude (`water.ts:15-17`; R006.3 source scan forbids planar cameras) | none | Triage: skip — water reflects env map only |
| Reflection probes / box projection | PARTIAL | Row `CITY-RENDER-R005.4`; primitive + test; probe bake file `src/engine/render/probe.ts` absent; scene binds static RoomEnvironment PMREM; no box projection | spec:render | Probe state tested; live bake and projection absent |
| Glossy reflections | PARTIAL | Roughness-driven glossy env reflection via three PBR sampling of PMREM env; water roughness 0.35 reflects env only; unmeasured | spec:render | IBL gloss works; unmeasured |
| Hybrid reflections (SSR + RT + probe fallback) | N/A | Stack has no SSR or RT tier; specs fix env-probe-only (`plan.md:18`) | — | — |

## Sky, air and water

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Physically based sky / atmospheric scattering | PARTIAL | Gradient domes `scene.ts:1190-1223`; SkyManager + test (`CITY-RENDER-R005.2`); row `CITY-RENDER-R002.1` names `sky.ts` SkyMesh — file absent | spec:render | Physical sky row unspecced-as-built; dome is canvas gradient |
| Aerial perspective | PARTIAL | Row `CITY-RENDER-R004.1` + `CITY-WATER-R002.2`; linear fog crossfade; `atmosphere.ts` absent | spec:render | Fog color lerp is the only depth cue |
| Volumetric fog / froxels | MISSING | No code, no row; analytic fog only | spec:render | Triage: skip — analytic fog fits phone budgets |
| God rays / light shafts | MISSING | No code, no row | spec:render | Triage: skip — bloom/tone-map chain covers the look |
| Volumetric clouds | PARTIAL | Row `CITY-RENDER-R004.2`, `clouds.ts` absent; sprite cards; orbit noise clouds; game cloud layers + test | spec:render | Cards/noise only; no depth, volumes, ground shadows |
| Participating media | MISSING | No code, no row | spec:render | Triage: skip — no volume integration planned anywhere |
| Height fog | PARTIAL | Row `CITY-RENDER-R005.3` lists height type; `src/engine/render/fog.ts` absent; `FogType` lacks height | spec:render | Row specced with math; neither layer implements height |
| Rain / rain streaks / splashes | HAVE | `src/engine/render/weather.ts:139-174` (tiers 0/6000/12000); splash preset; wired; tests + e2e particle cap | — | Streaks, splash preset, wet roads all live and tested |
| FFT ocean | MISSING | No spectrum code; `src/engine/core/waves.ts:47-52` is 4 Gerstner components per `CITY-RENDER-R002.4` / `CITY-WATER-R001.1` | spec:water | Triage: skip/reframe — spec deliberately chose Gerstner sums |
| Foam / whitecaps | PARTIAL | Shore foam + CPU tests; GPU acceptance skipped (row kept SPECIFIED); breaking-wave foam spec-only; whitecaps unspecced | spec:water | Foam shader unverified on GPU; no whitecap row |
| Shoreline wetness | PARTIAL | Wet roads wired+tested; game wetness/puddles tested (`CITY-PLANET-R014.5`); wet-sand shore spec-only | spec:water | Road wetness live; beach wet-sand tint not built |
| Underwater scattering / absorption | PARTIAL | Planet-ocean absorption e2e-verified (`CITY-PLANET-R002.6`); underwater view/scattering `CITY-WATER-R005.1-3` spec-only, `underwater.ts` absent | spec:water | Orbit-to-shore absorption real; diver's view open |
| Refraction | PARTIAL | Seafloor refraction e2e-verified both backends; city waterline bend `CITY-WATER-R006.2` spec-only; glass transmission 0 by row | spec:water | Planet-scale refraction verified; city-scale open |

## Nature

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Foliage translucency | MISSING | No code, no row; foliage is opaque standard material; leaf kit assets exist | spec:kit | Triage: reframe under CITY-KIT foliage material class |
| Wind animation (trunk, branch, leaf) | PARTIAL | Primitives `src/game/environment/wind/visuals.ts:33-50` (unwired, untested), WindManager.animateVisuals tested; row's `windVisuals.ts` GPU sway absent | spec:render | No tree/leaf vertex sway in any renderer; row unlanded |
| Grass blades | PARTIAL | Kit tuft/clump assets only; no blade geometry/shader, no row | spec:kit | Tufts are the style; blades would need a new kit row |
| Procedural scattering | PARTIAL | Seeded per-tile foliage + test; park props; roadside clutter tested (`CITY-WORLD-R057`); planet flora scattering `CITY-PLANET-R011.3` spec-only, `life.ts` absent | spec:planet | City scattering tested; biome-driven flora layers open |
| Biome / ecotope rules | PARTIAL | RegionalBiome 6-field + zones tested; planet 15-biome map/catalog/life bias `CITY-PLANET-R011.1-.4` spec-only | spec:planet | City-side biome data tested; planet biome map open |
| Tree growth models (space colonization, L-systems) | MISSING | No code, no row | none | Triage: skip — no flora simulation anywhere in specs |
| Leaf litter | PARTIAL | 'leaves' debris type registry — un-wired, no test; row `CITY-RENDER-R005.6`, `debris.ts` absent; forest ground class spec-only | spec:render | Registry exists; placement/render/litter accumulation all open |
| Terrain blending (objects into ground) | MISSING | Objects seat on groundHeight but no splat/skirt/blend; no row | spec:world | Triage: reframe — seating exists, blending unspecced |
| Erosion / hydrology | PARTIAL | City drainage/flood tested (`CITY-WORLD-R119.12-.15`); planet drainage `CITY-PLANET-R002.5` + rivers `CITY-WATER-R003` spec-only; erosion/runoff planned | spec:planet | City drainage real; planet hydrology/erosion is plan-stage |

## Geometry and detail

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Virtualized geometry / meshlets | HAVE | Kit meshlet sidecars + tests (`CITY-KIT-R022.3`); WebGPU compute culler + unit + e2e (`CITY-RENDER-R012`) | — | WebGPU-only; `?clusters=1` until the e2e proof flips default |
| Mesh shaders | N/A | WebGPU/WebGL2 have no mesh-shader stage; meshlet indirect culling is the target's equivalent | — | — |
| Alpha to coverage | MISSING | No code, no row; MSAA renderer exists but `alphaToCoverage` never set | spec:render | Triage: skip — sorted blending + no cutout foliage today |
| Alpha testing vs alpha blending | PARTIAL | Blend used+specced (glass, particles); `alphaTest` appears nowhere; no governing cutout row | spec:render | Blend side real; testing side absent |
| Order-independent transparency | N/A | Low-overlap transparency; three.js sorted blending serves both backends; no OIT row or demand | — | — |
| Hair and fur strands | N/A | Stylized low-poly city; hair is catalog mesh style ≤400 tris, not strands | — | — |
| Cloth simulation | N/A | Clothing is static slot parts on the shared rig; no cloth row | — | — |
| Skinning / blend shapes | PARTIAL | Skinning landed: shared-rig pack + tests + e2e skinned-animation triggers; blend shapes/morph targets absent | spec:character-creation | Skin+clips verified in browser; zero morph targets in tree |
| Silhouette detail | PARTIAL | Silhouette-preserving LOD + test; golden renders gate look; VISION landmark-silhouette identity; no dedicated row | spec:kit | LOD+goldens protect silhouettes; no detail row |
| Bevelled edges / edge wear | PARTIAL | Row `CITY-KIT-R003` + style data; bevel primitive applied ad-hoc, not per material class; edge wear unspecced | spec:kit | Data+primitive exist; style-driven application open |

## Camera

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Tone mapping (ACES / AgX) | HAVE | `src/engine/scene3d/pipeline.ts:78` (ACESFilmic per tier) + tier tests (`CITY-RENDER-R007.3`); legacy ACES/Reinhard/Hable/Linear + test | — | AgX absent; ACES wired + tier-tested |
| Exposure / eye adaptation | PARTIAL | Fixed live exposure 0.78 (no test asserts it); photo EV ±2 tested but never applied to renderer; legacy adjust/clamp/auto-target + tests; R007.3 1.5 s adaptation | spec:render | No adaptation loop; photo EV not applied at capture |
| Colour grading / LUT | PARTIAL | `src/game/rendering/color-grade/lut.ts:13-25` (4³ default, not R007.4's 32³); flag-only tests; unwired | spec:render | Not in live pipeline; grading math untested |
| White balance | MISSING | No row, no code | spec:render | Triage: skip, or reframe under R007.4 grading |
| Physical camera (aperture, shutter, ISO) | PARTIAL | f-stop 1.4–16 primitive (DOF-only, untested); photo machine exposes FOV + EV only; no shutter/ISO anywhere; `CITY-RENDER-R003.1` | spec:render | Extend R003.1 if physical camera wanted |
| Depth of field / bokeh | PARTIAL | `src/game/rendering/depth-focus/*` + fx/dof; `CITY-RENDER-R007.5`; flag tests; unwired | spec:render | R007.5's "photo mode + dialogue only" not enforceable yet |
| Motion blur | PARTIAL | `src/game/rendering/motion-blur/*` + real tests; `CITY-RENDER-R007.6`; unwired; no GPU velocity buffer | spec:render | No live pipeline pass |
| Bloom / glare | HAVE | Live bloom node (threshold 1.25, emissive-only), tier gates + tests (`CITY-RENDER-R007.2`) | — | "Glare" (streaks/dirt) absent; no pixel-level e2e proof |
| Lens flare | MISSING | No row, no code | spec:render | Triage: skip |
| Chromatic aberration | PARTIAL | `src/game/rendering/fx/aberration.ts:15-30` edge offset; `CITY-RENDER-R007.9`; flag-only tests; unwired | spec:render | R007.9 tier/reduced-motion gates unimplemented |
| Vignetting | PARTIAL | `src/game/rendering/vignette/*` + real tests; `CITY-RENDER-R007.7`; unwired | spec:render | Damage-boost hook absent |
| Film grain / sensor noise | MISSING | No row, no code | spec:render | Triage: skip |
| Lens distortion | MISSING | No row; CITY-WARP distortion is warp VFX, not a camera lens | spec:render | Triage: skip |
| Halation | MISSING | No row, no code | spec:render | Triage: skip |
| Image stability | PARTIAL | Row `CITY-AVATAR-R016`; engine file `src/engine/avatar/cameras/shake.ts` absent; legacy shake untested, unwired; acceptance test missing | spec:avatar | Overlaps camera damping |

## Anti-aliasing and temporal

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| TAA (temporal anti-aliasing) | MISSING | No row, no code | spec:render | Triage: skip — MSAA/FXAA cover AA today |
| TAAU / temporal upscaling | MISSING | No row; only static render scale 0.75/1.0 (`CITY-ARCH-R016`) | spec:render | Triage: skip unless upscaling becomes a budget lever |
| MSAA / FXAA / SMAA | PARTIAL | MSAA: profile→antialias + test (`CITY-ARCH-R016`); FXAA: live node, tier-gated + test; SMAA: enum stub; R007.8 guard file never created | spec:render | SMAA + R007.8 perf guard missing |
| Ghosting | MISSING | No row, no code | spec:render | Triage: skip — only meaningful with temporal passes |
| Disocclusion | MISSING | No requirements row; one plan-level mention | spec:render | Triage: build alongside TAA, else skip |
| Motion vectors | PARTIAL | `src/game/rendering/motion-blur/vector.ts` (rotation-delta, CPU) + tests; no GPU velocity buffer, unwired | spec:render | R007.6's per-pixel velocity buffer absent |
| Denoising (SVGF / a-trous) | MISSING | No row, no code | spec:render | Triage: skip — no temporal passes to denoise |
| Specular aliasing | MISSING | No row | spec:render | Triage: skip — material roughness handles it |
| Mip mapping | PARTIAL | three.js defaults + explicit config; kit KTX2 mip chain (`CITY-KIT-R023.3`) + test; no city-view mip QA gate | spec:kit | No city-view mip QA gate |
| Anisotropic filtering | PARTIAL | `trimSheet.ts:146` (`tex.anisotropy = 4`); no test, no row | standards | Only one texture configured; no policy documented |
| Temporal stability / flicker | PARTIAL | LOD hysteresis 10% margin + test (`CITY-RENDER-R008.2`); tier never flaps + test | spec:render | Object/tier stability only; no image-level temporal stability |
| Blue noise / dithering | PARTIAL | Row `CITY-RENDER-R008.3` ("dither pattern"); `lod/fade.ts` implements timing only — no dither pattern; no blue noise anywhere | spec:render | Dither substance missing from the row's own file |

## Audio

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Spatial audio / HRTF | PARTIAL | HRTF PannerNode primitives `src/game/audio/spatialize/*`; row `CITY-AUDIO-R001.2` names `src/engine/audio/spatial.ts` — absent; no listener-follows-camera, no tests, unwired | spec:audio | R001.2 engine layer never built |
| Occlusion / obstruction | PARTIAL | `src/game/audio/occlusion/*` (grid-cell ray) + tests; row `CITY-AUDIO-R012`; not the Jolt collision raycast R012 names; unwired | spec:audio | Built but not the specced mechanism |
| Reverb zones / convolution reverb | PARTIAL | ConvolverNode + synthesized IR; zones/transition + tests; row `CITY-AUDIO-R010`; built-ins room/hall/cave/chamber/outdoor, not R010's six; unwired | spec:audio | Built-ins differ from the row's zones |
| Doppler effect | PARTIAL | `src/game/audio/spatialize/doppler.ts:26-60` (343 m/s) + panner/source appliers; rows `CITY-AUDIO-R013` + R001.5 ±8% siren; no clamp, no tests, unwired | spec:audio | R013's `dopplerRatio` in engine layer absent |
| Ambience beds | HAVE | `src/engine/core/audio.ts:23-79` (city/street/room zoom crossfade + 6-district mix), synthesized sources; wired; tested; CI kit-suites gate | — | R001.3 time-of-day periods/beds.json absent |
| Randomized variation (pitch, volume) | MISSING | No pitch/volume randomization code; no row names it; nearest `CITY-AUDIO-R014` (also unimplemented) | spec:audio | Triage: build — extend R001.3/R014 beds |
| Audio LOD | MISSING | No row, no code; nearest is R001.2's 120 m start-range + distance attenuation primitive | spec:audio | Triage: build under R001.2 range rules, or skip |
| Adaptive / dynamic music | PARTIAL | Row `CITY-AUDIO-R018` (moods/bar-crossfade) — `src/engine/audio/music.ts` absent; only music-bus volume setting (`CITY-AUDIO-R008`) | spec:audio | No generative music engine at all |
| Sound priority / voice limiting | PARTIAL | Group priority primitives + test; duck/priority untested; 24-voice cap (R001.2) and mixer R009 absent; unwired | spec:audio | Priority tested; voice limiting never built |

## Production and quality

| term | status | evidence | lands in | note |
|---|---|---|---|---|
| Kill switches / feature flags | PARTIAL | `selectProfile`; `?quality=`; mods + test; settings tier; no feature kill switch | spec:package | Quality profiles, settings tier and mods tested; no feature kill switch |
| A/B captures | MISSING | No A/B or variant-capture code or spec row | spec:capture | Triage: reframe — `CITY-WORLD-R048.6` before/after views + golden compare cover variant proof |
| Blind review | MISSING | No blind-review code, row or skill | standards | Triage: skip — single-team repo; golden approvals are the review gate |
| Reference matching (photo targets) | PARTIAL | Golden judgeRender vs approved; reference cameras in capture + test; no photo targets by design (kit recipes forbid imported photos) | spec:capture | Golden renders act as targets |
| Look development | HAVE | Palette source + test `one_palette_source_and_no_literal_colours`; Material Maker path; golden material balls | — | Thin baked content (one ptex) |
| Telemetry / heatmaps | PARTIAL | Activity capture + test (`CITY-PERF-R013.3`); getPerf/samplePerf tested; R013.4 export untested; heatmaps are gameplay overlays | spec:performance | Activity + getPerf tested; export untested |
| Playtesting | HAVE | `skills/city-playtest-debug`; playtest:planet/headless commands; `e2e/play.browser.ts` (`CITY-PACKAGE-R009.4`); skills test | — | Headless runs, planet sandbox and agent-driven play command |
| Crash reporting | HAVE | `src/embed/errors.ts` typed refusals; boot machine + test; replayable bug bundle + test | — | No external collector (host-sink design, R013.4) |
| Bisecting regressions | PARTIAL | `scripts/replay.mjs` exit 5 at divergent tick + tests; no git-bisect or per-commit digest automation | spec:runtime | Replay pinpoints the divergent tick |
| Visual regression testing | PARTIAL | Golden browser suite + kit golden tests + capture compare; but absent from per-PR CI: no golden job, no test:golden script, capture harness incomplete | spec:capture | Mechanism stronger than PR screenshots, but not wired to PRs |

## Headline findings

1. **The simulation spine is genuinely solid.** Determinism (seeded streams, detmath, the `simDeterminism` lint, replay digests, cross-engine browser digests), the 20 Hz fixed-step sim worker, the clock machine, the closed-loop economy, day-night citizen schedules, chunk prefetch and the no-GPU schematic fallback are all implemented and tested. Constitution R-XI is enforced, not claimed.
2. **The feel foundation is real but bottom-up and un-wired.** Jolt character/vehicle physics is landed and tested (0.35 m step-up, 40° slopes, suspension, steering-by-speed, torque/friction curves, ragdoll), and `src/engine/core/feel.ts` primitives (coyote, hitstop, impact frame) are tested but no tick reads them and no row owns the wiring. The game-level layer above physics (`drive.ts`, walk controller, input buffering) is missing.
3. **Two stacks, one live.** Spec-wave modules under `src/engine/render/*` and `src/game/rendering/*` are largely unwired primitives with unit tests; the embed renders through `src/engine/core/render3d/` + `src/engine/scene3d/pipeline.ts`. The `frameEnvironment` that wiring rows name does not exist. Audio is split the same way: a wired CI-tested engine core vs a missing `src/engine/audio/*` layer.
4. **Chunk streaming is the biggest perf gap.** Queue, genQueue, worldgen worker, terrain and far rings are built and tested — but nothing in the runtime calls them; `src/engine/core/chunks.ts` is absent, which also blocks LOD wiring (`CITY-RENDER-R008.4`) and the batching rows.
5. **The motivation layer is the biggest design gap.** Missions, XP, achievements, seasons exist as a types file; the tutorial is written but untested and unwired; empire governance, explore anomalies and photo-mode wiring are spec-rich and code-free.
6. **Accessibility is a rich spec (R001.1–.8) with almost no code** — one orphan helper file, no motion/colour/caption/keyboard modules, no e2e, no remapping.
7. **All multiplayer netcode is spec-only** (~60 orphan modules under `src/game/networking/` and `src/game/anticheat/`, zero imports, zero tests); the write-trust boundary (preview→confirm) is the one proven part.
8. **The sky is a gradient dome, not scattering**; VISION's hurricane and rainbands live only in specs. City weather (rain tiers, splashes, wet roads) is the strongest rendered stack.
9. **Visual regression machinery beats PR screenshots but is not wired to PRs**: golden judgement, capture compare and approvals exist, yet CI has no golden job and no `test:golden` script.
10. **Several spec-named files/tests do not exist** (interpolate.ts, sky.ts, fog.ts, probe.ts, debris.ts, the water domain, `e2e/photo.browser.ts`, `tests/server/`): spec rows drifted from the tree and need reconciliation, spec-first.

## Totals

| status | terms |
|---|---|
| HAVE (of which 0 behind a switch that is off) | 50 |
| PARTIAL | 161 |
| MISSING | 78 |
| N/A for this game | 19 |
| **total** | **308** |

Bugs found while auditing: 0.

| section | HAVE | PARTIAL | MISSING | N/A |
|---|---|---|---|---|
| Game feel | 3 | 21 | 12 | 0 |
| Fun and motivation | 3 | 27 | 2 | 0 |
| Responsiveness | 2 | 6 | 1 | 0 |
| Interface | 3 | 11 | 4 | 0 |
| Multiplayer | 1 | 14 | 1 | 0 |
| Systems correctness | 7 | 8 | 2 | 0 |
| Testing | 2 | 0 | 2 | 0 |
| Performance | 9 | 15 | 7 | 0 |
| Light | 6 | 3 | 5 | 11 |
| Shadows and darkness | 1 | 3 | 6 | 1 |
| Materials and surfaces | 5 | 8 | 11 | 1 |
| Reflections | 0 | 2 | 2 | 2 |
| Sky, air and water | 1 | 8 | 4 | 0 |
| Nature | 0 | 6 | 3 | 0 |
| Geometry and detail | 1 | 4 | 1 | 4 |
| Camera | 2 | 8 | 5 | 0 |
| Anti-aliasing and temporal | 0 | 6 | 6 | 0 |
| Audio | 1 | 6 | 2 | 0 |
| Production and quality | 3 | 5 | 2 | 0 |
