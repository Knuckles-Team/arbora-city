# Arbora City

A browser city-builder that renders the Knuckles-Team governed agent platform
as a living low-poly city:

- every **AI agent** and **human operator** is a walking low-poly character;
- every **core platform component** (seven of them) is a landmark building
  with a nameplate and internal locations (rooms);
- every **ecosystem connector** (twenty-four) is a buildable district building
  — onboarding one constructs it on an empty plot, crane included;
- every visible motion is driven by **typed events** in the platform's
  operation vocabulary (task assign, travel, tool call, tool result, knowledge
  commit, memory compact, connector join, approval).

With no live endpoint configured the city runs a **deterministic simulation**
that emits the identical event vocabulary, and the UI marks the mode as
`SIMULATED`. The city is a view over the platform — never a second source of
truth.

## Quickstart

No build step: static ES modules, Three.js r170 from a CDN import map.

```bash
cd arbora-city
python3 -m http.server 8321        # any static file server works
# open http://127.0.0.1:8321
```

URL parameters:

| Param | Meaning |
|---|---|
| `?speed=0\|1\|2\|4` | Initial speed (pause, 1×, 2×, 4×); the UI speed buttons sync with it |
| `?live=1` | Opt into live mode (phase 1 — requires the workspace host to serve `/city/stream`) |

WebGL-capable browsers get the 3D city; anything else falls back to a 2D
schematic of the same city graph, same characters, same events
(ACITY-R017).

## What you can do

- **Dispatch** — a human operator assigns a task to an idle agent; watch the
  full lifecycle chain (assign → travel → tool call → result → knowledge
  commit → idle) stream through the activity feed.
- **Onboard** — pick any of the twenty-four catalog connectors. Construction
  streams on an empty plot with milestone events every 25 %, the building
  completes with a nameplate and rooms, and agents start visiting its tools.
