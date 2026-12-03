# CITY-WORLD test spec

Governing spec: [spec.md](spec.md).

## Positive tests (vitest)

- `tests/engine/surface.test.ts` — describe `city surface (R001)`.
  The route literals satisfy `surfaceProblems`; the surface declares its id,
  capability and empty WebMCP/Atlas sets; exactly one route `/apps/city`,
  lazy-loaded, user role; resolves through the one route registry and is
  registered. Bound: `// spec: the host page row R001`.
- `tests/engine/ecosystem.test.ts`
  - describe `fleetToConnectors (R002)`: 7 served servers → 7 online
    buildings with tool lists; 67 registered-unpublished → 67 planned
    plots; arbora core excluded from the connector district (it is a
    landmark); deterministic placement. Bound:
    `// spec: CITY-WORLD-R002`.
  - describe `district sizing (R002)`: holds 78 plots; the current
    74-connector catalog always fits. Bound:
    `// spec: CITY-WORLD-R002`.
  - describe `core landmarks (R004)`: exactly 7 landmarks, each with a
    name, role and ≥1 internal location. Bound:
    `// spec: CITY-WORLD-R004`.
  - describe `roster (R005)`: 17 citizens — 14 AI agents and 3 simulated
    NPC operator characters (labelled simulated), each a distinct rider.
    Bound: `// spec: CITY-WORLD-R005`.
- `tests/engine/sim.test.ts` (deterministic ticks, real-second
  pacing)
  - describe `boot state (R005/R002/R004)`: the pinned roster spawns (17
    characters, 14 AI + 3 simulated NPC operators); the seven core landmarks
    build, each with a door; served packs boot as built online buildings
    with their real tools; registered packs reserve named plots, unbuilt;
    plots are grouped by domain keyword with the landmarks at the centre.
    Bound: `// spec: CITY-WORLD-R005`.
  - describe `state machine (R006)`: `AGENT_STATES`/`AGENT_TRANSITIONS`
    declare the lifecycle; the guarded transition function refuses an
    illegal transition with a visible queued event; the refusal result
    is honoured by every caller (a refused transition neither walks,
    changes mood nor emits success events); a refused event carries
    operator-facing wording, not a raw invariant string; a full legal
    chain emits every transition event. Bound:
    `// spec: CITY-WORLD-R006`.
  - describe `SC-002: dispatched task runs the full chain within 60 real
    s (R006/R007)`: assign → travel → tool call (naming a real building
    tool) → result → knowledge commit → idle, ≤ 60 real s at 1×; context
    budget rises with tool calls, compacts at the vault at ≥85% and
    resumes below the threshold; budgets stay in [0,100]. Bound:
    `// spec: CITY-WORLD-R006`.
  - describe `approval cycle (R007)`: a dispatch succeeds at boot; the
    approval cycle emits `task.pending_approval` then `task.approved`; a
    dispatch with no idle agent fails with a queued event; a dispatch
    targeting a busy character is a visible queued event, never a silent
    swap onto another agent. Bound: `// spec: CITY-WORLD-R007`.
  - describe `SC-003: construction and first visit (R008)`: onboarding
    builds on an empty plot, `construction.progress` milestones every
    25%, completion ≤ 30 real s, first agent visit ≤ 2 real minutes;
    no-empty-plot refusal emits a visible queued event. Bound:
    `// spec: CITY-WORLD-R008`.
  - describe `day/night cycle (R009) — SC-005 full day at 4x`: a
    complete day at 4× in ~2.5 real minutes; every character sleeps and
    wakes; no new tasks start at night; the in-game clock runs at
    timeScale 144 (one day = ten real minutes at 1×); no character leaves
    walkable ground. Bound: `// spec: CITY-RENDER-R002.2`.
  - describe `speed and clock semantics (R012)`: the declared speed set
    (0.5×, 1×, 1.25×, 1.5×, 2×, 4×, 8×, 20×) and pause each scale the
    clock and the action timers by exactly their factor; 0.5× slow
    motion halves the rate in the same mode; a full day at 20×
    completes with every invariant holding (no character leaves
    walkable ground, no visible reset); the fixed sub-step accumulator
    keeps in-game time exact across frames of varying length; a speed
    change never alters the in-game state at a given in-game time.
    Bound: `// spec: CITY-RUNTIME-R002.3`.
  - describe `selection API (R011)`: selecting a character or building
    returns its record. Bound: `// spec: CITY-WORLD-R011`.
  - describe `quiet and demo (R026)`: in quiet mode no task, wander or
    patrol event occurs without an operator action; in demo mode the
    continuous behaviour runs; the mode is labelled in the badge. Bound:
    `// spec: CITY-WORLD-R026`.
  - describe `deterministic replay (R029)`: the same seed plus the same
    recorded operator actions yields the identical event sequence;
    scrubbing to a recorded action reproduces the state deterministically;
    a replay in `LIVE` mode boots from the served catalog, not the
    bundled snapshot, and the mode badge never swaps; the feed shows the
    labelled replayed window; the action record is bounded to the replay
    window. Bound: `// spec: CITY-RUNTIME-R002.2`.
- `tests/engine/events.test.ts`
  - describe `vocabulary (R010)`: every declared type is accepted through
    the live bridge; unknown types are counted, not fatal.
  - describe `recent ring (R010)`: bounded at 200 events; replays
    startup events for a UI that mounts late; a broken subscriber does
    not kill the bus; ids are unique per emission.
  - describe `clock stamping and mode`: events are stamped from the bound
    time source; `setMode` emits `mode.selected` with the reason.
  - describe `provenance (R010)`: every event carries `provenance`
    (`simulated` or `live`); while the feed is fully simulated the badge
    reads "simulated activity"; a live-provenance event clears it; each
    feed row shows the event's provenance mark; the streaming indicator
    reads simulated activity while no live event has landed (never
    "streaming live platform events"); feed detail text is
    operator-facing prose, not raw invariant strings. Bound:
    `// spec: CITY-WORLD-R010`.
- `tests/engine/assets.test.ts`
  - describe `lockfile (R013)`: pins exactly 18 files (17 riders + 1
    marker); every pin carries a `license` inside the top-level
    `license_allowlist`; verifies every pinned file (byte count and sha256,
    18/18); stays under the 5 MB budget; a corrupted pin refuses after one
    retry; a pin with a license outside the allowlist is refused. Bound:
    `// spec: CITY-KIT-R007`.
  - describe `pinned byte cache (R013)`: the verified bytes are served
    exactly once per pin; a re-pin replaces the previous bytes.
    Bound: `// spec: CITY-KIT-R007`.
