# CITY-PACKAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The package splits into `src/engine`, `src/source`, `src/embed` and `src/bin`. The extraction uses `git filter-repo` path filters and renames on a fresh overstory clone, then an unrelated-history merge. The release reuses the shared npm lane and attaches the kit built by `CITY-KIT-R008`. The release also builds the headless session server into one container image, ships a self-host bundle, and loads data-only mods.

## Technical Context

- **Language/Version**: TypeScript 6.0 (strict) on Node 22; Python 3.11 inside the pinned Blender for `kit/`
- **Primary Dependencies**: `three` 0.186 (peer), `zod` 4.6; dev: `vite` 8, `vitest` 5, `@playwright/test` 1.64, `@gltf-transform/*`, `meshoptimizer`, `gltf-validator`, `pixelmatch`
- **Storage**: N/A: the engine keeps no durable state; Arbora and the engine of record hold every fact
- **Testing**: Vitest unit and integration suites under `tests/`; Playwright browser suites under `e2e/`
- **Target Platform**: Evergreen browsers with WebGL 2 and module workers; embedded web views of desktop hosts
- **Project Type**: library (one npm package with subpath exports) plus a build-time kit pipeline
- **Performance Goals**: N/A for this spec; `CITY-PERF` owns the budgets
- **Constraints**: ESM only; no network code in engine or source; no committed build output
- **Scale/Scope**: about 130 moved source files, 70 moved tests, 25 kit scripts, 1 spec directory

## Constitution Check

- R-I The engine shows; the host fetches: pass. No row adds network code to `src/engine/` or `src/source/`.
- R-II The city is a projection of classes: pass. Forms come from catalog entries keyed by class, capability or event kind.
- R-III Live and demo never mix unlabelled: pass. Every element carries its provenance.
- R-IV Generated assets are built, never committed: pass. Kit outputs live under `build/` and in the release artifact.
- R-V Budgets are gates: pass. Each budget names its test.
- R-VI Every lifecycle is an explicit machine: pass. Each lifecycle row names its machine, edges and edge test.
- R-VII Original identity: pass. Every asset comes from a kit script in this repository.
- R-VIII Combat is play, never signal: pass. No row adds an action.
- R-IX The city never decides; Arbora authorizes: pass. The mount API carries actions to the source; it decides none.
- R-X Demo is never a fallback: pass. The embed picks the demo source only with no transport or `?source=demo`.
- R-XI The simulation is deterministic: pass. No row adds simulation state.
- R-XII A world has one authoritative server, and it fails small: pass. Hosted player records and snapshots go through `RecordStore` to object storage, and a world restarts from its newest snapshot.

## Project Structure

```text
package.json                      (new)
vite.lib.config.ts                (new)
vite.embed.config.ts              (new)
tsconfig.json, tsconfig.build.json (new)
eslint.config.ts                  (new)
.github/workflows/ci.yml          (new)
.github/workflows/release.yml     (new)
.config/pre-commit.yaml           (new)
.config/spec-aliases.toml         (new)
src/engine/index.ts               (new)
src/engine/core/                  (moved from overstory src/apps/city/core/)
src/engine/scene3d/               (moved from overstory src/lib/scene3d/)
src/engine/city.css               (moved)
src/source/                       (new; schemas.ts moved)
src/embed/index.html, main.ts     (new)
src/bin/fetch-kit.ts              (new)
scripts/pack-kit.mjs              (new)
kit/                              (moved from overstory scripts/asset-kit/)
tests/engine/, tests/package/     (moved and new)
e2e/                              (moved and new)
specs/world/                      (moved from overstory specs/arbora-city/)
Containerfile                    (new)
deploy/selfhost/                 (new)
src/server/version.ts            (new)
src/server/log.ts                (new)
src/engine/mods/validate.ts      (new)
src/engine/mods/load.ts          (new)
src/engine/mods/tables.ts        (new)
e2e/package.server.ts            (new)
```

## Phase 0: Research

One unknown is resolved in [research.md](research.md): how the no-GLB rule holds across history. The extraction method, the package layout and the release path follow the decisions recorded in Phase 1.

## Phase 1: Design

