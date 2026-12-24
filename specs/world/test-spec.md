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
  - describe `core landmarks (R004)`: one landmark for each listed project, each with a
    name, role and ≥1 internal location. Bound:
    `// spec: CITY-WORLD-R004`.
  - describe `roster (R005)`: 17 citizens — 14 AI agents and 3 simulated
    NPC operator characters (labelled simulated), each a distinct rider.
    Bound: `// spec: CITY-WORLD-R005`.
- `tests/engine/sim.test.ts` (deterministic ticks, real-second
  pacing)
  - describe `boot state (R005/R002/R004)`: the pinned roster spawns (17
    characters, 14 AI + 3 simulated NPC operators); the core landmarks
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
- CITY-PLANET-R002.2: `tests/engine/planet/densityField.test.ts::one_field_serves_globe_ground_and_collision` — globe, ground, placement and collision read one continuous field.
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
- CITY-WORLD-R041: planned `e2e/city-production-world.browser.ts::production_world_slice` qualifies the composed regional views.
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

## A+ economy rows (planned)

- `CITY-WORLD-R089`: proof (unit) — `tests/engine/economy.test.ts::typed_jobs` (planned): commercial produces retail jobs and industrial produces industrial jobs.
- `CITY-WORLD-R090`: proof (unit) — `tests/engine/economy.test.ts::production_chains` (planned): industrial produces goods and commercial consumes goods.
- `CITY-WORLD-R091`: proof (unit) — `tests/engine/economy.test.ts::migration` (planned): low employment causes population loss.
- `CITY-WORLD-R092`: proof (unit) — `tests/engine/economy.test.ts::character_scaling` (planned): population 0 gives 15 characters and 8500 caps at 200.
- `CITY-WORLD-R093`: proof (unit) — `tests/engine/economy.test.ts::character_economy` (planned): employed characters generate foot traffic income.
- `CITY-WORLD-R094`: proof (unit) — `tests/engine/economy.test.ts::economy_traffic` (planned): traffic density scales with commercial and industrial activity.
- `CITY-WORLD-R096`: proof (unit) — `tests/engine/economy.test.ts::visual_overlays` (planned): the RCI heatmap colours each lot from the model values.
- `CITY-WORLD-R097`: proof (unit) — `tests/engine/ui.test.ts::economic_panels` (planned): the treasury panel shows income and expenses.
- `CITY-WORLD-R098`: proof (unit) — `tests/engine/economy.test.ts::zoning_tools` (planned): rezoning changes growth placement.
- `CITY-WORLD-R099`: proof (unit) — `tests/engine/economy.test.ts::weather` (planned): rain reduces traffic and increases fire risk.
- `CITY-WORLD-R100`: proof (unit) — `tests/engine/economy.test.ts::cosim_integration` (planned): all 20 sub-steps fire in the correct order.
- `CITY-WORLD-R103`: proof (unit) — `tests/engine/economic_loop.test.ts::occupancy_lifecycle` (planned): a building moves from construction to abandoned with the occupancy thresholds.
- `CITY-WORLD-R106`: proof (unit) — `tests/engine/economic_loop.test.ts::goods_vehicles` (planned): a production halt spawns freight vehicles that follow road routes.
- `CITY-WORLD-R108`: proof (unit) — `tests/engine/economic_loop.test.ts::foot_traffic` (planned): 50 characters at a commercial building generate 1.25 times income.
- `CITY-WORLD-R109`: proof (unit) — `tests/engine/economic_loop.test.ts::street_density` (planned): the commercial core clusters characters at noon.
- `CITY-WORLD-R110`: proof (unit) — `tests/engine/economic_loop.test.ts::mood_behavior` (planned): low mood slows walking and triggers migration.
- `CITY-WORLD-R111`: proof (unit) — `tests/engine/economic_loop.test.ts::tax_consequence` (planned): raising the commercial tax reduces income, then decay, then population.
- `CITY-WORLD-R112`: proof (unit) — `tests/engine/economic_loop.test.ts::zoning_preview` (planned): painting a zone shows a ghost and commit places the building.
- `CITY-WORLD-R113`: proof (unit) — `tests/engine/economic_loop.test.ts::service_visual` (planned): a service building shows its coverage circle.
- `CITY-WORLD-R114`: proof (unit) — `tests/engine/economic_loop.test.ts::treasury_projection` (planned): the projected balance shows a 50-tick outlook.
- `CITY-WORLD-R116`: proof (unit) — `tests/engine/economic_loop.test.ts::full_loop` (planned): demand, construction, characters and income close the loop.

## Play systems folded from the game backlog