- `tests/engine/assetQa.test.ts`
  - describe `asset QA (R013/R028)`: parses every pinned GLB and checks the
    budgets from `budgets.ts` — triangles ≤ 4000, materials ≤ 16, texture
    size ≤ 2048 px, bounds within the stated range — with a rendered
    turnaround thumbnail on file per asset; a failing asset never enters
    the lock. Bound: `// spec: CITY-PERF-R008`.
  - describe `render-time gate (R013)`: a refused or hash-mismatched pin
    renders a labelled placeholder; the renderer never fetches
    unverified bytes. Bound: `// spec: CITY-KIT-R007`.
- `tests/engine/encoding.test.ts`
  - describe `encoding table (R025)`: each visual channel maps to exactly
    one fact; the legend text is derived from the same table; the scene
    modules read the table, not a copy. Bound:
    `// spec: CITY-WORLD-R025`.
- `tests/engine/perfBudget.test.ts`
  - describe `performance budgets (R028)`: builds the real scene graph
    over the bundled snapshot (R014) and measures triangles per
    building, draw calls per district and texture memory from it —
    asserted constants do not count; the fps targets (60 integrated /
    30 mobile) are met by measured frame time on the e2e fidelity
    harness (R012.9). Bound: `// spec: CITY-PERF-R008`.
- `tests/engine/render2d.test.ts`
  - describe `supportsWebGL probe (R015)`: true when a GL context exists;
    false when none can be created or creation throws.
  - describe `init2D (R015)`: the fallback renderer receives the same
    plot/character/door data as the 3D renderer (single geometry
    authority) and exposes the full renderer handle.
    Bound: `// spec: CITY-WORLD-R015`.
- `tests/engine/CityPage.test.tsx`
  - describe `parseSpeedParam (R012)`: parses the full speed set —
    0.5, 1, 1.25, 1.5, 2, 4, 8, 20 and pause (0) — and falls back to
    1× when the value is absent or invalid.
  - describe `mode decision (R014)`: boots `LIVE` when the host serves
    the fleet; falls back to `SIMULATED` with a stated banner when the
    fleet read fails; verifies every pinned asset at startup (one
    verified event per lockfile pin on the event bus, no failures);
    lists the connectors from the live fleet in the onboard modal.
    Bound: `// spec: CITY-SOURCE-R003`.
  - describe `context loss (R015)`: a `webglcontextlost` that is not
    restored swaps the renderer to the 2D schematic — no dead canvas; a
    `webglcontextrestored` resumes the 3D renderer; both listeners are
    exercised through real dispatched DOM events, not direct callback
    calls. Bound: `// spec: CITY-WORLD-R015`.
  - describe `a11y (R027)`: the population list, the inspector and the
    modal are keyboard reachable; the 3D/2D toggle is keyboard operable;
    the panels update in place — keyboard focus on a population row
    survives the 4 Hz refresh; the DOM panels (list, inspector, feed,
    controls) are usable without any canvas; zero `jsx-a11y` findings on
    the city sources. Bound: `// spec: CITY-ACCESS-R001.5`.
  - describe `tour (R030)`: the first-visit tour runs once per session,
    is skippable, and the legend stays available. Bound:
    `// spec: CITY-WORLD-R030`.
  - describe `unmount safety (R018)`: disposes the renderer — the scene
    graph is traversed (geometry, materials and textures disposed), the
    controls are disposed and the WebGL context is force-lost — and
    schedules no animation frame afterwards; a 2D/3D toggle never piles
    up contexts. Bound: `// spec: the host page row R018`.

## Integration (pytest, FastAPI TestClient)

`agent/overstory/__tests__/test_city_app.py` — bound:
`# spec: the host page row R003, the host page row R017`.

- `test_the_fleet_route_serves_the_whitelisted_catalog` —
  the host page row R003: the normalized shape over a fake gateway.
- `test_the_catalog_is_cached_for_sixty_seconds` — the host page row R003:
  the second call within 60 s is served from cache (one upstream read).
- `test_the_cache_is_scoped_by_principal_and_tenant` —
  the host page row R003: a different verified principal or tenant gets its
  own cache entry; no caller is served another caller's view.
- `test_concurrent_cold_boots_share_one_in_flight_read` —
  the host page row R003: single flight — concurrent cold boots produce one
  upstream fan-out, all resolve to the same normalized answer.
- `test_the_fan_out_is_concurrent_with_a_cap_and_timeout` —
  the host page row R003: the per-pack tool-name reads run concurrently under
  the concurrency cap (8) with a per-call timeout (5 s); a slow pack does
  not hold the fan-out past the timeout.
- `test_a_cancelled_leader_leaves_the_waiters_alive` —
  the host page row R003: a cancelled first caller neither cancels nor
  strands the shared read; the remaining waiters still resolve (the
  single flight is a real task, waiters await it through `shield`, the
  in-flight entry clears in `finally`).
- `test_a_refused_pack_degrades_only_that_pack` — the host page row R003:
  a typed refusal (403/502) on one pack's tool read degrades that pack's
  tool list to empty; the read as a whole stands, the other packs
  intact.
- `test_the_catalog_read_paginates_by_cursor` — the host page row R003:
  a multi-page catalog is read fully by following `next_cursor`
  (`limit: 100`, safety cap ten pages).
- `test_the_fresh_read_deadline_bounds_the_whole_read` —
  the host page row R003: a slow upstream past the overall 30 s deadline
  answers 503 with a stated reason.
- `test_an_unreachable_or_absent_catalog_is_a_stated_503` and
  `test_any_other_upstream_failure_is_unavailable_too` —
  the host page row R003: 503 with a stated reason.
- `test_a_typed_refusal_passes_its_code_through` — the host page row R003:
  the engine's refusal code passes through.
- `test_normalize_fleet_drops_unrecognized_entries` and
  `test_tool_names_are_bounded_at_twelve_per_pack` —
  the host page row R017: the whitelist shape; extra fields drop; tool
  names bounded.
- `test_the_apps_catalog_reports_the_city_available` and
  `test_default_apps_registers_one_city_backend` — the host page row R003:
  the city app is always available (it degrades, never hides).