1. **Owner.** This repository; the package manifest and build own the shape, the extraction script owns the move.
2. **Cohesion.** The engine and its renderers change together; the source contract changes with Arbora operations; the embed changes with host needs; each sits in its own directory.
3. **Dependency direction.** Hosts depend on the package; the engine depends on `three` and the source contract; nothing in the package depends on a host.
4. **Interface depth.** The public surface is `mountCity`, `CityHandle`, `CitySource`, `createArboraSource`, `createDemoSource` and `arbora-city-kit`. The two call sites of `mountCity` are overstory's `src/apps/city/components/CityPage.tsx` and this repository's `src/embed/main.ts`.
5. **Special cases.** A failed WebGL context and a missing host are both handled by mounting the same engine with another renderer or source, not by a second code path.
6. **State.** none: the package has no lifecycle of its own; the release state lives in the shared lane and the kit build machine of `CITY-KIT-R008`.
7. **Environment.** Environment. The host injects the transport and the kit base URL; the tier, seed and poll interval are `MountOptions` fields with stated defaults. No environment variable exists.

### Supersede table for the spec move (`R002.3`)

The move keeps every `OVERSTORY-CITY` row as `CITY-WORLD-R<n>` except the rows below. A row marked "host" moves to the overstory host spec `OVERSTORY-CITYHOST`, because the host owns it; overstory's cutover row `OVERSTORY-CITYHOST-R008` deletes `specs/arbora-city/` and aliases each old ID there. A row marked with a new owner is deleted from `CITY-WORLD` and gets one exact alias to that owner.

| Old row | Destination |
|---|---|
| `OVERSTORY-CITY-R001` | host: `OVERSTORY-CITYHOST-R001` |
| `OVERSTORY-CITY-R001.1` | host: `OVERSTORY-CITYHOST-R001.1` |
| `OVERSTORY-CITY-R003` | host: `OVERSTORY-CITYHOST-R006` |
| `OVERSTORY-CITY-R016`, `R018` | host: `OVERSTORY-CITYHOST-R003` |
| `OVERSTORY-CITY-R017` | host: `OVERSTORY-CITYHOST-R006.1` |
| `OVERSTORY-CITY-R034` | host: `OVERSTORY-CITYHOST-R005` |
| `OVERSTORY-CITY-R013` | `CITY-KIT-R007` |
| `OVERSTORY-CITY-R014` | `CITY-SOURCE-R003` |
| `OVERSTORY-CITY-R019` | `CITY-INTERIORS-R004` |
| `OVERSTORY-CITY-R020` | `CITY-SOURCE-R004` |
| `OVERSTORY-CITY-R023` | `CITY-SOURCE-R007` |
| `OVERSTORY-CITY-R024` | `CITY-KIT-R008` |
| `OVERSTORY-CITY-R028`, `R065`, `R115` | `CITY-PERF-R008` |
| `OVERSTORY-CITY-R035` | `CITY-MAPPING-R001` |
| `OVERSTORY-CITY-R036` | `CITY-TRAFFIC-R002` |
| `OVERSTORY-CITY-R037` | `CITY-MAPPING-R002.7` |
| `OVERSTORY-CITY-R058` | `CITY-INTERIORS-R006` |
| `OVERSTORY-CITY-R060` | `CITY-TRAFFIC-R001` |
| `OVERSTORY-CITY-R063` | `CITY-KIT-R007` |
| `OVERSTORY-CITY-R095`, `R107` | `CITY-TRAFFIC-R007` |
| `OVERSTORY-CITY-R104`, `R105` | `CITY-TRAFFIC-R006` |
| `OVERSTORY-CITY-R009` | `CITY-RENDER-R002.2` |
| `OVERSTORY-CITY-R012` | `CITY-RUNTIME-R002.3` |
| `OVERSTORY-CITY-R027` | `CITY-ACCESS-R001.5` |
| `OVERSTORY-CITY-R029` | `CITY-RUNTIME-R002.2` |
| `OVERSTORY-CITY-R041` | `CITY-RENDER-R001` |
| `OVERSTORY-CITY-R042` | `CITY-AUDIO-R001` |