- **Inspect** — click a character or a building: the camera focuses, the
  selection highlights, and the inspector shows kind, state, current task,
  context budget, mood, and recent events (plus the building's rooms).
- **Time** — pause / 1× / 2× / 4×. One in-game day is ten real minutes at 1×;
  at night agents go home, windows light up, and no new tasks are assigned.

## Architecture

```
index.html
├── css/style.css            theme, panels, feed, modal
├── js/ecosystem.js          seed data: 7 core components, 24-connector
│                           catalog, 17-rider roster, live-fleet snapshot
├── js/layout.js             geometry: roads, water, 24 connector plots,
│                           doors, path graph (shared by both renderers)
├── js/assets.js             verified-byte asset cache — each pinned file is
│                           fetched exactly once
├── js/events.js             single typed event bus + vocabulary +
│                           live-bridge hook
├── js/sim.js                world state machine (the only writer of world
│                           state): agents, humans, tasks, context budgets,
│                           approvals, incidents, day/night
├── js/render3d.js           Three.js scene: landmarks, construction,
│                           characters, day/night lighting, selection
├── js/render2d.js           canvas schematic fallback
├── js/ui.js                 top bar, population list, inspector, feed,
│                           dispatch/onboard controls, catalog modal, speed
└── js/main.js               bootstrap: lockfile verify → sim → renderer →
                             animation loop
```

`sim.js` is the only writer of world state; every state change emits a typed
event on the single bus; the renderers and the UI subscribe. The 2D fallback
reuses the identical `layout.js` graph and `sim.js` — it is a view, not a
second system.

**Time model.** The in-game clock runs at a fixed `timeScale` (144×: one
in-game day is ten real minutes at 1×) while character actions — walking,
tool calls, construction, task cadence — are paced in *real* seconds, so
motion reads naturally. The speed control multiplies clock and action timers
together.

**Startup verification.** Every file in `assets.lock.json` is fetched once,
checked against its SHA-256 and byte count, and the verified bytes are reused
by the 3D renderer (`GLTFLoader.parse`) — a pinned asset costs exactly one
request. A fetch or hash failure emits a typed `asset.failed` event after one
retry and renders the placeholder character; the event ring replays startup
state to the UI, so failures are visible in the feed from the first frame.

## Assets & provenance

Eighteen pinned GLBs (17 riders + placeholder marker cube, **528 KB total**)
from the MIT-licensed Hugging Face dataset
[`joshuasundance/throttlebrawl-assets`](https://huggingface.co/datasets/joshuasundance/throttlebrawl-assets),
pinned at commit `cf7ac1f31de6`, with per-file SHA-256 and byte count in
[`assets.lock.json`](assets.lock.json). Full provenance — the HF collection
surveyed, the datasets rejected and why, and the live platform data sources —
is recorded in [`SOURCES.md`](SOURCES.md).

Phase 3 will admit generated facade/sign art from the craft-suite generation
pipeline (268 ArtCraft operations, 62 image-generation) through new lockfile
entries with the same commit/hash/bytes verification.

## Verification

| Harness | Scope | Result |
|---|---|---|
| `node test/verify.mjs` | SC-001…SC-005 under deterministic ticks, live-bridge vocabulary, event hygiene | **21/21 PASS** |
| Headless Chrome over CDP (real time) | 3D boot counts, dispatch → feed, character inspector, onboarding → construction → 7/24, full in-game day at 4×, 2D fallback under `--disable-webgl` | **18/18 PASS** |

Per-requirement and per-success-criterion evidence:
[`specs/arbora-city/checklists/requirements.md`](specs/arbora-city/checklists/requirements.md).

Screenshots from the passing browser run: `screenshots/v3d-boot.png`,
`screenshots/v3d-selected.png`, `screenshots/v3d-construction.png`,
`screenshots/v3d-day2.png` (night: street lamps, lit windows, sleep events),
`screenshots/v2d-fallback.png` (2D schematic).

> Note on tooling: this headless Chrome build's `--virtual-time-budget`
> fast-forward never fires `requestAnimationFrame` (probe: 0 frames, timers
> normal), so browser verification runs in **real time** over CDP — a full
> in-game day at 4× takes ~2.5 real minutes.

## Live bridge & mount contracts

**Phase 1 — live mode.** The workspace FastAPI host (the same one that serves
the operator workspace) proxies the platform event stream
(`runs.events` replay + outbox) to a same-origin `/city/stream` (SSE, one JSON
event per line, same vocabulary; unknown types are counted, never fatal).
Credentials never reach the browser — the host delegates through the gateway
with the operator's verified context. The source is decided once at boot
(`?live=1` opts in) and the active source is shown in the UI badge.

**Phase 2 — mount.** The workspace adds one lazy route `/city` for this app.
Static assets are served under `/city/assets/**` (CDN in phase 4);
`assets.lock.json` travels with them and is verified on load. Route unmount
stops all timers and sockets — no background polling (ACITY-R014).

See [plan.md](specs/arbora-city/plan.md) for the full contract text and the
high-concurrency stack strategy: client-rendered scenes + event push, no
per-user server state, stateless autoscaled pods, CDN-cached assets — one
stateless pod sustains ≥1,000 concurrent viewers at <25 KB/s total.

## Spec-driven trail

- **Constitution** — [`.specify/memory/constitution.md`](.specify/memory/constitution.md)
- **Spec** — requirements `ACITY-R001…R019`, success criteria `SC-001…SC-005`,
  edge cases, data model: [`specs/arbora-city/spec.md`](specs/arbora-city/spec.md)
- **Plan** — architecture, stack strategy, event vocabulary, contracts:
  [`specs/arbora-city/plan.md`](specs/arbora-city/plan.md)
- **Tasks** — `T001…T014`, all complete: [`specs/arbora-city/tasks.md`](specs/arbora-city/tasks.md)
- **Requirements checklist** — per-requirement + per-SC evidence:
  [`specs/arbora-city/checklists/requirements.md`](specs/arbora-city/checklists/requirements.md)

## License

Code: MIT (the Knuckles-Team ecosystem convention). Vendored character assets:
MIT © the throttlebrawl contributors — see [SOURCES.md](SOURCES.md) §1.1.
Three.js: MIT (CDN).