## Negative and boundary cases

- Host: gateway unavailable → 503 with a stated reason; typed refusal →
  4xx with the engine's code (FastAPI TestClient, fake gateway).
- Host: one pack's tool read is refused → that pack's tool list is
  empty and the read stands; a cancelled caller never cancels or
  strands the shared read (fake gateway).
- Host: a gateway response carrying extra fields is dropped by the
  normalization whitelist (no credential or extra identity can reach the
  browser) — the host page row R017.
- Assets: a corrupted pin (wrong byte count / wrong sha256) → placeholder
  character + `asset.failed` in the feed; other characters unaffected.
- Simulation: a refused tool result fails the task with a retry, never an
  uncaught exception across a full day.

## Follow-on rows (planned tests, no v1 code)

- CITY-INTERIORS-R004: `tests/engine/sim.test.ts::interiors` —
  door trigger enters; the interior renders the building's rooms with the
  same selection and inspector.
- CITY-SOURCE-R004: `tests/engine/events.test.ts::live` —
  the `injectLive` seam feeds the served activity stream (run-trace
  records, provenance `live`) into the same vocabulary; the simulated
  stream is replaced in `LIVE` mode; agents map to persistent characters
  through host-assigned pseudonymous ids.
- CITY-WORLD-R021: `tests/engine/ecosystem.test.ts::layout` —
  placement and the spatial relations come from the served world-view
  graph (medulla world-view spec, through the served layout read in the
  arbora fleet spec); geometry tuning stays in-repo.
- CITY-WORLD-R022: `tests/engine/CityPage.test.tsx::dialogue`
  — the dialogue panel opens over the chat surface; the reply loop rides
  the served Meristem operation; the NPC prompt is a revisioned prompt
  asset; untrusted connector data gets the injection handling.
- CITY-SOURCE-R007: `tests/engine/sim.test.ts::presence` —
  a guest character renders from the one presence channel (snapshot
  interval, bounded update rate; per-frame movement never durable).
- CITY-KIT-R008: `tests/engine/assets.test.ts::scaleout` —
  new lockfile entries with per-asset provenance pass the startup
  verification (R013).

- CITY-WORLD-R031: `e2e/city-fidelity.browser.ts::city_golden_viewpoints` —
  the golden viewpoints match the approved images; the material, density and
  label audits pass on the live city scene. Runs against the local
  `SIMULATED` city (bundled snapshot, no auth needed) in this delivery; the
  capture against the local no-auth stack is recorded as pending the three
  Arbora rows (403 on `/api/*` under `WEBUI_AUTH_MODE=none`; zero connectors
  without credentials; the engine refusing the provisioned content pack).
- OVERSTORY-DESIGN-R012.9: `e2e/scene-fidelity.browser.ts::golden_viewpoints_and_frame_time` —
  the golden viewpoints (overview, district, street level, character
  close-up, night, 2D view) match their approved images within tolerance,
  and the measured p95 frame time meets each tier's budget (≤ 16.7 ms high
  tier on the reference GPU, ≤ 33 ms low tier on integrated graphics).
  Runs now against the local `SIMULATED` city; the live no-auth capture is
  pending the three Arbora rows.
- CITY-WORLD-R032: `tests/engine/layout-edit.test.ts::override_round_trip` —
  building moves and road edits persist through the gateway and re-render for
  a second viewer; a disconnecting road edit is refused.
- CITY-WORLD-R033: `tests/engine/ecosystem.test.ts::cast_encodes_role` —
  every character uses the shared rig and full clip set; silhouette and colour
  come from the encoding table.
- the host page row R034: `tests/engine/webmcp.test.ts::city_webmcp_surface` —
  the registered `overstory.city.*` set covers navigation, view, simulation
  control, operator actions and the layout edits; every tool carries strict
  input and output schemas; each dispatches through the same action seam as
  the UI; the surface declares the city page in `webmcpPageIds`.

- CITY-MAPPING-R001: `tests/engine/mapping.test.ts::registry` — the registry
  resolves every starting archetype; an unknown class falls back to the generic lot.
- CITY-TRAFFIC-R002: `tests/engine/growth.test.ts::roads` — the edge kind sets the road class
  and the weight sets the lane count; the derived graph stays connected.
- CITY-MAPPING-R002.7: `tests/engine/traffic.test.ts::traffic` — density follows activity;
  failures and deploys show their signals; every vehicle carries its provenance.
- CITY-WORLD-R038: `tests/engine/growth.test.ts::hall` — the hall grows monotonically
  with the record count, one wing per modality.
- CITY-WORLD-R039: `tests/engine/growth.test.ts::determinism` — the same graph and seed
  give the same city.
- CITY-WORLD-R040: `tests/engine/editLayer.test.ts::pins` — pins survive regrowth and an
  area resets to its derived form.
- CITY-RENDER-R001: `tests/engine/scene3d/terrain.test.ts::terrain` — the seeded heightmap is
  reproducible, small in parameters and eroded.
- CITY-AUDIO-R001: `tests/engine/audio.test.ts::zoom_layers` — the mix follows the camera
  height; events have cues; the engine starts muted.
- CITY-WORLD-R043: `tests/engine/parity.test.ts::parity` — every city action has a web UI route
  or a named gap.
- CITY-WORLD-R044: `tests/engine/ecosystem.test.ts::three_kinds` — each character has one kind
  and honest provenance.
- CITY-WORLD-R045: `tests/engine/competency.test.ts::competency` — each pillar question
  has an answering assertion or a named playtest.
- CITY-WORLD-R046: `tests/engine/identity.test.ts::identity` — locked licenses, synthesized
  audio and no retired roster names.
- CITY-PERF-R008 (load gate): `tests/engine/budgets.test.ts::load_budgets` — shipped
  assets fit the initial-load budget and a chunk fits its caps.

## Quality and release proof

- `pnpm build` — record the chunk report (capture 2026-11-17): the shell
  chunk (`index-DODerBU1.js`, 357.49 kB) holds **zero** scene-library
  references; the three.js core ships in the on-demand chunk
  `OrbitControls-Bb8IkPSG.js` (600.97 kB), shared with the pre-existing
  graph 3D views (`model-DKoC20zT.js`, imported by the `AtlasView`/
  `Graph3DView`/`Graph3DLodView` chunks already on main before this lane);
  the city chunk group is `CityPage-5mdJ777h.js` (124.31 kB — the city core
  plus the `render3d/` split, replay driver, encoding table and budgets).
  The invariant is: the scene library is never in the shell bundle
  (the host page row R016).