- `CITY-WORLD-R118`: proof (unit) — `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should generate elevation values between 0 and 10`: every value lies in 0 to 10. `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should generate different values for different positions`: two positions give different heights. `tests/game/simulation/terrain.test.ts::GAME-SIMULATION-R002 — Terrain generation should be deterministic for the same seed`: two runs at one seed give equal fields.
- `CITY-WORLD-R119`: proof (browser) — `e2e/city-services.browser.ts::blackout_flood_and_construction_react`: the rollup holds when every child row holds.
- `CITY-WORLD-R119.1`: proof (unit) — `tests/game/city/power.test.ts::Power generation should generate power`: a generated source adds its output to the grid total.
- `CITY-WORLD-R119.2`: proof (unit) — `tests/game/city/power.test.ts::Power distribution should distribute power to blocks`: with 60 MW supply and 100 MW demand the 40 MW of lowest-priority parcels are unpowered. `tests/game/city/power.test.ts::Darken areas should darken a specific block`: a darkened parcel reports the dark light level.
- `CITY-WORLD-R119.3`: proof (unit) — `tests/game/city/power.test.ts::Power blackout should trigger a blackout`: an overloaded grid returns a blackout event and moves to `Blackout`.
- `CITY-WORLD-R119.4`: proof (unit) — `tests/game/city/power.test.ts::Power restoration should restore power after blackout`: after a blackout the grid state returns to `Normal`.
- `CITY-WORLD-R119.5`: proof (unit) — `tests/game/city/power.test.ts::Blackout cause should record blackout cause`: a storm blackout stores cause `Storm` and the list of darkened parcels.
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
- `CITY-WORLD-R119.18`: proof (unit) — `tests/game/city/parks.test.ts::Park activities should start an activity`: an activity starts at a free spot and ends at its duration.
- `CITY-WORLD-R119.19`: proof (unit) — `tests/game/city/parks.test.ts::Park NPCs should spawn an NPC in a park`: a visitor spawns in a park with a role.
- `CITY-WORLD-R119.20`: proof (unit) — `tests/game/city/construction.test.ts::Construction zone placement should place a construction zone`: a zone is placed. `tests/game/city/construction.test.ts::Construction zone placement should place vehicles with the zone`: vehicles are placed with the zone.
- `CITY-WORLD-R119.21`: proof (unit) — `tests/game/city/construction.test.ts::Construction progress should progress a zone over time`: a zone progresses over time.
- `CITY-WORLD-R119.22`: proof (unit) — `tests/game/city/construction.test.ts::Road closure should close a road near the zone`: an active zone closes its edge and `isRoadClosed` answers true.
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

## Land-plan venue (planned)

- `CITY-WORLD-R121`: proof (unit) — `tests/source/landPlanVenue.test.ts::venue_envelope_maps_through_city_source` (planned): the engine maps the served venue envelope through the CitySource layer and renders it; a malformed envelope field refuses the render and the host reads only through the served operations.

## Starter campaign

- `CITY-WORLD-R122` — tests/engine/planet/first-settlement.test.ts::first_settlement_charter covers all machine pairs, budgets, layout bounds and save replay. e2e/universe-preview.browser.ts::mayor funds a district covers the browser.
- `CITY-WORLD-R123` — `tests/embed/map-selection.test.ts::map_selection_replays` and `e2e/universe-preview.browser.ts::choose a new map` verify navigation and replay.
- `CITY-WORLD-R124` — `tests/engine/planet/district-roads.test.ts::district_roads` verifies geometry or visible inputs, replay and transitions.
- `CITY-WORLD-R125` — `tests/engine/planet/region.test.ts::region_replays` and `e2e/universe-preview.browser.ts::region journey` verify transitions and replay.
- `CITY-WORLD-R126` — `tests/engine/planet/freight.test.ts::freight_replays` and `e2e/universe-preview.browser.ts::freight journey` verify transitions and replay.
- `CITY-WORLD-R127` — `tests/engine/planet/councils.test.ts::councils_replays` and `e2e/universe-preview.browser.ts::councils journey` verify transitions and replay.
- `CITY-WORLD-R128` — `tests/engine/planet/goods.test.ts::goods_replays` and `e2e/universe-preview.browser.ts::goods journey` verify transitions and replay.