The economy rows `R069` to `R116` move to `CITY-WORLD` unchanged in meaning. In live mode their effects carry the provenance `demo`, because no platform fact drives them.

## Phase 2: Task approach

Tasks follow `Depends:` order: the manifest first, then the extraction, then the mount API and the embed, then CI, then the release rows. The extraction rows run in one lane because they share one merge. The server image and bundle follow the session server entry point. Mods follow the data registries.

**Web budget gate (`CITY-PACKAGE-R017`).** The gate path is the release procedure -> the built embed page -> the browser gate -> the measured numbers. The gate runs beside the kit validators of `CITY-KIT-R025`: the validators check the kit artifact, the gate checks the built page. The state machine of one gate run is `Built` to `Checked` or `Refused`, and `Refused` names the engine, the width and the measured number.

## Complexity Tracking

none

## Build contract

Gates: `pnpm run typecheck` (strict, zero errors), `pnpm run lint` (zero errors, including the network-free rule), `pnpm test`, `pnpm run build`, `pipelines-hook spec-standard`. Organization limits apply to complexity and duplication through the shared npm lane (`PIPE-RELEASE-R033`). The extraction must leave `git ls-files '*.glb'` empty. The packed tarball must hold only `dist/`, `package.json`, `README.md` and `LICENSE`.

## Production caller chain

Host page -> `mountCity` (`src/engine/index.ts`) -> `createCityRuntime` (`src/engine/core/runtime.ts`) -> `render3d.ts` or `render2d.ts`. Embed: `index.html` -> `src/embed/main.ts` -> `mountCity`. Release: tag -> `.github/workflows/release.yml` -> shared npm lane -> `scripts/pack-kit.mjs` -> `npm publish`. Host build -> `arbora-city-kit` (`src/bin/fetch-kit.ts`). Obsolete paths deleted by `R002.4`: `kit/blendermcp_startup.py`, `kit/run_batch.py`, `kit/run_stage18.py`.

### Delivery order across the three debug tiers

1. **Tier 1, this repository.** `CITY-PACKAGE-R004`, `CITY-SOURCE-R011`, `CITY-MAPPING-R004`, `CITY-RUNTIME-R002.7` and `CITY-PERF-R011.6`/`.7` land first. They need no other repository: the dev server plays the 14 bundled scenarios on the demo source.
2. **Tier 2, the sandbox stack.** It needs tier 1 (the scenario format and the coverage manifest), then `SCION-CONNECTOR-CONTROL-R931`/`R932` (the fixture fleet), `OVERSTORY-CITYHOST-R002` to `R007` (the host route) and `ARBORA-OPS-R960`, `R962` and `ARBORA-OPS-R915.2` (events, proposal decisions, presence). The rows are `ARBORA-DEPLOY-R019.5` to `.9`, `ARBORA-FLEET-R085.2` and `OVERSTORY-CITYHOST-R009`. The sandbox test of `CITY-MAPPING-R004.3` runs here.
3. **Tier 3, the sandbox instance.** `ARBORA-DEPLOY-R021` places the tier-2 stack in its own namespace behind the same identity gate. It needs tier 2.

Each tier is shippable alone; a later tier never changes an earlier tier's rows.

### Live game development sandbox

The live sandbox is the everyday playtest environment for the atlas and the settlement. Run the browser game with hot reload, a real local Arbora instance and its Medulla store, and the full declared core connector roster. Keep the players, credentials, graph, queues and saves isolated to the sandbox. Populate the small world through real connector operations and reads. Seeded test data can make a session repeatable while connector code, storage, events, permissions and latency remain real. A connector that needs an external account uses a dedicated development account. Readiness identifies missing connectors or credentials.

### Launcher and host wiring