- Asset weight: `du -sb public/city-assets/riders` = 503,452 bytes <
  5 MB.
- Lockfile: every pin in `public/city-assets/assets.lock.json` verifies
  against the on-disk bytes (size + sha256) — 18/18; every pin carries a
  `license` inside the top-level `license_allowlist` (R013 gate), and the
  asset-QA suites parse every GLB from its real bytes against the one
  budgets table (triangles / materials / texture size — 18/18 within
  budget, zero embedded images).
- Suites: `pnpm vitest run src/apps/city` (104/104, 10 files) and
  `uv run --no-sync pytest agent/overstory/__tests__/test_city_app.py`
  (12/12) green on the branch; full `pnpm test` (2958 passed) and full
  `uv run --no-sync pytest tests agent/overstory/__tests__` (578 passed,
  12 skipped, 1 xfailed) green. `pnpm run typecheck` and `pnpm run lint`
  (0 errors; the remaining warnings are the pre-existing baseline) green.
- `uvx pre-commit run --config .config/pre-commit.yaml --all-files` passes
  on the branch.
- Headless browser proof (when a host is available): the page boots, the
  mode badge is visible, and a full in-game day at 4× runs with zero
  uncaught console errors. Recorded as VERIFIED evidence, not as a merge
  gate (the merge gate is the test suite above).

## Verification state

LANDED: every test above green on the branch with the build and pre-commit
gates passing. VERIFIED additionally requires the headless browser proof
against a live host plus the lockfile audit, recorded in
`checklists/requirements.md`.

## Modular asset pack acceptance

These cases are planned. Bind tests to the full requirement IDs when implemented.

- the host page row R001.1: `src/lib/__tests__/city-sandbox.test.ts::requires an explicit development flag and a loopback origin` verifies opt-in and route scope. `e2e/city-sandbox.browser.ts::opens the anonymous demo from the Overstory landing page` aborts session lookup and observes browser-local registration.
- the host page row R001.2.1: `e2e/city-sandbox.browser.ts::opens the anonymous demo from the Overstory landing page` follows the link and verifies the demo UI.
- CITY-PERF-R008: `e2e/city-sandbox.browser.ts::reports browser FPS and the 60 FPS target when debug is enabled` waits for measured data and the budget status. R028 reference-hardware performance is measured separately.
- CITY-WORLD-R048.5.1: `tests/engine/worldgen.test.ts::uses one continuous island boundary rather than a rectangular world cutoff` checks wet and dry samples across the rendered island's boundary. `tests/engine/waterways.test.ts` also checks conservative depth rejection, generated wet route segments, and bounded, continuous vessel motion; bridge clearances, actual bathymetry and refresh persistence remain unverified.
- CITY-WORLD-R048.6.1: `tests/engine/sceneSoak.test.ts::holds scene-object and texture references steady through ten minutes of idle demo frames` counts retained scene objects and texture references across 36,000 scripted updates. The browser harness separately records frame times and fixed day/night poses.
- Local sandbox baseline at 1440 × 900 in headless Chromium with SwiftShader passed the material and density audits. A 60-frame sample measured 268.3 ms p50 and 340.2 ms p95. The measurement records software rendering. Hardware qualification and the browser soak remain open under R048.6.
- CITY-WORLD-R048.9.1: `tests/engine/worldgen.test.ts::refuses a river through a foundation even when its center and corners are dry` checks the interior of the footprint and its rotated form. The layout regression also refuses a bank-straddling connector from both an edit and a saved override.
- CITY-WORLD-R031.1: planned `e2e/city-production-world.browser.ts::daylight_contrast` verifies readable day materials and fallback.
- CITY-WORLD-R041.1: planned `e2e/city-production-world.browser.ts::production_world_slice` qualifies the composed regional views.
- CITY-RENDER-R001: planned `e2e/city-production-world.browser.ts::production_world_slice` qualifies the composed regional views.
- CITY-WORLD-R047: planned `e2e/city-production-world.browser.ts::shared_city_state` compares admitted snapshots across two viewers and refresh.