## Row proofs

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-001 | `CITY-WORLD-R129` | Rollup | Every child row is delivered. | `e2e/planet.browser.ts::road_with_cut_bridge_and_tunnel`: the rollup holds when every child row holds. |  |
| T-002 | `CITY-WORLD-R129.1` | Unit | A seeded state built by the test. | `tests/engine/planet/roadPlan.test.ts::grade_curve_and_price`: each of the 14 kinds holds its limit; a path of 16 percent becomes stairs, and one of 61 percent refuses; a valley route holds 8 percent and has no sharper curve than its class allows; a cliff without a tunnel right refuses `ROAD_GRADE_IMPOSSIBLE`; a foreign claim refuses `ROAD_CLAIM_BLOCKED`; the price equals the sum of its parts. |  |
| T-003 | `CITY-WORLD-R129.2` | Unit | A seeded state built by the test. | `tests/engine/planet/roadPlan.test.ts::cut_fill_balance_and_clearance`: the wheel path stays within 0.03 m of the plan; cut minus fill equals the material change; no plant stands on the strip; 10 game hours build 200 m with the site in view and out of view; an undo removes all entries of the road. |  |
| T-004 | `CITY-WORLD-R129.3` | Unit | A seeded state built by the test. | `tests/engine/planet/bridgePlan.test.ts::type_clearance_and_piers`: each span picks its type; a deck lies 1 m above the flood level, and 8 m above it on a navigable reach; a span of 1300 m refuses `ROAD_SPAN_TOO_WIDE`; washing out one pier drops its two spans and closes the road. |  |
| T-005 | `CITY-WORLD-R129.4` | Unit | A seeded state built by the test. | `tests/engine/planet/tunnelPlan.test.ts::profile_water_and_caves`: a truck passes the full length; a tunnel below the table has a pump cost; a cave on the line gets a wall; a line through loose soil without lining refuses `ROAD_TUNNEL_UNSTABLE`. |  |
| T-006 | `CITY-WORLD-R129.5` | Integration | Stubbed callees that record their calls. | `tests/engine/planet/roadPlan.test.ts::an_edit_closes_a_broken_section`: a 2 m pit in a street closes the section within 1 s; vehicles take the other street; the repair opens it again; an edit beside the road changes nothing. |  |
| T-007 | `CITY-WORLD-R129.6` | Browser | The built page at seed 42. | `e2e/planet.browser.ts::road_with_cut_bridge_and_tunnel`: the car reaches the far end without a stop; the river flows below the deck; the road is the same after reload; a pit closes it. |  |
| T-008 | `CITY-WORLD-R130` | Rollup | Every child row is delivered. | `e2e/planet.browser.ts::a_dam_threatens_the_settlement`: the rollup holds when every child row holds. |  |
| T-009 | `CITY-WORLD-R130.1` | Unit | A seeded state built by the test. | `tests/engine/planet/suitability.test.ts::edits_change_the_scores_they_touch`: a pit lowers the slope score of its tiles only; a dam upstream lowers the dry score of the valley; founding and rescoring give equal values on the same ground. |  |
| T-010 | `CITY-WORLD-R130.2` | Unit | A seeded state built by the test. | `tests/engine/planet/suitability.test.ts::every_tile_edge_and_one_message`: each edge holds; 0.6 m of water for 61 game minutes floods a tile and for 59 minutes does not; 2.9 m floods it and 3.1 m loses it; a flooded building opens again after its repair; every other pair refuses `TILE_STATE_ILLEGAL`; a flood over 40 tiles gives one message; a levee brings them back to `safe`; `NO_LOTS` counts only safe tiles. |  |
| T-011 | `CITY-WORLD-R130.3` | Integration | Stubbed callees that record their calls. | `tests/engine/planet/suitability.test.ts::one_score_for_all_readers`: the ranking, the layout and the charter call one function; a source scan finds no second slope or flood check. |  |
| T-012 | `CITY-WORLD-R130.4` | Browser | The built page at seed 42. | `e2e/planet.browser.ts::a_dam_threatens_the_settlement`: the message comes before the water reaches a house; no house is placed on an unsafe tile; after the drain the tiles are safe. |  |
| T-013 | `CITY-WORLD-R131` | Unit | 20 seeded cities on a planet. | `tests/engine/planet/cityLimit.test.ts::streets_stop_and_the_wild_returns`: no street, lot or lamp of 20 seeded cities lies outside its limit; the built share falls to 0 across the belt; a new claimed cell changes that cell only; a cell that was given up holds pioneer plants after 5 years. |  |
| T-014 | `CITY-WORLD-R132` | Unit | 20 seeded cities in 5 biomes. | `tests/engine/planet/cityNature.test.ts::green_share_parks_species_and_season`: 20 seeded cities in 5 biomes hold 25 percent of planted ground or water; each home has its park within 300 m; no natural river lies under a lot; a desert city and a taiga city share no street tree species; birds are present by day in each city; the winter city has bare trees. |  |
| T-015 | `CITY-WORLD-R133` | Unit | A hill, a mountain valley and a cliff fixture. | `tests/engine/planet/hillCity.test.ts::terraces_stairs_and_reach_on_steep_land`: a claim with 19 m and one with 120 m of relief over 400 m both found a city; the second has houses on 12 or more heights, among them terraces with walls and houses on stilts; no wall is above 6 m and no stilt above 8 m; each stilt ends on the ground within 5 cm; each door is reached on foot and each block by road; the ground keeps 90 percent of its relief; a claim of bare cliff refuses `SITE_TOO_STEEP`. |  |
| T-016 | `CITY-WORLD-R134` | Unit | 200 seeded villages at seed 42. | `tests/engine/planet/villages.test.ts::place_form_and_open_doors`: 200 seeded villages stand dry on ground that holds and outside every limit; from 95 percent of temperate land places a village lies within 40 km; each has 3 or more open buildings and one task; no two share a street plan; villages of two biomes differ in wall and roof material; a revisit finds the same village. |  |
| T-017 | `CITY-WORLD-R135` | Browser | The built page at seed 42 with a founded settlement and a ship. | `e2e/planet.browser.ts::fly_over_a_pass_and_find_a_village`: the village shows from the pass and stands on the map only after that; the ship lands within 150 m of it; 3 or more villagers move; the item is in the inventory and the task is open; no loading overlay appears. |  |
| T-018 | `CITY-WORLD-R136` | Unit | 10 seeded cities at 4 hours. | `tests/engine/core/offers.test.ts::three_offers_within_150_m`: 500 street places in 10 seeded cities at 4 hours each have 3 offers of 3 kinds; each offer answers its use; the night list differs from the day list; removing the shops of a street makes the census add a place. |  |
| T-019 | `CITY-WORLD-R137` | Unit | A roster of 90 connectors with their classes, on a plain and on a hill. | `tests/engine/planet/foundingTown.test.ts::one_building_for_each_connector_and_core_project`: a roster of 90 connectors and the core projects gives 90 plus that number of buildings with different ids, signs and addresses; each door is reached on foot; each has an interior; connector 91 and a project that the test adds to the list each take a free lot and move no other; a hill site gives the same count; an empty roster gives the core projects only. |  |
| T-020 | `CITY-WORLD-R138` | Browser | The built page at seed 42 with the demo roster. | `e2e/planet.browser.ts::found_the_first_town_and_enter_it`: the count of signs equals the roster plus the core projects; the six interiors differ in plan and sign; the tool board lists the tools of that connector; a reload finds the same town. |  |
| T-021 | `CITY-WORLD-R129.7` | Unit | 50 seeded routes in mountains and river valleys. | `tests/engine/planet/roadPlan.test.ts::roads_hug_hills_and_banks`: on 50 mountain routes 70 percent of the length runs within 15 degrees of the height line; the road is 1.15 or more times the straight distance and moves at most half of the earth of the straight line; a valley road keeps 60 percent of its length within 150 m of the river and none below the flood level; the turn rate has no jump; two joined pieces meet within 1 degree. |  |
| T-022 | `CITY-WORLD-R139` | Unit | The recorded answer with 13 projects. | `tests/engine/ecosystem.test.ts::core_projects_follow_the_catalog`: a list of 13 projects gives 13 landmarks; a project that the test adds gives landmark 14 and moves no other; a project that leaves shows `closed`; a refused read changes nothing; no project name of the recorded list appears in `src/engine`. |  |
| T-023 | `CITY-WORLD-R140` | Unit | The source tree. | `tests/package/foundation.test.ts::the_economy_tree_has_a_caller_or_is_gone`: the tree has a caller and its tests run, or the tree is absent. |  |

