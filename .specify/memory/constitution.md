# Arbora City constitution

This repository inherits the [organization constitution](https://github.com/Knuckles-Team/pipelines/blob/main/.specify/memory/constitution.md) version 1.14.0. Every article of that constitution applies here. This file adds only the rules and limits of this repository.

**Inherits**: organization constitution v1.14.0 | **Version**: 1.5.0 | **Ratified**: 2026-11-28 | **Last amended**: 2026-12-18

## Organization standards

- [Spec standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/spec-standard.md): one owning spec per capability, computed states, `Spec:` trailers.
- [Ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md): which repository owns which requirement.
- [Wording standard](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ste.md): sentences of 20 words or fewer, with `must`, `should`, or `may`.

## Repository articles

### R-I. The engine shows; the host fetches

The engine and the source module hold no network code. The host injects one transport that forwards an Arbora operation. All city data comes through Arbora.

**Enforced by:** ESLint `no-restricted-globals` and `no-restricted-imports` over `src/engine/` and `src/source/` (`CITY-PACKAGE-R001.3`).

**Plan check:** Does every new data read go through the injected transport?

### R-II. The city is a projection of classes, never of names

Every city form derives from an ontology class, a business role or an event stream through the mapping catalog. No engine code names a connector, product, tenant or person.

**Enforced by:** `tests/engine/mapping.test.ts::no_connector_names_in_engine` (`CITY-MAPPING-R001.4`).

**Plan check:** Does the change add a city form through a catalog entry, with no name-keyed branch?

### R-III. Live and demo never mix unlabelled

An element is live when an Arbora stream or read produced it. An element from the demo source carries the provenance `demo` and a visible `DEMO` label.

**Enforced by:** `tests/source/demo.test.ts::every_demo_element_is_labelled` (`CITY-SOURCE-R006`).

**Plan check:** Does each new element carry its provenance from the source that produced it?

### R-IV. Generated assets are built, never committed

GLB files, golden renders and bundles are built in CI and published as release artifacts. Only their sources and the style data are committed.

**Enforced by:** the `kit-artifacts-untracked` check in `.github/workflows/ci.yml` (`CITY-KIT-R009`).

**Plan check:** Does the change commit a file that a build step produces?

### R-V. Budgets are gates

Draw calls, triangles, memory and frame time are measured on the real scene graph. A change that breaks a budget fails CI.

**Enforced by:** `tests/engine/perfBudget.test.ts` and `e2e/perf.browser.ts` (`CITY-PERF-R008`).

**Plan check:** Which budget does the change touch, and does the measured value stay inside it?

### R-VI. Every lifecycle is an explicit machine

First Settlement and future campaign domains must declare states, events and guards before implementation.
Each owner must document persistence, typed refusals and exhaustive transition tests.
Procedural rules must preserve metre coordinates and stable identity across view changes.
See CITY-WORLD-R122 and CITY-COSMOS-R014.

Source connection, avatar mode, vehicle occupancy, interior entry and kit build each are one state machine: named states, events, one transition function and a test per edge.

**Enforced by:** the organization state-machine census and the per-machine edge tests named in each spec.

**Plan check:** Does a new status use an explicit machine rather than a flag or a nullable value?

### R-VII. Original identity

The art direction, names, audio and assets are our own. Every kit asset comes from the headless kit build. No external model file enters the kit.

**Enforced by:** `kit/validate.py` provenance check (`CITY-KIT-R007`).

**Plan check:** Is every new asset produced by a kit script in this repository?

### R-VIII. Combat is play, never signal

The city is an open-ended game, so combat, weapons, damage and law response are allowed as play content. They act only on play characters, play vehicles and play structures in a play session. An entity projected from Arbora (an agent, a machine, a run, a tenant, a connector or a landmark) is never a target. It takes no damage, has no health, is never scored against and is never reachable from a combat action. A combat action never calls an Arbora operation. Alerts and incidents show the system's state, never a score against the player.

**Enforced by:** `CITY-COMBAT-R033` and `CITY-COMBAT-R004.7`, whose proofs assert that combat writes nothing to Arbora and that no projected entity is ever a target, and `CITY-CONTROL-R001.3`, which keeps every Arbora write on the confirm path.

**Plan check:** Can the change let a play action damage, score or call anything projected from Arbora?

### R-IX. The city never decides; Arbora authorizes

Every write from the city is an Arbora operation under the signed-in user. It previews first, shows a confirm dialog, and runs only with the returned plan. The city holds no policy, no credential and no approval rule.

**Enforced by:** `tests/engine/control/authorize.test.ts::every_write_previews_and_confirms_through_the_source` (`CITY-CONTROL-R001.3`).

**Plan check:** Does every new write pass through the control action machine and a listed operation?

### R-X. Demo is never a fallback

The demo source runs only when the host injects no transport or asks for it. A failed live read degrades the live city and never swaps in demo data.

**Enforced by:** `tests/source/connection.test.ts::every_edge_and_every_illegal_pair` (`CITY-SOURCE-R003`).

**Plan check:** Does a failure path keep the live source and show the refusal?

### R-XI. The simulation is deterministic

The simulation steps on a fixed tick from a seed and a recorded input log. It reads no wall clock and no unseeded random value. The same seed and log give the same state digest.

**Enforced by:** `tests/engine/runtime/replay.test.ts::seed_and_log_reproduce_every_digest` (`CITY-RUNTIME-R002.2`) and the `simDeterminism` lint block (`CITY-RUNTIME-R002.1`).

**Plan check:** Does the change read a clock or a random source inside a simulation step?

### R-XII. A world has one authoritative server, and it fails small

Article XXXIV asks for stateless servers. A game world cannot be stateless: one session server owns the tick of one world. So a world scales out by adding worlds, never by adding instances to one world. The server keeps no durable state on its own disk in hosted mode: player records and world snapshots go to object storage through one interface. A failed server restarts from the newest snapshot. Every other Article XXXIV rule applies to the server unchanged: timeouts, typed refusals, bounded retries and a per-client rate limit.

**Enforced by:** `tests/server/wsServer.test.ts::upgrade_binary_only_limits_and_idle_close` (planned, `CITY-ARCH-R019`) and the bandwidth cap of `CITY-ONLINE-R002.3`.

**Plan check:** Does the change keep one authority per world, and does hosted state reach object storage?

### R-XIII. Upstream engines and tools sit behind our seams

Every upstream project has one tier, recorded in `.config/upstream.json`:

- **Runtime**: a WebAssembly build shipped in the package. It is pinned to an exact version and loaded through `loadUpstream` of `CITY-ARCH-R020`. Today: Jolt Physics and Recast/Detour.
- **Pipeline**: a library that runs in the kit build only. It ships no code in the bundle. Today: meshoptimizer.
- **Authoring tool**: an application that a person uses to make a committed source file, or that the kit build runs headless (Blender). The kit build turns that source into a kit artifact and verifies it. Today: Blender, Material Maker and FastNoise2 NoiseTool.
- **Trial**: a runtime candidate behind a flag, with a measured adopt or reject criterion in its row.
- **Deferred**: a candidate with a written revisit trigger. It is never installed.
- **Reference**: a design source only. It is never a dependency, a vendored import or a build input. Its lessons go into a `research.md`.

Every upstream project has one kind. A `runtime` project ships in the bundle and must carry the MIT, Zlib, Apache-2.0, BSD-2-Clause or BSD-3-Clause licence. A `tool` project runs at build time only and never reaches `dist/`; it may carry any OSI-approved licence, and a test proves no tool bytes reach the built package. A runtime project must have a `THIRD_PARTY_NOTICES.md` section with its full licence text. Upstream code is wrapped behind one adapter module per project. Only that module imports the upstream package. No upstream type, handle or enum appears in an exported signature, in `SimState`, in a save or under `src/game/`. Simulation code reaches an upstream engine only through our own types, so replay and saves never depend on upstream memory layout. A runtime engine runs single-threaded inside the deterministic step and must give the same digest in Node and in every supported browser.

**Enforced by:** `tests/package/upstream.test.ts::tiers_licences_pins_and_notices` (`CITY-PACKAGE-R013`), the `upstream-seams` ESLint block and its declaration scan (`CITY-ARCH-R020.3`), and the cross-engine digest test (`CITY-ARCH-R020.4`).

**Plan check:** Which tier is the project in? Does any upstream type cross its adapter module?

## Repository limits

| Limit | Value | Source |
|---|---|---|
| Draw calls at the reference camera | 300 or fewer | `src/engine/core/budgets.ts` |
| Frame time at the reference camera, integrated graphics | 8.3 ms or less (120 frames per second) | `src/engine/core/budgets.ts` |
| Heap growth after a 10-minute soak | 16 MB or less | `src/engine/core/budgets.ts` |
| Simulation tick | 20 Hz (50 ms), 3 physics substeps per tick | `src/engine/runtime/constants.ts` |
| Device budgets: frame interval, draw calls, visible triangles, heap and GPU memory per profile | the `phone`, `laptop` and `desktop` table of `CITY-ARCH-R016` | `src/engine/arch/profiles.ts` |
| Kit triangles per category and level of detail | the table of `CITY-KIT-R004` | `kit/style/style.json` |
| Kit files | GLB only, meshopt-compressed, three levels of detail, validated before release (`CITY-KIT-R005`, `CITY-KIT-R016`) | `kit/build.py` |
| Upstream WebAssembly: lazy download, start time, step time and linear memory per profile | the table of `CITY-PERF-R014.1` | `src/engine/arch/profiles.ts` |
| Session server | 4 GiB machine, 3072 MiB resident, 20 Hz tick | `src/server/budget.ts` (`CITY-ONLINE-R001.1`) |

Amend this file in a reviewed change. State the impact in the pull request. When the organization constitution changes its version, update the **Inherits** line in the same change.