| Step | Deliverable |
| --- | --- |
| 1. Boot and verify the stack | Use the existing Arbora sandbox lifecycle contract and the supported local deployment topology. Pin the service and connector versions in a sandbox manifest and give the stack its own ports, store and dev identity. Start the full roster and bootstrap only a small set of sandbox records. Readiness must prove the host can reach Arbora, query Medulla through it, and find the expected served connectors. |
| 2. Connect the game | Provide a single playtest launcher, proposed as `pnpm dev:sandbox`. Start or reuse the stack and print the actual game URL, service readiness and seed. The host injects `ArboraTransport`. Wire the live entry point through `createArboraSource(transport)` to the same game runtime used by normal play. Use the host gateway's operation allowlist and sandbox identity. The embed mounts the injected transport as an Arbora source and reports a missing host when live was requested. The browser transport test covers this entry point. Sandbox readiness also requires the real gateway and connector checks in step 1. |
| 3. Make it repeatable | Support readiness, logs, named snapshots and an explicit sandbox reset. Provide launcher profiles for visible play, headless browser tests and headless Node simulation. Keep a running stack available across frontend hot reloads. Record the seed, save revision, connector roster and live event cursor with each test session. A missing service or degraded connector is visible in the UI, and requesting live play never silently falls back to demo data. |
| 4. Support actual device play | Keep local no-auth development on loopback. Enable an explicit authenticated device-access profile for testing on physical phones. Serve the same game build and gateway to the phone and report its measured frame timing. |

The production caller chain is browser gameplay UI → game input/controller → game simulation and renderer. The parallel live data chain is host gateway → Arbora → Medulla and the actual connector runtimes → CitySource snapshots and events → the on-screen Arbora projection. The fixture driver's scenarios can drive supported real operations in the sandbox. An isolated demo or scripted data source remains a separate test entry point for deterministic checks.

### Playtest tools and input

| Path | Scope and proof |
| --- | --- |
| Human play | Launch the game in a visible browser. Play with the normal keyboard, mouse, touch or gamepad bindings as they ship. Use the debug overlay to record game state, input-to-visible response, frame intervals, long frames, streaming backlog and live event lag. Capture a trace around a reported hitch and keep screenshots as visual checkpoints. |
| Browser automation | Run a headed Playwright route through real pointer and keyboard events for drag, scroll, focus, continuous zoom, movement and interactions. Use touch-capable runs and physical devices for pinch and input feel. Keep a seeded input replay with timestamps for repeatable animation and streaming regressions. Measure live frame intervals and camera or actor trajectories over time. |
| Headless simulation | `pnpm playtest:headless --seed 42 --ticks 240` runs the existing simulation replay without a renderer and reports treasury, district balances and inventories. Extend it to accept versioned saves and the full game action stream. Advance a fixed number of ticks, export ledger and inventory snapshots, and assert conservation, budget rules and reload parity. Accept recorded inputs for deterministic tests. Live integration cases invoke the sandbox gateway with isolated state and capture real events separately from deterministic replay. |
| WebMCP gameplay and debugging | Use the [player and agent control contract](../control/plan.md#player-and-agent-control). The host exposes semantic gameplay actions, bounded continuous input and debug tools to the model. Keep browser input automation for verifying what a player sees and feels. |

### Sandbox acceptance

1. Start from the launcher, open the actual 3D game and verify that the live badge links to healthy Arbora, Medulla and every expected core connector. Display source identity and freshness in the debug overlay.
2. Perform an allowed operation with a real core connector against isolated state. Verify the resulting Arbora event and Medulla-backed state through the host gateway, then observe the correct change in the running game with live provenance. Restart the sandbox and confirm retained state. Exercise reset on a disposable snapshot and verify isolation.
3. In the same browser session, play the atlas route as each slice lands. Scroll or pinch from galaxy to system and planet, reverse the zoom during streaming, zoom to the chosen settlement and walk through the entrance when available. Review the recorded motion and frame intervals alongside subjective feel.
4. Repeat the route with WebMCP absent. If supported, run separate tool contract tests and confirm that tool invocation and UI actions reach the same controller. A tool result alone does not prove animation or input behavior.

## Cross-repo seams

- `PIPE-RELEASE-R033` provides the shared npm lane that `R001.6` and `R003.1` call. Contract: [contracts/pipelines-npm-lane.md](contracts/pipelines-npm-lane.md).
- `CITY-PACKAGE-R015` provides the kernel archive that the phone view `UNDERSTORY-SURFACES-R030.5` links. Contract: [contracts/kernel-archive.md](contracts/kernel-archive.md).