| Requirement | Required checks |
| --- | --- |
| `CITY-WORLD-R048` | Run `e2e/city-production-world.browser.ts::production_city_fidelity_and_soak`: the rollup holds when all 17 children R048.1 to R048.17 hold and the combined reference scene passes. |
| `CITY-WORLD-R048.1` | Check the full catalog — launch families plus the extension catalog — as unique, independently addressable families. Reject missing provenance, hash mismatch, duplicate ID, invalid dimensions, incompatible sockets and unsafe bounds. Rebuild the same pack twice and compare normalized outputs. Every catalog entry must match its lock entry (file, digest, byte count), and every kit file in the lock must have a catalog entry (catalog-integrity check in `catalog.test.ts`). |
| `CITY-WORLD-R048.2` | Capture every recipe in an asset review scene at a common scale. Compare silhouettes, frontage, window rhythm and roofs. Check opaque shells, trim UVs, near props, day/night glass and emissive separation. Verify that part changes do not alter live encoding. |
| `CITY-WORLD-R048.3` | Exercise straight, curved, skewed, sloped and joined profiles with shared seam coordinates. Verify no visible holes, coplanar paint or flipped crossings. Refuse dry-road water crossings, park overlap, blocked sidewalks and deck clearance violations. Require lanes across valid bridges and no phantom turn at an overpass. Follow bus, compact and truck routes through multiple blocks. Detect visible resets or implausible speeds. |
| `CITY-WORLD-R048.4` | Reach every declared room from a valid threshold and return to the original building exterior. Refuse stale IDs, absent portals and blocked paths. Test room reuse, keyboard and WebMCP parity, repeated entry, view changes, context loss and resource cleanup. |
| `CITY-WORLD-R048.5` | View the entire perimeter and sample each coast family. Test terrain continuity across tile seams, dry foundations near the shore and navigable routes through a delta and beneath a bridge. Refuse shallow routes and support/boat intersections. |
| `CITY-WORLD-R048.6` | Pair fixed-seed before/after views at comparable zoom, exposure and time. Review aerial day/night, storefront and fuel forecourt, park/shelter, suburban/rural, canal crossing, coastline and all interior recipes. Include lowest-quality readability and 2D fallback. Record exact revision and device/GPU/browser/resolution/tier. Run the 10-minute steady-state and 15-minute active/onboarding measurements under R048. Collect frame-time p50/p95, draw calls, geometry, texture bytes and heap trends after warmup. Compare teardown after chunk churn and repeated room entry/exit. Record missed targets explicitly. |
| `CITY-WORLD-R048.7` | Compare each landmark silhouette and its rooms. Verify connector category override, unknown fallback, unpublished placeholder and stable ID. Enter Medulla and follow a permitted recall to the correct modality. Verify unavailable or unadmitted values remain undisclosed. Compare UI and WebMCP selection and entry. |
| `CITY-WORLD-R048.8` | Repeat generation with shuffled input and tile order. Exercise reuse of one corridor by several relationships and physical access with zero semantic links. Validate curved polygon lots, dry footprints, doorway reachability, driveway swept space, stop accessibility, overpass separation and bridge limits. Force an impossible route and a conflicting pinned edit. Verify diagnostic output and unchanged accepted revision. |
| `CITY-WORLD-R048.9` | Verify initial playability, connected drainage and identical generation for the same recipe version. Replay identical growth events through refresh with duplicate and stale events. Reject coastal corner overlap, water crossing a dry-corner footprint, submerged support and a flooded entrance. Preserve pins and unrelated IDs. |
| `CITY-WORLD-R048.10` | Seat every infrastructure landmark family on its district lot and compare silhouettes: watch tower, cooling structure, gantry, yard track, canopy and forecourt must read the use at street height. Verify catalog provenance, digests and export QA reports. |
| `CITY-WORLD-R048.11` | Review every commerce, entertainment and recreation family at street height: frontage, signage, queue and forecourt. Check the stadium and theme park against parcel clearance and pedestrian capacity at their scale. |
| `CITY-WORLD-R048.12` | Review the industry, farming and settlement families; verify mining and oil/gas read as working sites and the datacenter as secure infrastructure. Compare the five skyscraper forms across a seeded core district for distinct height and crown variance. |
| `CITY-WORLD-R048.13` | View the full island and sample each wild biome. Verify shoreline, bank and river-bend modules compose with the seeded hydrology, that wild terrain stays outside the serviced basin, and that dry-ground checks still refuse construction in wild water. |
| `CITY-WORLD-R048.14` | Ground every fleet family: wheels or gear touch the corridor, vehicles face forward, lights occupy declared positions. Check trains and aircraft against rail-track, runway and taxiway sizing. |
| `CITY-WORLD-R048.15` | Exercise every advanced class in level-aware profiles: 4/6/8-lane highways and freeways, toll portals, country and dirt roads, one-way, two-lane, asymmetric sections, tree boulevards, bridges, viaducts, flyover ramps and a double-stacked interchange. Verify ramps create no phantom routing nodes and deck, support, lane, pedestrian and navigation clearance hold in three dimensions. |
| `CITY-WORLD-R048.16` | Run deterministic traffic: queue growth and dissipation at reds and bottlenecks, no overlap, clipping or visible reset inside a lane, and the frame budget at review density. Confirm the stop, signal and yield families are the only authority for lane state. |
| `CITY-WORLD-R048.17` | Route one journey per modality between named destinations: a train ride, a bus transfer, a flight and a sidewalk walk. Assert each journey stays on its corridor through connected 3D geometry and that all modalities share one route graph. |
| `CITY-WORLD-R049` | Review the civilian pack at street scale: at least twelve variants with distinct body, attire and palette; every variant on the shared rig with the full clip set; variants populate sidewalks, terraces and queues under the schedule. Verify catalog entries, lock licenses and QA budgets. |
| `CITY-WORLD-R050` | Scrub the clock through a full day per building kind: occupancy follows the schedule (homes at night, offices in working hours, commerce at shopping hours, parks at leisure), window emissive follows occupancy, and quiet mode holds. Replay the same seed and assert identical placement; assert a different seed differs. |
| `CITY-WORLD-R051` | Seat every civic anchor on its district lot and read its use at street height (city hall, courthouse, school, university, waste-recycling, substation, the education suite, government and public-services buildings; parks, fountains, statues and monuments on their plaza, lot and verge sockets). Place the street-life families on declared sockets under their district recipes and verify no pedestrian path is blocked; verify interactive nodes receive scheduled citizens. |
| `CITY-WORLD-R052` | Compare species and seasonal palettes across districts; measure wind sway at the frame budget on a seeded capture; verify the low-tier static path renders without motion and without extra pools. |
| `CITY-WORLD-R053` | Capture night with occupancy lights, vehicle lights, neon glow and smoke; capture the rain state with puddle specular response; assert lighting state comes only from day/night and weather, and the texture and frame budgets hold. |
| `CITY-WORLD-R054` | Follow a bird, a pet and a vessel across the island: each stays on its corridor, the vessel uses the shared water route with bounded speed, and the waterfront shows scheduled occupancy. |
| `CITY-WORLD-R055` | Walk the zoom ladder per district: each district layer dominates in its band, new vehicle cues fire, the mix stays inside the cap, and no audio file ships. |
| `CITY-WORLD-R056` | Generate a seeded block with two or three tiers: height, material and density vary by tier and seed; corner variants fill triangular gaps; under-construction, run-down and upgraded states render their declared props and channels and bind to operational facts where one exists. |
| `CITY-WORLD-R057` | Capture street level per district: clutter density matches the recipe, the same seed reproduces it, and no declared pedestrian path is blocked. |
| `CITY-WORLD-R059` | Generate two complete worlds from two seeds: environment, map, biome and terrain all derive from the seed; the same seed reproduces the identical manifest, a different seed differs, and no placed element traces to anything other than a generator rule. |
| `CITY-WORLD-R061` | Every generated map carries rural, suburban and city-center tiers; zone-based spawns follow the tier recipes for density, height and program; deterministic under the seed and different between seeds. |
| `CITY-WORLD-R062` | A full-manifest sweep finds zero overlapping footprints or envelopes between any two placed elements; nature is placed first and displaced along infrastructure paths; dry-ground and water rules hold at every placement. |
| `CITY-WORLD-R067` | The rendered world contains no launch-era generated geometry: overview and street captures show catalog road, building, prop, landscape and vehicle families; water is the continuous procedural coastline surface, not a painted rectangle; the provenance manifest covers every placed model. |
| `CITY-WORLD-R068` | Every absorbed landmark and interior family has a catalog entry with source, digest and budgets; the renderer loads them from the catalog; the provenance audit lists them by family id; review renders match the launch silhouettes at street height. |
| `CITY-WORLD-R069` | A seeded day produces a balanced ledger with income and expense attributable to named districts and activities; the treasury tracks it; the same seed replays identically; economic events surface in the feed and the WebMCP surface. |
| `CITY-WORLD-R070` | Demand curves vary by zone and seed; spawn is demand-gated; a zoning edit through the user layer changes subsequent spawns; determinism holds. |
| `CITY-WORLD-R071` | Population, happiness, unemployment and education evolve per district under the seed; coverage gaps lower happiness; population counts match the scheduled activity. |
| `CITY-WORLD-R072` | Land values respond to declared adjacency changes; the RCI overlay matches the model; the 2D view agrees with the 3D overlay; determinism under the seed. |
| `CITY-WORLD-R073` | Placing a service family covers its radius; an uncovered district decays; removing the service reverses it; maintenance hits the ledger; coverage recomputes after placement changes. |
| `CITY-WORLD-R074` | Production appears as visible logistics traffic on valid routes; consumption draws goods down; an imbalance shifts demand; impossible goods routes are refused. |
| `CITY-WORLD-R075` | Congestion lowers adjacent commercial income and service reliability; relief restores them; the same seed replays identical congestion and income; the debug view reports the measured congestion. |
| `CITY-WORLD-R076` | A placement debits the treasury by the declared construction cost; a standing building accrues maintenance; an under-funded building decays to its state variant; the inspector shows per-building costs. |
| `CITY-WORLD-R077` | Over a seeded world, every entity, placement, road and water feature in the 3D scene has a 1:1 counterpart in the 2D view at the same world coordinates and state encoding and vice versa (zero unmatched or divergent entries); the 2D view renders the full procedural world, not a bare plot schematic; a view switch mid-movement preserves identity, position, route, selection and focus with no duplicate tick, renderer or leaked context. |
| `CITY-WORLD-R078` | A sustained full-scale soak in each view records at least 120 FPS average with a 60 FPS floor; the debug view reports the same measured figures per view; low-tier and reduced-motion paths hold the floor in both views. |
| `CITY-WORLD-R079` | Demand above a zone threshold places a building on an empty lot and debits the treasury; demand below the threshold refuses placement even with empty lots; treasury depletion prevents construction; the same seed replays identical placement decisions; `construction.placed` and `construction.refused` events appear in the feed. |
| `CITY-WORLD-R080` | Placing a commercial building creates jobs; unemployed residents commute and happiness drops proportional to congestion; a district with no jobs loses population; high employment raises wages and commercial demand; the same seed replays identical labour trajectories; per-district labour breakdown is inspectable. |
| `CITY-WORLD-R081` | Each service type has a declared radius and capacity; coverage collapses when capacity is exceeded; under-funding stops production; a power outage reduces industrial production; a fire without fire service produces fire events; coverage recomputes after a layout edit; per-service breakdown is inspectable. |
| `CITY-WORLD-R082` | A production halt raises the price; at high price consumption drops and happiness falls; a surplus lowers the price and produces export income; the price signal suppresses commercial income at high levels; the same seed replays identical price trajectories. |
| `CITY-WORLD-R083` | Tax rate changes affect the next tick's revenue; budget changes alter service funding; an extreme tax rate (40 %) causes immediate population loss; the RCI meter shows the tax impact; WebMCP tools expose all controls; determinism under the seed. |
| `CITY-WORLD-R084` | Placing a park next to a lot increases its value; placing an industrial zone next to residential decreases value; a waterfront lot is worth more than an equivalent inland lot; the per-lot value responds to adjacency changes within a tick; the same seed replays identical value trajectories. |
| `CITY-WORLD-R085` | Congestion on a main road suppresses adjacent commercial income; adding a parallel road reduces congestion and restores income; a bottleneck causes service delays; the congestion state is measurable in the debug view; determinism under the seed. |
| `CITY-WORLD-R086` | Construction cost debits the treasury immediately; a district under its maintenance obligation loses a building to decay; the treasury panel shows the projected balance; the inspector shows per-building cost; a refunded demolition does not occur; determinism under the seed. |
| `CITY-WORLD-R087` | Arterial-adjacent lots are commercial; residential-street lots are residential; boundary lots can be mixed-use; rezoning a lot changes subsequent placements; the same seed replays identical zoning; the 2D and 3D zoning views agree. |
| `CITY-WORLD-R088` | A full economic tick fires all 11 sub-steps in the correct order; each sub-step's events appear on the bus; the same seed replays the identical tick; speed changes (0.5×–20×) yield the same in-game state for the same in-game duration; a dropped frame does not lose or gain an economy tick. |
| `CITY-WORLD-R064` | Car, plane, train and boat routes are accepted only when every constraint — connectivity, clearance, depth, level — holds; a blocked route is refused, never patched; the same seed replays the same accept/refuse decisions. |
| `CITY-WORLD-R066` | At night, skyscraper windows resolve per-floor occupancy from the schedule at frame rate, two buildings of the same family differ at the same instant, and the frame budget holds with every window live. |

