# System inventory — the two game paths and the backlog

**Update 2026-12-31:** the older city embed is removed, with its island generator, layout,
box buildings, mount call and demo source. The planet world is the package's one page,
`src/embed/`. The tables below record the state before that removal.

Recorded 2026-12-30 at `387d463a` (PR #43 head), before any deletion or merge.
Method: every claim below was read from the code on this branch — entry wiring
(`vite.*.config.ts`, `package.json` scripts), renderer/clock/save/generator
imports, catalog and recipe counts from `build/kit` and `kit/`, and the spec
owners that bind each piece. Calls are **keep**, **merge** or **archive**;
nothing is deleted in this step.

The spine (per the delivery review and [vision-reconciliation](vision-reconciliation.md)):
**one game** — a seed produces a starter system and planet, the atlas and a
ground site refer to the same body, and the player zooms continuously from the
streets to the globe and back. The world preview at `/universe-preview/` is
aimed at that; the city embed at `/` is the older platform-as-city view, and
the platform view is optional (a host may opt into an Arbora district; a
disconnected player still gets the playable city).

## 1. Every way the game can be opened

| Entry | Wiring | Renderer | World generator | Clock | Save | Interface | Call |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` city embed | `src/embed/index.html` → `main.ts` → `mountCity` (`src/engine/index.ts`); dev root is `src/embed` (`vite.dev.config.ts:96`); prod bundle `vite.embed.config.ts`. Added 2026-11-28 (`41168a3e`). Host-mounted via `readHost()`; falls back to the demo source (`createDemoSource`) when no host object exists. | `src/engine/core/render3d*` — `WebGPURenderer` (three/webgpu) + `RenderPipeline` (`render3d/scene.ts:22`), shared pipeline in `src/engine/scene3d/pipeline.ts` (OVERSTORY-DESIGN-R012.1), **procedural `BoxGeometry` buildings** (`render3d/buildings.ts:369`), LOD helpers now in `src/engine/render/lod` | `src/engine/core/worldgen.ts` (+ `.worker.ts`, `worldgenClient.ts`) — fixed-curve island; `riverCentreAt` returns a fixed curve (`worldgen.ts:187`), the mounted seed drives every generator with no fallback (`worldgen.ts`); plots `layout.ts`, roads `network.ts`, `medullaLayout.ts` | `src/engine/core/clock.ts` (the city's one clock: injectable epoch seam, CITY-SOURCE-R003, and the game-day seam the spine shares) + runtime tick loop | `src/engine/runtime/save.ts` — versioned schema, one `localStorage` key `arbora-city.save.demo`; the spine's world records live in the same module's one store (`arbora-city.world:*`, keyed by world identity); slots `runtime/slots.ts`, backup `runtime/backup.ts` (unwired) | Panel-heavy mount UI, devTools, labels; `src/engine` UI code | **Merge** — demote to a host-mounted view of the unified world. Retire the demo fallback once the planet path is hostable. Nothing deleted yet. |
| `/universe-preview/` world preview | `universe-preview/index.html` (static shell) + `src/embed/world.ts` (756 lines) + 14 `preview-*.ts` modules (1 811 lines). Added 2026-12-02 (`e19a1d8e`). Opened by `playtest:planet` (`?seed=42&terrain=rust-v1` on the vite dev server); own e2e lane `e2e/world.config.ts` (port 5187, 3 test files). A production build exists (`build:world`, PR #44): it chains `kit:build` + `planet:build` before the vite build, so the `import.meta.glob('/build/kit/…')` families in `settlement.ts` resolve at build time; the output is `dist/world` with `index.html` at the root. | Same library: `WebGPURenderer` (three/webgpu) + `detectSoftwareRenderer`/`probeWebgpuAdapter`/`selectProfile` (`src/engine/arch/profiles.ts`); per-stage scenes (`galaxy/system/region/shore/settlement/walk/space`) | `src/engine/planet/*` (28 modules): `starter-world.ts` (recipe/seed/system/planet/site id chain), `spherical-terrain.ts`, `native-terrain.ts`, `surface-noise.ts`, `surface-water.ts`, `drainage.ts`, `erosion.ts`, `district-roads.ts`, `district-shore.ts`, `first-settlement.ts`, `settlement.ts`, `settlement-walk.ts`, `settlement-economy.ts`, `region.ts`, `coordinates.ts`; galaxy `src/engine/galaxy/catalog.ts`; optional Rust terrain `public/planet-engine/terrain-v1.wasm` (92 K, built by `scripts/build-planet-engine.mjs`) | One clock: `src/engine/core/clock.ts` owns the campaign day (`advanceDay`/`dayOf`; `economy.day` is its saved face) and the governor pace; weather samples the clock's day (`district-weather.ts`); the day/night lighting toggle stays a presentation override | The engine's one save store (`src/engine/runtime/save.ts`): `arbora-city.world:<instance>:<planetId>` for the settlement and `arbora-city.world:<instance>:<settlementId>:walk` for the walker pose (`worldSaveKey`/`readWorldRecord`/`writeWorldRecord`) | Full-viewport canvas, fixed header + control buttons/selects; per-stage panels from the `preview-*.ts` modules | **Keep — this is the spine.** It already walks galaxy → system → planet → settlement → street (`walk.ts`, `district-scenery.ts` transitions). |
| Root `index.html` | One empty `<div id="city">`, no scripts (`7d282a57`). The dev server's root is `src/embed`, so nothing serves this file; the embed build input is `src/embed/index.html`. | — | — | — | — | — | **Archived 2026-12-30** — dead shell, deleted; superseded by `src/embed/index.html`. |
| `pnpm dev:sandbox` / `pnpm dev:live` | `scripts/dev-sandbox.mjs` (arbora-sandbox micro host + dev host), `scripts/dev-live.mjs` (OAuth live Arbora). Both open the **embed** page through a host. | (embed) | (embed) | (embed) | (embed) | (embed) | **Keep as tooling**, flagged: no working host exists today — `arbora-sandbox` is unavailable (arbora 0.1.12 → medulla 3.3.6 unpublished). The embed's only live consumer is aspirational; this is the evidence for the "retire if nothing hosts it" option. |
| `pnpm playtest:headless` | `scripts/playtest-headless.mjs`, seed default `42`, 240 ticks, day 1 — drives the **embed** runtime. | (embed) | (embed) | (embed) | (embed) | — | **Keep as a fixture runner**, retargeted at the unified world when it exists. Seed 42 stays a test fixture, never the world. |
| `pnpm test:e2e` (main lane) | `playwright.config.ts`: 15 `e2e/*.browser.ts` files, chromium + firefox + webkit; embed-centric (`embed.browser.ts`, `dev.browser.ts`, `scenarios`, `replay`, `golden`, …). | mixed | mixed | mixed | mixed | mixed | **Keep, retarget** — the milestone-1 slice test (step 7 of the plan) becomes the acceptance gate; embed-only specs move behind the host-mount decision. |
| `pnpm exec playwright test -c e2e/world.config.ts` | `world.browser.ts`, `embed-source.browser.ts`, `planet.browser.ts`; swiftshader GL. | (preview) | (preview) | (preview) | (preview) | (preview) | **Keep** — this lane grows the milestone-1 test and the matched-screenshot visual check. |

## 2. Systems that own world state

| System | Where | Evidence | Call |
| --- | --- | --- | --- |
| Embed world + sim | `src/engine/core/*` (worldgen, layout, network, cityState, economy, governor, growth, …), runtime `src/engine/runtime/*` | `worldgen.ts` fixed river curve; `layout.ts` plot grid; seed required in `query.ts:63` (no default) | **Merge** — replaced by the planet path's ground and settlement; the fixed-curve river and the plot grid do not survive. |
| Planet world + settlement | `src/engine/planet/*` | World identity already seed + recipe: `${recipe}/${seed}/system/${i}` → `/planet/${j}` → `/site/0` (`starter-world.ts:34-89`); settlement records carry `version` (`settlement.ts:81`) | **Keep** — the spine's identity and ground. |
| Settlement layout v1 | `src/engine/planet/settlement.ts:41-52` | `foundingParcels`: a fixed table of **10 parcels** (anchors, widths, floors), only version-1 saves use it | **Merge** — replaced by the city build order (score water/grade/access → arterials → blocks → parcels → kit-footprint buildings), per the design notes. |
| Demo planet edits | `src/source/demo/planetEdits.ts` | The store's browser IndexedDB backend is archived; the demo source keeps its edit log in the one save store, keyed by the source's world identity (`demo/index.ts` `saveStoreBackend`) | **Archived** (step 3c) — the edit log lives in `arbora-city.world:*` like every other world record. |
| `src/game/mechanics/save.ts`, `src/game/audio/mute/persist.ts` | backlog game | Never reached by either page's world state | **Archived 2026-12-30** with `src/game`. |
| Kit assets | `kit/` (recipes: `families.json` 272 entries, `materials/`, stages 01–14, `cc0-manifest.json`, `sources.json`, `civilians.json`); built catalog `build/kit/catalog.json` **272 families**, +48 on this PR (`building.bank`, `building.factory`, …) | `src/engine/kit/load.ts` (`loadFamily`, `createKitLoader`) is shared by both paths; embed gates asset urls through the catalog (`render3d.ts:90-97`); preview hardcodes **22** GLB urls (`settlement.ts:27-50`, all 22 are catalogued) | **Keep the kit** (stable ids, recipes, catalog — reconciliation order #1). **Merge placement**: none of the 48 new family ids is in any generator's building list — the preview's list is hardcoded and dev-only; the embed places procedural boxes. A family counts when world generation places it. |
| `src/game` | 50 top-level folders, 332 dirs, 1 667 files | Engine imports exactly **12 lines** into it: LOD `define`/`fade`/`switch` (`core/chunks.ts`, `core/render3d.ts`), `PrecipitationType` (`render3d/scene.ts`), spring physics re-exports (`physics/spring.ts`), particle presets (`render/particleFrame.ts`). Spec index already calls the 501 `game-*` folders a backlog inventory folded into owners on 2026-12-03 (`specs/README.md:109`, `docs/vision-reconciliation.md:9`) | **Archived 2026-12-30** — the live coupling lines (LOD define/fade/switch/distances, `PrecipitationType`, spring re-exports, particle define/system/presets, vehicle tuning) were merged into `src/engine/` (`render/lod/`, `render/particles/`, `render/precipitation.ts`, `physics/spring/`, `physics/tuning.ts`) with their coverage tests moved to `tests/engine/`; the tree and `tests/game/` were deleted. |
| `third_party/` | 30 MB, 11 vendored demos (`3d-city`, `nerthus`, `cg-city-generator`, …) | `tests/package/thirdParty.test.ts` (CITY-PACKAGE-R005): vendored whole, pinned, licensed, and **game code never imports them** — verified: no `src/`, `scripts/` or `e2e/` reference | **Archived 2026-12-30** — pure reference material, deleted; verdicts live in `specs/arch/research.md`, tiers in `.config/upstream.json`, and the copies that stay in the tree are noticed in `THIRD_PARTY_NOTICES.md`. |
| `src/engine/scene3d/` | pipeline, characters, generators, labels, palette, roads, sequences, audit | The embed renderer's shared pipeline + scene helpers; imported by `core/render3d*`, `core/fidelity.ts`, `core/network.ts` | **Merge** into the one renderer (step 6 of the plan): one renderer for orbit, settlement and street, detail by distance. |

## 3. What the code actually shares today

- **One 3D library, two scene assemblies.** Both paths render with
  `WebGPURenderer` from `three/webgpu`; neither shares the other's scene code.
  The embed's pipeline/tier system (`scene3d/pipeline.ts`, `tiers.ts`) and the
  preview's profile detection (`arch/profiles.ts`) are independent.
- **One asset runtime, two placement paths.** `src/engine/kit/load.ts` serves
  both; the embed gates through the catalog, the preview hardcodes 22 urls.
- **One save store** (`src/engine/runtime/save.ts`: the embed's demo slot
  `arbora-city.save.demo` and the spine's world records `arbora-city.world:*`,
  keyed by world identity — the demo edit log lives there too). The demo
  edits' IndexedDB and the archived `src/game` saves are out; the R004
  slots/backup modules stay unwired.
- **Two world identity formats**: the planet path's seed+recipe address chain
  vs the embed's bare numeric seed — every mount names its seed now (the
  query refuses a missing seed), so the split is the address format alone.
- **One clock module, two tempos** (`core/clock.ts` is the city's one clock: the embed reads its injectable epoch seam for provisioning tickets, the spine's campaign day is owned by its game-day seam; the embed's real-time tick loop keeps its own tempo until the embed is demoted).
- **One seed fixture** (42) used by the dev launchers (`playtest:planet`,
  `playtest:headless`'s CLI default) and the e2e mounts — a fixture, not a
  world; no query default remains.

## 4. Gaps this inventory exposes

1. The built preview page has **no browser proof**: `build:world` (PR #44)
   bundles `/universe-preview/` to `dist/world`, but the e2e lane serves
   the vite dev build, so the static output carries no browser proof yet.
2. Nothing hosts the embed today (`dev:sandbox`/`dev:live` point at a
   host that cannot run), so the embed's "host-mounted view" has no consumer
   yet.
3. The 48 new kit families from PR #43 are **placed by nothing**: the preview
   hardcodes 22 older families, the embed builds boxes.
4. `kit-suites` was red on PR #43 until 2026-12-30 (repaired in `8431f841` +
   `387d463a`); PR #43 takes no further feature rows while unification is
   sequenced here.
