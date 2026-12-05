# Auditor brief

Fill the `<…>` slots from step 1 and send one copy per track to a read-only search agent
(thoroughness "very thorough"). Send all tracks in one message.

```text
Read-only audit, thoroughness "very thorough". Do not edit anything, do not build, do not run the game.

Project: the arbora-city checkout (repo root given below), a TypeScript city sim/observer game:
a mayor walks streets in first person, drives, flies, sails, pilots ships, governs a city and
surveys planets; the city can be mirrored live from the Arbora platform.
Where things live: input/player: src/engine/control/ (playerSurface, inputBatch, confirmDialog),
src/engine/avatar/, src/engine/physics/jolt/ adapters; camera: src/engine/core/render3d/scene.ts
and specs/render/; UI/HUD: src/engine/core/ui.ts, src/engine/core/shell.ts, src/game/ui|hud/,
specs/hud/, specs/accessibility/; render: src/engine/render/ and src/engine/core/render3d/,
specs/render/; audio: src/engine/audio/, specs/audio/; net/server: src/server/, src/net/,
specs/online/; sim/AI: src/game/<domain>/system.ts per domain (GAME_SYSTEMS), specs/<domain>/;
kit/assets: kit/ (headless Blender build scripts, style data), specs/kit/; tests: tests/ (vitest,
mirrors src/) and e2e/ (playwright browser proofs); gates: .github/workflows/ (ci.yml budgets,
perf.yml timing lanes); data seam: src/source/ (CitySource, schemas, arbora, demo).
Specs are the source of truth: specs/<domain>/requirements.md rows CITY-<DOMAIN>-Rxxx name
files, caller chains and acceptance tests; the constitution is .specify/memory/constitution.md;
docs/concepts.md maps the un-wired game-feel primitives.
Feature switches: device profiles (phone/laptop/desktop) carry every budget, quality settings,
mods (src/engine/mods/), the demo/live source split (?source=demo, injected host), sandbox flags.
Play modes: on foot, cars and vans, boats, planes and helicopters, ship piloting, city
governance (map and street), atlas and planet survey. The mode players launch: the embed page
(pnpm dev serves src/embed/index.html; the demo source with a seed).
House rules that matter: budgets are gates (R-V); every lifecycle an explicit state machine
(R-VI); no network code in engine/source (R-I); live and demo never mix unlabelled (R-III);
generated assets built never committed (R-IV); no inhabitant harms another (R-VIII);
determinism via detmath and seeded generators (CITY-ARCH-R015); spec-first rows with an
acceptance test at an exact path::name (AGENTS.md).

Glossary with a meaning per term: skills/city-game-audit/references/vocabulary.md.
Your sections: <section names>.

For EVERY term in those sections, grep its likely spellings (see the stem table below) and read
enough code to judge. A spec row with no implementation is PARTIAL, not MISSING; an un-wired
primitive (like src/engine/core/feel.ts) is PARTIAL.

Return ONLY:
1. A markdown table, one row per term in glossary order:
   | term | status | evidence | lands in | opportunity |
   status: HAVE / HAVE (off) / PARTIAL / MISSING / N/A (add "+ bug" if you found a defect).
   evidence: file:line, test path::name, CITY- row id, or "none found".
   lands in: spec:<domain> / constitution / research / standards / none (one line why).
   opportunity: for THIS game, at most 20 words.
2. Five or six bullets: the highest-value gaps for <track goal>, with why.
3. <track-specific one-liner, e.g. "what the core loop actually is, from the code" / "what the
   live mirror does today">.

Be factual: PARTIAL rather than a guessed HAVE. Say when a feature exists only in a mode players
do not launch, or only behind a switch that is off. N/A only when the term truly does not fit
(and say what it maps to instead, e.g. hitstop → an impact freeze on the player's own actions,
since R-VVIII keeps inhabitants from harming each other).
```

## Track goals and grep stems

| track | goal for bullet 2 | grep stems |
|---|---|---|
| Feel | movement and controls that feel great | coyote, buffer, jump, shake, trauma, damp, spring, accel, friction, air, step, slope, ik, foot, ragdoll, rumble, haptic, gamepad, deadzone, sensitivity, ease, prefetch, fade |
| Play and interface | a world that is fun to explore and easy to navigate | quest, objective, reward, collect, discover, landmark, waypoint, marker, compass, minimap, prompt, tutorial, onboard, photo, schedule, subtitle, remap, colorblind, locali, hrtf, occlusion, reverb, doppler, ambience, music |
| Systems | correctness, safety nets and shipping quality | predict, reconcile, interpolat, rewind, authoritative, tick, delta, interest, jitter, latency, bandwidth, mutex, atomic, idempot, determinis, detmath, seed, digest, fixed, origin, assert, proptest, fuzz, golden, bench, blind, telemetry, bisect |
| Performance and nature | holding the frame budget with a denser, more natural world | p99, hitch, timestamp, indirect, instanc, cull, hzb, lod, hlod, impostor, stream, bc7, astc, ktx, pipeline cache, permutation, thread, alloc, overdraw, thermal, meshlet, alpha_to_coverage, oit, wind, grass, scatter, biome, litter, erode |
| Image | photoreal frames under the game's own light | ggx, multiscatter, clearcoat, sheen, aniso, subsurface, parallax, decal, wet, probe, ddgi, ssgi, restir, blas, ies, cluster, caustic, cascade, pcss, gtao, bent, ssr, box projection, atmosphere, froxel, fft, tonemap, exposure, dof, bloom, taa, motion vector, denoise, blue noise |