For R015, R027, R048.8 and R048.9, generate at least two different seeds and compare the complete placement manifest against both views. Verify that map assets originate from the recipe or explicit saved user pins, that changed seeds do not retain legacy fixed placements, and that each building has dry, unobstructed road and pedestrian access. Capture the full island in each view and compare world-coordinate positions and metres per visible span. During movement, switch repeatedly between views and exercise context loss and restoration: assert continuous entity identity, position, route, selection and camera focus; no duplicate tick, renderer or leaked context; and no flash of an empty view. Test reduced-motion mode separately. Measure the transition and normal rendering against the existing 60 FPS budget on the reference device.

For R048.5, exercise a seeded vessel journey between connected berths across multiple water edges. Sample the entire hull envelope for land, depth, channel width and bridge clearances; refuse a route when any constraint fails. Assert bounded speed, acceleration and turn rate in real time at each simulation speed, no fixed-radius ocean orbit or visible reset, and the same vessel state in 2D and 3D across view switches and supported reconnects. Test a landlocked berth and a too-deep draft without inventing a route.

## Review fixes

- `CITY-MAPPING-R002.7`: proof — `tests/engine/trafficLaneGraph.test.ts::reassigns only when the vehicle set changes and leaves every position alone`.
- `CITY-SOURCE-R003`: proof — `tests/engine/trafficLaneGraph.test.ts::never calls Math.random or Date.now in src/engine/core`.
- `CITY-MAPPING-R002.7`: proof — `tests/engine/trafficLaneGraph.test.ts::moves at most speed x dt x 1.1 between frames around every corner of every route`.
- `CITY-MAPPING-R002.7`: proof — `tests/engine/trafficLaneGraph.test.ts::refuses a missing leg with an error instead of drawing a chord across the blocks`.
- `CITY-WORLD-R026.1`: proof — `tests/engine/sim.test.ts::boots quiet: no auto-task, no wander, no patrol without an operator action`.
- `CITY-WORLD-R053.1`: proof — `tests/engine/sceneInstances.test.ts::lights the brakes of the car at a stop line and no other`.
- `CITY-WORLD-R102.1`: proof — `tests/engine/buildingHealth.test.ts::tints once as a multiplier on the archetype colour and never overwrites per frame`.
- `CITY-WORLD-R101.1`: proof — `tests/engine/buildingHealth.test.ts::are rebuilt each economy tick, never accumulated`.
- `CITY-WORLD-R047.1`: proof — `agent/overstory/__tests__/test_city_presence.py::test_the_heartbeat_sends_exactly_arboras_params`.
- `CITY-KIT-R007`: proof — `tests/engine/CityPage.test.tsx::verifies only the pins the renderer loads at startup; the kit is registered, then verified on demand (R013.1)`.
- `CITY-WORLD-R048.8.1`: proof — `tests/engine/worldgen.test.ts::keeps a point off the real carriageway and lets one through where the chord ran`.

