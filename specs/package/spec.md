# CITY-PACKAGE — One npm package: shape, extraction and release

Owner: arbora-city. Cross-repo IDs: `PIPE-RELEASE-R033` (the shared npm lane), `OVERSTORY-CITYHOST-R001` (the host page in overstory).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City package
Part: city.embed — Embed bundle
Depends-on: PIPE-RELEASE-R033
References: [ecosystem boundaries](https://github.com/Knuckles-Team/pipelines/blob/main/reference/ecosystem-boundaries.md)

## Outcome

A host adds one dependency, `@knuckles-team/arbora-city`, and gets the city engine, the data contract and an embeddable page. A host build step fetches the kit and verifies every file. The city code, its tests, its specs and its kit scripts live in this repository with their history.

## User Scenarios & Testing

### User Story 1 - A host embeds the city with one dependency (Priority: P1)

A frontend developer adds `@knuckles-team/arbora-city`, mounts the engine in a page and passes a data source. They need one import path per concern and no copy of the engine.

**Acceptance Scenarios**:

1. **Given** a host with `three` installed, **When** it imports `mountCity` from `@knuckles-team/arbora-city/engine`, **Then** the city renders and `dispose()` frees every GPU resource.
2. **Given** a host imports `@knuckles-team/arbora-city/engine/core/sim`, **When** the bundler resolves it, **Then** resolution fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

### User Story 2 - The city leaves overstory with its history (Priority: P1)

A maintainer moves the city out of the web UI repository. Blame and log keep working, and old commit trailers still resolve.

**Acceptance Scenarios**:

1. **Given** the merged extraction, **When** a maintainer runs `git log --follow src/engine/core/sim.ts`, **Then** the log reaches commits made in overstory.
2. **Given** an old commit with `Spec: OVERSTORY-CITY-R035`, **When** the trailer gate runs, **Then** the alias resolves it to `CITY-MAPPING-R001`.

### User Story 3 - A tag publishes the package and the kit (Priority: P2)

A maintainer tags a version. The package and the kit publish together, and hosts fetch a verified kit at build time.

**Acceptance Scenarios**:

1. **Given** a `v*` tag with green CI, **When** the release runs, **Then** npm holds the version with provenance and the GitHub release holds the kit tarball and lock.
2. **Given** a tampered kit tarball, **When** a host runs `arbora-city-kit`, **Then** the command exits 3 and writes nothing.

### User Story 4 - A desktop host embeds a page (Priority: P2)

A desktop host loads a prebuilt page in a web view and injects its transport.

**Acceptance Scenarios**:

1. **Given** the embed page with no host object, **When** 2000 ms pass, **Then** the page shows the demo city with the `DEMO` badge.
2. **Given** the embed page with a host object, **When** it loads, **Then** the page reads `fleet.catalog.list` through the host transport.
3. **Given** any window from a 360-wide phone to a 2560-wide screen, **When** the page opens, **Then** the console fills the viewport. The canvas tracks the window and the page holds no horizontal scroll.

### User Story 5 - A developer runs the city locally on any scenario (Priority: P2)

A city developer runs `pnpm dev`, opens the page with a URL such as `?scenario=outage&speed=4`, and watches the debug view while the scripted events play. The same page and helper serve the browser suite, and a sandbox stack drives the same scenario format through a real Arbora.

**Acceptance Scenarios**:

1. **Given** the dev server on loopback, **When** the developer opens `/?scenario=outage&speed=4`, **Then** the city plays the bundled `outage` scenario at speed 4 and the Debug section lists each event.
2. **Given** a recorded run, **When** it is replayed, **Then** the replay reports `Matched`.

### User Story 6 - An operator self-hosts the session server and a modder extends the data (Priority: P3)

An operator starts the released server image with a 4 GiB limit. A modder adds a data pack that loads in order and cannot run code.

**Acceptance Scenarios**:

1. **Given** the released image and one config, **When** the operator starts it, **Then** `/health` answers `ok` within 10 s.
2. **Given** two valid mods and one with a script file, **When** the city loads, **Then** two load in dependency order and one fails with `MOD_EXECUTABLE`.

### User Story 7 - A beginner or an agent launches, plays and debugs the game with one command (Priority: P1)

A developer new to the stack runs one command to play the game on a local Arbora with real connectors, or on the live Arbora after signing in. An agent drives the running game, reads what the player sees and captures evidence, guided by the repository skills.

**Acceptance Scenarios**:

1. **Given** the Arbora sandbox command is installed, **When** the developer runs `pnpm dev:sandbox`, **Then** the game opens on a loopback Arbora and a connector building answers a tool call.
2. **Given** a running dev page, **When** an agent runs `node scripts/play.mjs observe`, **Then** it receives one JSON observation.
3. **Given** a stored token near expiry, **When** the developer runs `pnpm dev:live`, **Then** the token refreshes and never reaches the page.

### User Story 8 - A release gate proves the built page holds its budgets (Priority: P2)

A maintainer cuts a release candidate and the gate measures the built page.

**Acceptance Scenarios**:

1. **Given** the built embed page, **When** the gate runs on each engine and width, **Then** frame time, draw calls and triangles hold at every reference camera and the page is not blank.
2. **Given** a page that stays blank or a budget over its cap, **When** the gate runs, **Then** the release refuses with the measured number named.

### Edge Cases

- A host without `three` fails at install with an unmet peer dependency.
- A kit download over plain HTTP is refused.
- An extraction that would track a GLB stops before the merge.
- A version tag whose `package.json` version differs publishes nothing.
- A client at another protocol number is refused with `PROTOCOL_MISMATCH`.
- A mod that holds code is refused and never read.
- A window narrower than the control bar: the console clips the bar and the page holds no scroll.
- A page that renders blank refuses `BLANK_CANVAS`; an engine that does not start refuses with its name.

## Requirements

- **FR-001**: The package exposes exactly the engine, source, embed, kit pointer, CSS, scenario and coverage-manifest subpaths. Rows: `CITY-PACKAGE-R001.1`.
- **FR-002**: One build produces every entry point, with `three` external to the engine and bundled into the embed. Rows: `CITY-PACKAGE-R001.2`.
- **FR-003**: The engine and source contain no network code. Rows: `CITY-PACKAGE-R001.3`.
- **FR-004**: The engine mounts with one call and disposes every resource. Rows: `CITY-PACKAGE-R001.4`.
- **FR-005**: The embed page boots from an injected host or the labelled demo and fills any window. Rows: `CITY-PACKAGE-R001.5`, `CITY-PACKAGE-R001.7`.
- **FR-006**: One CI workflow runs every gate. Rows: `CITY-PACKAGE-R001.6`.
- **FR-007**: The city moves with history, its imports resolve, its specs keep resolving and the scaffolding is removed. Rows: `CITY-PACKAGE-R002.1`, `CITY-PACKAGE-R002.2`, `CITY-PACKAGE-R002.3`, `CITY-PACKAGE-R002.4`.
- **FR-008**: A tag publishes the package and a reproducible kit artifact that hosts verify. Rows: `CITY-PACKAGE-R003.1`, `CITY-PACKAGE-R003.2`, `CITY-PACKAGE-R003.3`, `CITY-PACKAGE-R003.4`.
- **FR-009**: Upstream reference projects are vendored whole, pinned and license-checked under `third_party/`. Game code copies from them and never imports them. Rows: `CITY-PACKAGE-R005`.
- **FR-010**: The session server builds into one non-root container image on a tag, with a declared 4 GiB limit. Rows: `CITY-PACKAGE-R006.1`.
- **FR-011**: A self-host bundle starts, stops, updates and rolls back the server; versions are checked at join. Rows: `CITY-PACKAGE-R006.2`, `CITY-PACKAGE-R006.3`.
- **FR-012**: The server writes structured logs and answers a health endpoint. Rows: `CITY-PACKAGE-R006.4`.
- **FR-013**: Mods are validated data packs, loaded in dependency order with read-only access and no code. Rows: `CITY-PACKAGE-R007.1`, `CITY-PACKAGE-R007.2`, `CITY-PACKAGE-R007.3`.
- **FR-014**: Each new rollup has wiring and a served proof. Rows: `CITY-PACKAGE-R006.5`, `CITY-PACKAGE-R006.6`, `CITY-PACKAGE-R007.4`, `CITY-PACKAGE-R007.5`.
- **FR-015**: A row picker lists the rows ready to build in milestone order, and a check keeps the row graph free of dangling dependencies and cycles. Rows: `CITY-PACKAGE-R008`.
- **FR-016**: One command launches the game on a local micro Arbora or the live Arbora through a dev host that keeps credentials server-side, and agents drive the running game through a play command and dev model-context tools. Rows: `CITY-PACKAGE-R009.1`, `CITY-PACKAGE-R009.2`, `CITY-PACKAGE-R009.3`, `CITY-PACKAGE-R009.4`, `CITY-PACKAGE-R009.5`.
- **FR-017**: Repository skills teach each part of the game and stay gradeable. Rows: `CITY-PACKAGE-R010`.
- **FR-018**: The handle gives a host the read context and the value queries its tools need. Rows: `CITY-PACKAGE-R011`, `CITY-PACKAGE-R012`.
- **FR-019**: One registry names every upstream project with its tier, licence, pin and notice. Rows: `CITY-PACKAGE-R013`.
- **FR-020**: The release offers the ground kernel to native hosts as one archive with a digest. Rows: `CITY-PACKAGE-R015`.
- **FR-021**: The built web page holds its budgets across engines and widths, or the release refuses. Rows: `CITY-PACKAGE-R017`.

## Success Criteria

- **SC-001**: Each of the nine subpaths resolves from a packed tarball, and no other path does. Rows: `CITY-PACKAGE-R001.1`.
- **SC-002**: Two kit packs of one tree have the same SHA-256. Rows: `CITY-PACKAGE-R003.2`.
- **SC-003**: Zero `OVERSTORY-CITY-` IDs remain in `specs/` after the move. Rows: `CITY-PACKAGE-R002.3`.
- **SC-004**: Every `third_party/` directory names a pinned revision and a license, and no file under `src/`, `tests/`, `e2e/` or `planet-engine/` imports from `third_party/`. Rows: `CITY-PACKAGE-R005`.
- **SC-005**: `/health` answers `ok` within 10 s of image start with a 4096 MiB limit. Rows: `CITY-PACKAGE-R006.6`.
- **SC-006**: Every executable mod file is refused by name. Rows: `CITY-PACKAGE-R007.1`.
- **SC-007**: `node scripts/next-rows.mjs --check` reports 0 problems on `specs/`. Rows: `CITY-PACKAGE-R008`.
- **SC-008**: `pnpm dev:sandbox` reaches a local connector through the dev host with no credential in the page. Rows: `CITY-PACKAGE-R009.2`.
- **SC-009**: An agent observes, commands and captures a running game with one command each. Rows: `CITY-PACKAGE-R009.4`.
- **SC-010**: Every release candidate passes the web budget gate on every engine and width before it ships. Rows: `CITY-PACKAGE-R017`.

## Assumptions

- The npm name `@knuckles-team/arbora-city` is in the organization's scope, which the organization owns, and the package publishes as public.
- Overstory keeps the page shell, navigation, WebMCP tools and its Python gateway (`OVERSTORY-CITYHOST-R001`).
- The extraction runs after the city procedural asset pack lands on overstory `main`.
- The platform host owns provisioning, cloud accounts, regions, scaling and the server control panel; the package ships only the image, the self-host bundle and the health and metrics endpoints.
- The old build-pipeline rows (compile, bundle, assets, index, output path) are the existing `CITY-PACKAGE-R001.2` build; no second pipeline exists.

## Why a new spec

No spec in this repository existed. In overstory, `specs/arbora-city/` owns the city behaviour but not a package, an extraction or a release; those are new capabilities of this repository. The behaviour rows move here under `CITY-WORLD` by `R002.3`, and the rows of `CITY-SOURCE`, `CITY-MAPPING`, `CITY-KIT`, `CITY-TRAFFIC`, `CITY-PERF`, `CITY-AVATAR` and `CITY-INTERIORS` own the capabilities the supersede table names.

## Scope and interfaces

Owned: the package manifest, the build, the lint rule, the mount API, the embed page, CI wiring, the extraction, the spec move and the release. Not owned: the shared npm lane (pipelines), the host page shell (overstory), the desktop web view (axil).

Also owned: the session server image, the self-host bundle, version exchange, server logs and health, and the mod loader. Not owned: deployment, provisioning and observability (the platform host).