## Failure modes

Each cell names the covering row of this spec, or `n/a` with the real reason. Every non-rollup row holds one line.

| `Row` | `Invalid input` | `Missing dependency` | `Concurrency or race` | `Partial failure` | `Retry and idempotency` | `Timeout or limit` | `Authz boundary` | `Upgrade, migration, rollback` |
|---|---|---|---|---|---|---|---|---|
| `CITY-WORLD-R002` | `CITY-WORLD-R002` (served connectors go online and plots group by domain). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R004` | `CITY-WORLD-R004` (each listed project has a landmark with a name, role and rooms). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R005` | `CITY-WORLD-R005` (17 characters boot with pseudonymous ids). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R006` | `CITY-WORLD-R006` (the full chain completes under deterministic ticks). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R007` | `CITY-WORLD-R007` (the dispatch emits its events and refusals queue). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R008` | `CITY-WORLD-R008` (construction finishes and the first visit follows). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R010` | `CITY-WORLD-R010` (the vocabulary accepts the full set and counts unknowns). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R011` | `CITY-WORLD-R011` (the inspector returns the selected record). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R015` | `CITY-WORLD-R015` (the 2d fallback receives the same data). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R021` | `CITY-WORLD-R021` (the medulla-backed layout drives the world). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R022` | `CITY-WORLD-R022` (the reply is the run output of the agent). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R025` | `CITY-WORLD-R025` (each visual channel maps to exactly one fact). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R030` | `CITY-WORLD-R030` (the tour is skippable and the legend stays available). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R032` | `CITY-WORLD-R032` (the move persists and a disconnecting edit refuses). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R033` | `CITY-WORLD-R033` (every character maps to one rig and encoding). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R038` | `CITY-WORLD-R038` (the hall grows monotonically with the record count). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R039` | `CITY-WORLD-R039` (the same facts and seed give an identical layout). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R040` | `CITY-WORLD-R040` (pinned buildings survive regrowth and collisions refuse). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R043` | `CITY-WORLD-R043` (every operator action has a route or a recorded gap). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R044` | `CITY-WORLD-R044` (every character holds exactly one kind). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R045` | `CITY-WORLD-R045` (all five questions answer by assertion or playtest). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R046` | `CITY-WORLD-R046` (every locked asset has a license and source). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R031.1` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R031.1` (highlight coverage stays bounded and dark pixels show). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R041` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R041` (the three approved overviews show waterway, skyline and core). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.5.1` | `CITY-WORLD-R048.5.1` (one continuous boundary serves land and water). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R048.6.1` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.6.1` (object and texture counts hold steady for ten minutes). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.9.1` | `CITY-WORLD-R048.9.1` (a footprint crossing mapped water refuses). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R048.1` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.1` (invalid metadata classes each refuse with a fixture). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.2` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.2` (three distinct buildings share structural modules). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.3` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.3` (roads, overpasses and bridges stay continuous and navigable). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.4` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.4` (the portal round trip renders entry and exit). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.7` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.7` (every landmark and connector family has its recipes). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.10` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.10` (every family seats on its district lot). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.11` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.11` (every family reads at street height). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.12` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.12` (height and form variance stay distinct across the core). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.13` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.13` (distinct biomes show and water routes validate). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.14` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.14` (every vehicle grounds on wheels or gear). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.15` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R048.15` (stacked interchanges and rail corridors stay clear). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R048.16` | `CITY-WORLD-R048.16` (queues build and dissipate without visible resets). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R048.17` | `CITY-WORLD-R048.17` (every modality reaches destinations over connected corridors). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R049` | `CITY-WORLD-R049` (twelve civilian variants stay byte-stable and unique). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R050` | `CITY-WORLD-R050` (occupancy follows the clock and emissive follows it). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R051` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R051` (anchors and street-life props sit on their sockets). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R052` | `CITY-WORLD-R052` (sway holds the frame budget and pools geometry). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R054` | `CITY-WORLD-R054` (the pinned families parse as valid glbs). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R055` | `CITY-WORLD-R055` (each district layer dominates in its band). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R056` | `CITY-WORLD-R056` (height and material vary by seed and corners fill). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R057` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R057` (clutter density holds per district and paths stay clear). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R059` | `CITY-WORLD-R059` (two seeds yield complete manifests and repeats match). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R061` | `CITY-WORLD-R061` (every map carries a zone of each tier). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R062` | `CITY-WORLD-R062` (zero overlapping footprints or envelopes appear). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R064` | `CITY-WORLD-R064` (blocked lanes and shallow edges each refuse). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R066` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R066` (windows show per-floor occupancy patterns). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R067` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R067` (every placed model reports a catalog family id). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R068` | `CITY-WORLD-R068` (every absorbed family has a catalog entry). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R070` | `CITY-WORLD-R070` (demand curves vary by zone and spawn respects gates). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R071` | `CITY-WORLD-R071` (population, happiness and unemployment evolve seeded). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R072` | `CITY-WORLD-R072` (the rci overlay matches the model values). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R073` | `CITY-WORLD-R073` (covered districts hold and uncovered ones decay). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R074` | `CITY-WORLD-R074` (production appears as logistics on valid routes). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R075` | `CITY-WORLD-R075` (a congested block lowers adjacent income). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R077` | `CITY-WORLD-R077` (every entity has a 1:1 counterpart in both views). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R078` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R078` (both views hold 120 average and 60 floor fps). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R079` | `CITY-WORLD-R079` (above threshold places and below refuses). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R080` | `CITY-WORLD-R080` (placing commercial creates jobs and commute follows). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R082` | `CITY-WORLD-R082` (a halt raises price and surplus lowers it). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R083` | `CITY-WORLD-R083` (tax changes hit next revenue and extremes lose population). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R084` | `CITY-WORLD-R084` (parks raise value and industry beside homes lowers it). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R085` | `CITY-WORLD-R085` (congestion suppresses income and relief restores it). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R086` | `CITY-WORLD-R086` (construction debits and underfunded decay follows). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R087` | `CITY-WORLD-R087` (arterial lots read commercial and boundary lots mix). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R088` | `CITY-WORLD-R088` (all 11 sub-steps fire in order per tick). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R089` | `CITY-WORLD-R089` (commercial produces retail and industrial produces industrial jobs). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R090` | `CITY-WORLD-R090` (industrial goods feed commercial consumption). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R091` | `CITY-WORLD-R091` (low employment loses population and high attracts). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R092` | `CITY-WORLD-R092` (population 0 gives 15 and 8500 caps at 200). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R093` | `CITY-WORLD-R093` (employed characters generate foot traffic income). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R094` | `CITY-WORLD-R094` (density scales with commercial and industrial activity). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R096` | `CITY-WORLD-R096` (the rci heatmap colours each lot from the model). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R097` | `CITY-WORLD-R097` (the treasury shows income and expenses). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R098` | `CITY-WORLD-R098` (rezoning changes growth placement). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R099` | `CITY-WORLD-R099` (rain reduces traffic and raises fire risk). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R100` | `CITY-WORLD-R100` (all 20 sub-steps fire in order and replay). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R103` | `CITY-WORLD-R103` (the building moves through its lifecycle thresholds). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R106` | `CITY-WORLD-R106` (freight follows road routes and delivery reduces shortage). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R108` | `CITY-WORLD-R108` (50 characters generate 1.25 times income). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R109` | `CITY-WORLD-R109` (the commercial core clusters characters at noon). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R110` | `CITY-WORLD-R110` (low mood slows walking and triggers migration). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R111` | `CITY-WORLD-R111` (income falls at tick 1 and population at tick 15). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R112` | `CITY-WORLD-R112` (a ghost appears, commit places and undo reverts). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R113` | `CITY-WORLD-R113` (the coverage circle shrinks with underfunding). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R114` | `CITY-WORLD-R114` (the outlook shows 50 ticks and shortfalls). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R116` | `CITY-WORLD-R116` (demand, construction, characters and income close the loop). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R026.1` | `CITY-WORLD-R026.1` (no auto-task, wander or patrol runs without action). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R053.1` | `CITY-WORLD-R053.1` (brake colour lights per car and allocation holds). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R102.1` | `CITY-WORLD-R102.1` (the tint applies once as a multiplier). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R101.1` | `CITY-WORLD-R101.1` (stale markers vanish and the list stays bounded). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R047.1` | `CITY-WORLD-R047.1` (the heartbeat sends exactly arbora's params). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R048.8.1` | `CITY-WORLD-R048.8.1` (a bowed road blocks the real carriageway point). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R069.1` | `CITY-WORLD-R069.1` (12,500 tokens give 12.5 credits). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R069.2` | `CITY-WORLD-R069.2` (35 entries give 3 stacks and 600 cap at 50). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R069.3` | `CITY-WORLD-R069.3` (5 classes give 5 stalls in key order). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R069.4` | `CITY-WORLD-R069.4` (3 runs give 1 lane and 41 cap at 4). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R081.1` | `CITY-WORLD-R081.1` (load 0.57 shows 6 bars and dimming follows). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R081.2` | `CITY-WORLD-R081.2` (50 calls give 0.7 m/s and 400 cap at 2.0). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R076.1` | `CITY-WORLD-R076.1` (25 open items give 25 sites and 2 cranes). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R117` | `CITY-WORLD-R117` (parks and lights never follow platform data). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R118` | `CITY-WORLD-R118` (every elevation lies in 0 to 10 per seed). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R119.1` | `CITY-WORLD-R119.1` (a source adds its output to the grid). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.2` | `CITY-WORLD-R119.2` (the lowest-priority parcels go unpowered). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R119.3` | `CITY-WORLD-R119.3` (the grid returns a blackout event). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.4` | `CITY-WORLD-R119.4` (the grid state returns to normal). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.5` | `CITY-WORLD-R119.5` (the cause and darkened parcels store). | n/a: the table reads no dependency. | n/a: the table is static data and holds no state. | n/a: each entry resolves whole or is absent. | n/a: the table is pure data and returns the same entry. | n/a: the table reads no clock and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the table is static data and holds no stored state. |
| `CITY-WORLD-R119.6` | `CITY-WORLD-R119.6` (a placed light defaults to led). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.7` | `CITY-WORLD-R119.7` (lights turn off during the outage). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.8` | `CITY-WORLD-R119.8` (rivers have segments and lakes have radius). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.9` | `CITY-WORLD-R119.9` (water moves along the segments). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.10` | `CITY-WORLD-R119.10` (a boat forms for a water target). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.11` | `CITY-WORLD-R119.11` (a point inside a lake reports water). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.12` | `CITY-WORLD-R119.12` (a placed drain holds capacity and rate). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.13` | `CITY-WORLD-R119.13` (a full drain loses water each tick). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.14` | `CITY-WORLD-R119.14` (full drains produce a flood area). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.15` | `CITY-WORLD-R119.15` (the 201st drain refuses). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.16` | `CITY-WORLD-R119.16` (a placed park keeps name and area). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.17` | `CITY-WORLD-R119.17` (a bench joins the park). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.18` | `CITY-WORLD-R119.18` (an activity runs at a free spot). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.19` | `CITY-WORLD-R119.19` (a visitor spawns with a role). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.20` | `CITY-WORLD-R119.20` (a zone stands on road edges with vehicles). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.21` | `CITY-WORLD-R119.21` (a zone progresses over time). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.22` | `CITY-WORLD-R119.22` (an active zone closes its edge). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.23` | `CITY-WORLD-R119.23` (at 100% the edge reopens). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R119.24` | n/a: the wiring reads the events and accepts no input shape. | `CITY-WORLD-R119.24` (one step ticks the six managers in order). | n/a: the wiring runs inside one tick and holds no shared state. | n/a: one event moves one citizen per tick. | n/a: the wiring is a pass-through of the same events. | n/a: the wiring applies within one tick and sets no limit. | n/a: the wiring holds no data access and grants nothing. | n/a: the wiring holds no stored state. |
| `CITY-WORLD-R119.25` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R119.25` (blackout, flood and construction all react). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R120.1` | `CITY-WORLD-R120.1` (a new wallet holds 500 and never goes negative). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.2` | `CITY-WORLD-R120.2` (one entry logs and failures change nothing). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.3` | `CITY-WORLD-R120.3` (a deposit leaves 300 wallet and 200 account). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.4` | `CITY-WORLD-R120.4` (above the limit refuses with a reason). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.5` | `CITY-WORLD-R120.5` (1000 at 2% owes 1020.1 after 2 days). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.6` | `CITY-WORLD-R120.6` (a residential parcel refuses the shop). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.7` | `CITY-WORLD-R120.7` (a sale pays 60% and restock refills). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.8` | `CITY-WORLD-R120.8` (a bid below +5% refuses and the timer ends). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.9` | `CITY-WORLD-R120.9` (the seller is paid 95% once). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.10` | `CITY-WORLD-R120.10` (an undiscovered shop stays off the map). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.11` | `CITY-WORLD-R120.11` (restricted items cost 150% and add wanted). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.12` | `CITY-WORLD-R120.12` (daily change stays within 3% and arrows show). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.13` | `CITY-WORLD-R120.13` (10000 rolls give 25% and 75% within 2%). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.14` | `CITY-WORLD-R120.14` (a second claim refuses and daily applies once). | n/a: the step reads the sim state and no other dependency. | n/a: the step runs on the simulation thread and holds no shared state. | n/a: one tick commits one step and holds no partial state. | n/a: the step is deterministic over the same state. | n/a: the step sets no limit and reads no clock of its own. | n/a: the step holds no data access and grants nothing. | n/a: the step holds no stored state. |
| `CITY-WORLD-R120.15` | `CITY-WORLD-R120.15` (wallet, bank, assets and loans net to 900). | n/a: pure math reads no dependency. | n/a: pure functions hold no shared state. | n/a: pure functions hold no state to leave half-done. | n/a: pure functions return the same values for the same input. | n/a: the math runs on a fixed input set and sets no limit. | n/a: the module holds no data access and grants nothing. | n/a: the module holds no stored state. |
| `CITY-WORLD-R120.16` | n/a: the wiring reads the events and accepts no input shape. | `CITY-WORLD-R120.16` (interest, auction, prices and restock run once). | n/a: the wiring runs inside one tick and holds no shared state. | n/a: one event moves one citizen per tick. | n/a: the wiring is a pass-through of the same events. | n/a: the wiring applies within one tick and sets no limit. | n/a: the wiring holds no data access and grants nothing. | n/a: the wiring holds no stored state. |
| `CITY-WORLD-R120.17` | n/a: the suite runs the page and accepts no input shape. | n/a: the suite mounts the demo at the seeded state. | n/a: the suite runs one page in one browser session. | n/a: a failed assertion fails the suite and the run stops. | n/a: the suite reruns the same seed and page. | `CITY-WORLD-R120.17` (the ledger balances after each action). | n/a: the suite reads the page and grants nothing. | n/a: the suite holds no stored state. |
| `CITY-WORLD-R121` | `CITY-WORLD-R121` (a malformed envelope field refuses the render at the venue read). | `CITY-WORLD-R121` (the venue read takes the served envelope; without the served operations the engine renders nothing, never a partial venue). | n/a: the venue read is a pure read of the served envelope on the render path and holds no shared state. | n/a: the venue read renders the whole envelope or nothing. | n/a: the venue read is a pure read; a rerun reads the same envelope. | n/a: the venue read sets no limit and reads no clock of its own. | n/a: the host reads through the served operations, which carry the caller's tenant and principal. | n/a: the venue read is a new member of the source layer; a rollback removes it and the land-plan view with it. |
| `CITY-WORLD-R122` | `CITY-WORLD-R122` (Illegal transitions reject). | `CITY-WORLD-R122` (No kit uses procedural geometry). | `CITY-WORLD-R122` (Governor rejects concurrent player builds). | `CITY-WORLD-R122` (Failed spending preserves the prior claim). | `CITY-WORLD-R122` (Duplicate works refuse). | `CITY-WORLD-R122` (Full lots refuse). | n/a: local play grants no platform authority. | `CITY-WORLD-R122` (Version one preserves its parcels). |
| `CITY-WORLD-R123` | `CITY-WORLD-R123` (guarded inputs). | n/a: local preview. | n/a: serial events. | n/a: no write. | `CITY-WORLD-R123` (seed replay). | `CITY-WORLD-R123` (bounded inputs). | n/a: no platform access. | n/a: no migration. |
| `CITY-WORLD-R124` | `CITY-WORLD-R124` (guarded inputs). | n/a: local preview. | n/a: serial events. | n/a: no write. | `CITY-WORLD-R124` (seed replay). | `CITY-WORLD-R124` (bounded inputs). | n/a: no platform access. | n/a: no migration. |
| `CITY-WORLD-R125` | `CITY-WORLD-R125` (invalid events). | `CITY-WORLD-R125` (missing routes or outlets). | `CITY-WORLD-R125` (serial events). | `CITY-WORLD-R125` (stable state). | `CITY-WORLD-R125` (replay). | `CITY-WORLD-R125` (bounded inputs). | n/a: no remote access. | `CITY-WORLD-R125` (restoration). |
| `CITY-WORLD-R126` | `CITY-WORLD-R126` (invalid events). | `CITY-WORLD-R126` (missing routes or outlets). | `CITY-WORLD-R126` (serial events). | `CITY-WORLD-R126` (stable state). | `CITY-WORLD-R126` (replay). | `CITY-WORLD-R126` (bounded inputs). | n/a: no remote access. | `CITY-WORLD-R126` (restoration). |
| `CITY-WORLD-R127` | `CITY-WORLD-R127` (invalid events). | `CITY-WORLD-R127` (missing routes or outlets). | `CITY-WORLD-R127` (serial events). | `CITY-WORLD-R127` (stable state). | `CITY-WORLD-R127` (replay). | `CITY-WORLD-R127` (bounded inputs). | n/a: no remote access. | `CITY-WORLD-R127` (restoration). |
| `CITY-WORLD-R128` | `CITY-WORLD-R128` (invalid events). | `CITY-WORLD-R128` (missing routes or outlets). | `CITY-WORLD-R128` (serial events). | `CITY-WORLD-R128` (stable state). | `CITY-WORLD-R128` (replay). | `CITY-WORLD-R128` (bounded inputs). | n/a: no remote access. | `CITY-WORLD-R128` (restoration). |
| `CITY-WORLD-R129.1` | `CITY-WORLD-R129.1` (refuses `ROAD_GRADE_IMPOSSIBLE`). | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | n/a: a tick commits whole or not at all. | n/a: the same state and seed give the same result. | n/a: the row states its own caps and a cap drops work, never state. | n/a: the step grants nothing; the edit admission row judges every change. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R129.2` | `CITY-WORLD-R129.2` (refuses `EDIT_NOT_PERMITTED`). | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | `CITY-WORLD-R129.2` (a failed entry revokes the entries of the same road). | n/a: the same state and seed give the same result. | n/a: the row states its own caps and a cap drops work, never state. | n/a: the planet spec covers it, admission judges each entry. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R129.3` | `CITY-WORLD-R129.3` (refuses `ROAD_SPAN_TOO_WIDE`). | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | n/a: a tick commits whole or not at all. | n/a: the same state and seed give the same result. | n/a: the row states its own caps and a cap drops work, never state. | n/a: the step grants nothing; the edit admission row judges every change. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R129.4` | `CITY-WORLD-R129.4` (refuses `ROAD_TUNNEL_UNSTABLE`). | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | n/a: a tick commits whole or not at all. | n/a: the same state and seed give the same result. | n/a: the row states its own caps and a cap drops work, never state. | n/a: the step grants nothing; the edit admission row judges every change. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R129.5` | n/a: the call sites pass typed state. | n/a: every callee is a row in the dependency clause. | n/a: the calls run in one fixed order. | n/a: a failed callee refuses in its own row. | n/a: a second call reads the same state. | n/a: each callee states its own limit. | n/a: wiring grants nothing. | n/a: wiring stores nothing. |
| `CITY-WORLD-R129.6` | n/a: the suite passes fixed inputs. | n/a: the suite builds its own page and seed. | n/a: one run drives one page at a time. | n/a: a failed assertion fails the run. | n/a: a rerun starts from the same seed. | n/a: the suite bounds its own waits. | n/a: the suite uses the demo source. | n/a: the suite stores nothing. |
| `CITY-WORLD-R130.1` | n/a: the inputs are typed simulation state that the step already validated. | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | n/a: a tick commits whole or not at all. | n/a: the same state and seed give the same result. | `CITY-WORLD-R130.1` (256 tiles for each tick). | n/a: the step grants nothing; the edit admission row judges every change. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R130.2` | `CITY-WORLD-R130.2` (refuses `TILE_STATE_ILLEGAL`). | n/a: the step reads simulation state only. | n/a: one fixed tick on the simulation thread owns the state. | n/a: a tick commits whole or not at all. | n/a: the same state and seed give the same result. | n/a: the row states its own caps and a cap drops work, never state. | n/a: the step grants nothing; the edit admission row judges every change. | n/a: the state is rebuilt from the recipe version and the log. |
| `CITY-WORLD-R130.3` | n/a: the call sites pass typed state. | n/a: every callee is a row in the dependency clause. | n/a: the calls run in one fixed order. | n/a: a failed callee refuses in its own row. | n/a: a second call reads the same state. | n/a: each callee states its own limit. | n/a: wiring grants nothing. | n/a: wiring stores nothing. |
| `CITY-WORLD-R130.4` | n/a: the suite passes fixed inputs. | n/a: the suite builds its own page and seed. | n/a: one run drives one page at a time. | n/a: a failed assertion fails the run. | n/a: a rerun starts from the same seed. | n/a: the suite bounds its own waits. | n/a: the suite uses the demo source. | n/a: the suite stores nothing. |
| `CITY-WORLD-R131` | n/a: the inputs are typed records that the generator already validated. | n/a: the function reads the seed and the survey only. | n/a: one worker owns one region. | n/a: a region commits whole or not at all. | n/a: the same seed gives the same result. | n/a: the row states its own counts and caps. | n/a: generation grants nothing. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R132` | n/a: the inputs are typed records that the generator already validated. | n/a: the function reads the seed and the survey only. | n/a: one worker owns one region. | n/a: a region commits whole or not at all. | n/a: the same seed gives the same result. | n/a: the row states its own counts and caps. | n/a: generation grants nothing. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R133` | `CITY-WORLD-R133` (refuses `SITE_TOO_STEEP`). | n/a: the survey exists before a claim. | n/a: one claim generates in one worker. | n/a: a city commits whole or not at all. | n/a: the same seed gives the same city. | n/a: the claim bounds the work. | n/a: the claim row grants the land. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R134` | n/a: the inputs are typed records that the generator already validated. | n/a: the function reads the seed and the survey only. | n/a: one worker owns one region. | n/a: a region commits whole or not at all. | n/a: the same seed gives the same result. | n/a: the row states its own counts and caps. | n/a: generation grants nothing. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R135` | n/a: the suite passes fixed inputs. | n/a: the suite builds its own page and seed. | n/a: one run drives one page at a time. | n/a: a failed assertion fails the run. | n/a: a rerun starts from the same seed. | n/a: the suite bounds its own waits. | n/a: the suite uses its own source. | n/a: the suite stores nothing. |
| `CITY-WORLD-R136` | n/a: the inputs are typed records that the generator already validated. | n/a: the function reads the seed and the survey only. | n/a: one worker owns one region. | n/a: a region commits whole or not at all. | n/a: the same seed gives the same result. | n/a: the row states its own counts and caps. | n/a: generation grants nothing. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R137` | `CITY-WORLD-R137` (an empty roster gives the core projects only). | n/a: the source row reports an absent source. | n/a: one worker owns the plan. | n/a: the plan commits whole or not at all. | n/a: the same roster and seed give the same plan. | n/a: the roster bounds the work. | n/a: the source returns only what the caller may read. | `CITY-WORLD-R137` (a later entry moves no earlier one). |
| `CITY-WORLD-R138` | n/a: the suite passes fixed inputs. | n/a: the suite builds its own page and seed. | n/a: one run drives one page at a time. | n/a: a failed assertion fails the run. | n/a: a rerun starts from the same seed. | n/a: the suite bounds its own waits. | n/a: the suite uses its own source. | n/a: the suite stores nothing. |
| `CITY-WORLD-R129.7` | n/a: the inputs are typed records that the generator already validated. | n/a: the function reads the seed and the survey only. | n/a: one worker owns one region. | n/a: a region commits whole or not at all. | n/a: the same seed gives the same result. | n/a: the row states its own counts and caps. | n/a: generation grants nothing. | n/a: the recipe version of the world fixes the result. |
| `CITY-WORLD-R139` | `CITY-WORLD-R139` (an empty list gives no landmark). | n/a: the source row reports an absent source. | n/a: one worker owns the plan. | n/a: the plan commits whole or not at all. | n/a: the same roster and seed give the same plan. | n/a: the roster bounds the work. | n/a: the source returns only what the caller may read. | `CITY-WORLD-R139` (a later entry moves no earlier one). |
| `CITY-WORLD-R140` | n/a: the suite reads the source tree. | n/a: the suite reads no dependency. | n/a: the suite holds no shared state. | n/a: a failed assertion fails the run. | n/a: a rerun reads the same tree. | n/a: the suite bounds its own waits. | n/a: the tree grants nothing. | `CITY-WORLD-R140` (no test file lies outside the suite). |