## Economy and city services (planned)

- `CITY-WORLD-R069.1`: proof (unit) — `tests/engine/realCost.test.ts::real_cost_scales_groups_to_credits`.
- `CITY-WORLD-R069.2`: proof (unit) — `tests/engine/realCost.test.ts::payments_ledger_stacks_and_carts`.
- `CITY-WORLD-R069.3`: proof (unit) — `tests/engine/markets.test.ts::stalls_by_class_with_trend_arrows`.
- `CITY-WORLD-R069.4`: proof (unit) — `tests/engine/tradeRoutes.test.ts::routes_from_ordered_calls`.
- `CITY-WORLD-R081.1`: proof (unit) — `tests/engine/utilities.test.ts::power_grid_brownout_and_recovery`.
- `CITY-WORLD-R081.2`: proof (unit) — `tests/engine/utilities.test.ts::water_speed_follows_call_rate`.
- `CITY-WORLD-R076.1`: proof (unit) — `tests/engine/economy.test.ts::work_sites_cap_cranes_and_book_once`.
- `CITY-WORLD-R117`: proof (unit) — `tests/engine/scenery.test.ts::parks_and_streetlights_never_follow_data`.

## Play systems folded from the game backlog

- `CITY-WORLD-R118`: proof (unit) — `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should generate elevation values between 0 and 10`: every value lies in 0 to 10. `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should generate different values for different positions`: two positions give different heights. `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should be deterministic for the same seed`: two runs at one seed give equal fields.
- `CITY-WORLD-R119`: proof (browser) — `e2e/city-services.browser.ts::blackout_flood_and_construction_react`: the rollup holds when every child row holds.
- `CITY-WORLD-R119.1`: proof (unit) — `tests/game/city/power.test.ts::Power generation should generate power`: a generated source adds its output to the grid total.
- `CITY-WORLD-R119.2`: proof (unit) — `tests/game/city/power.test.ts::Power distribution should distribute power to blocks` (planned): with 60 MW supply and 100 MW demand the 40 MW of lowest-priority parcels are unpowered. `tests/game/city/power.test.ts::Darken areas should darken a specific block` (planned): a darkened parcel reports the dark light level.
- `CITY-WORLD-R119.3`: proof (unit) — `tests/game/city/power.test.ts::Power blackout should trigger a blackout`: an overloaded grid returns a blackout event and moves to `Blackout`.
- `CITY-WORLD-R119.4`: proof (unit) — `tests/game/city/power.test.ts::Power restoration should restore power after blackout`: after a blackout the grid state returns to `Normal`.
- `CITY-WORLD-R119.5`: proof (unit) — `tests/game/city/power.test.ts::Blackout cause should record blackout cause` (planned): a storm blackout stores cause `Storm` and the list of darkened parcels.
- `CITY-WORLD-R119.6`: proof (unit) — `tests/game/city/streetlights.test.ts::Street light placement should place lights with default LED type`: a placed light defaults to type `LED` and can be toggled and dimmed.
- `CITY-WORLD-R119.7`: proof (unit) — `tests/game/city/streetlights.test.ts::Power outage should turn off lights during outage`: lights are off during an outage.
- `CITY-WORLD-R119.8`: proof (unit) — `tests/game/city/water.test.ts::River generation should generate a river`: a river has segments from its source. `tests/game/city/water.test.ts::Lake placement should place a lake`: a lake has its radius and depth.
- `CITY-WORLD-R119.9`: proof (unit) — `tests/game/city/water.test.ts::Water flow should simulate water flow`: flow advances along the segments.
- `CITY-WORLD-R119.10`: proof (unit) — `tests/game/city/water.test.ts::Boat navigation should allow boat navigation`: a boat is created for a water target.
- `CITY-WORLD-R119.11`: proof (unit) — `tests/game/city/water.test.ts::Water surface should detect water on a lake`: a point inside a lake reports water.
- `CITY-WORLD-R119.12`: proof (unit) — `tests/game/city/drainage.test.ts::Storm drain placement should place a storm drain`: a placed drain holds its capacity and rate.
- `CITY-WORLD-R119.13`: proof (unit) — `tests/game/city/drainage.test.ts::Drainage simulation should drain water from full drains`: a full drain loses water on each tick.
- `CITY-WORLD-R119.14`: proof (unit) — `tests/game/city/drainage.test.ts::Flooding detection should detect flooding from full drains`: full drains produce a flood area.
- `CITY-WORLD-R119.15`: proof (unit) — `tests/game/city/drainage.test.ts::Storm drain placement should not exceed max drains (200)` (planned): the 201st drain is refused and a blocked drain removes no water.
- `CITY-WORLD-R119.16`: proof (unit) — `tests/game/city/parks.test.ts::Park placement should place a park`: a placed park keeps its name and area.
- `CITY-WORLD-R119.17`: proof (unit) — `tests/game/city/parks.test.ts::Park objects should add a bench to a park`: a bench is added to a park.
- `CITY-WORLD-R119.18`: proof (unit) — `tests/game/city/parks.test.ts::Park activities should start an activity` (planned): an activity starts at a free spot and ends at its duration.
- `CITY-WORLD-R119.19`: proof (unit) — `tests/game/city/parks.test.ts::Park NPCs should spawn an NPC in a park` (planned): a visitor spawns in a park with a role.
- `CITY-WORLD-R119.20`: proof (unit) — `tests/game/city/construction.test.ts::Construction zone placement should place a construction zone`: a zone is placed. `tests/game/city/construction.test.ts::Construction zone placement should place vehicles with the zone`: vehicles are placed with the zone.
- `CITY-WORLD-R119.21`: proof (unit) — `tests/game/city/construction.test.ts::Construction progress should progress a zone over time`: a zone progresses over time.
- `CITY-WORLD-R119.22`: proof (unit) — `tests/game/city/construction.test.ts::Road closure should close a road near the zone` (planned): an active zone closes its edge and `isRoadClosed` answers true.
- `CITY-WORLD-R119.23`: proof (unit) — `tests/game/city/construction.test.ts::Construction progress should complete at 100% progress` (planned): at 100% progress the zone completes and its edge reopens.
- `CITY-WORLD-R119.24`: proof (unit) — `tests/engine/core/cityServices.test.ts::services_tick_in_order_by_edge_and_parcel` (planned): one `step` ticks the six managers in order; no manager takes a tile index; a saved and reloaded state ticks the same.
- `CITY-WORLD-R119.25`: proof (browser) — `e2e/city-services.browser.ts::blackout_flood_and_construction_react` (planned): lights go dark in a blackout and return on restore; a closed edge shows barriers; a flood appears and clears.
- `CITY-WORLD-R120`: proof (browser) — `e2e/economy.browser.ts::player_trades_borrows_and_bids`: the rollup holds when every child row holds.
- `CITY-WORLD-R120.1`: proof (unit) — `tests/engine/economy/wallet.test.ts::wallet_starts_at_500_and_never_negative` (planned): a new wallet holds 500; a spend of 501 is refused and leaves 500.
- `CITY-WORLD-R120.2`: proof (unit) — `tests/engine/economy/ledger.test.ts::transfer_is_atomic_and_logged` (planned): a transfer of 100 moves 100 and logs one entry; a failed transfer changes nothing and logs nothing.
- `CITY-WORLD-R120.3`: proof (unit) — `tests/engine/economy/bank.test.ts::deposit_withdraw_and_display` (planned): a deposit of 200 leaves 300 in the wallet and 200 in the account; a withdrawal of 300 is refused.
- `CITY-WORLD-R120.4`: proof (unit) — `tests/engine/economy/loans.test.ts::apply_and_approve_with_reason` (planned): a loan above the limit is refused with its reason; a valid loan raises the wallet and the liabilities.
- `CITY-WORLD-R120.5`: proof (unit) — `tests/engine/economy/loans.test.ts::interest_compounds_and_repay_clears` (planned): 1000 at 2% a day owes 1020.1 after 2 days; full repayment clears the liability.
- `CITY-WORLD-R120.6`: proof (unit) — `tests/engine/economy/shops.test.ts::types_placement_and_prompt` (planned): a shop is refused on a residential parcel; the prompt shows within 2 m of the counter.
- `CITY-WORLD-R120.7`: proof (unit) — `tests/engine/economy/shops.test.ts::buy_sell_restock_and_price_band` (planned): a sale pays 60% of the price; a price of 250% is refused; restock refills stock to the type level.
- `CITY-WORLD-R120.8`: proof (unit) — `tests/engine/economy/auctions.test.ts::bids_hold_funds_and_timer_ends` (planned): a bid below +5% is refused; the outbid bidder gets the hold back; the auction ends at zero.
- `CITY-WORLD-R120.9`: proof (unit) — `tests/engine/economy/auctions.test.ts::settle_once_with_fee` (planned): the winner holds the item, the seller is paid 95%, and a second settle call changes nothing.
- `CITY-WORLD-R120.10`: proof (unit) — `tests/engine/economy/blackmarket.test.ts::hidden_until_discovered` (planned): an undiscovered shop is absent from map and search; after discovery it shows.
- `CITY-WORLD-R120.11`: proof (unit) — `tests/engine/economy/blackmarket.test.ts::markup_and_wanted_level` (planned): a restricted item costs at least 150% of the market price and each trade adds 1 wanted point.
- `CITY-WORLD-R120.12`: proof (unit) — `tests/engine/economy/prices.test.ts::history_trend_event_and_board` (planned): price change per day stays within 3%; an event of 2 doubles the price and ends on time; the board shows an arrow.
- `CITY-WORLD-R120.13`: proof (unit) — `tests/engine/economy/rewards.test.ts::weighted_roll_is_deterministic` (planned): 10000 rolls at weights 1 and 3 give 25% and 75% within 2%; one seed gives one result.
- `CITY-WORLD-R120.14`: proof (unit) — `tests/engine/economy/rewards.test.ts::grant_claim_once_and_daily_bonus` (planned): a second claim of one reward is refused; the daily bonus applies once per game day.
- `CITY-WORLD-R120.15`: proof (unit) — `tests/engine/economy/wealth.test.ts::net_worth_parts` (planned): 500 wallet, 200 bank, 300 assets and 100 loan give 900.
- `CITY-WORLD-R120.16`: proof (unit) — `tests/engine/economy/step.test.ts::one_day_runs_every_system_and_saves` (planned): one game day accrues interest, ends one auction, moves prices and restocks; a reload gives equal state.
- `CITY-WORLD-R120.17`: proof (browser) — `e2e/economy.browser.ts::player_trades_borrows_and_bids` (planned): the ledger balances after each action and the wealth panel equals wallet plus bank plus assets minus loans.
