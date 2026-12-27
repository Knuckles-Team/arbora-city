# CITY-PERF — 120 frames per second: batching, streaming and budgets

[The mobile release profile](../../docs/vision-reconciliation.md#release-gates) is the first game release target. The integrated graphics and desktop results below are separate benchmarks.

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City rendering performance
Part: city.engine — City engine

## Outcome

The city holds 120 frames per second on integrated graphics at tier `medium`. Draw calls stay at or under 300, memory does not leak, and CI enforces the budgets. The planet view holds the same rate on the planet reference GPU host with a share for each system, and every other device class has a stated experience.

## User Scenarios & Testing

### User Story 1 - The city runs smoothly on a laptop (Priority: P1)

A viewer on integrated graphics needs a smooth city to read it.

**Acceptance Scenarios**:

1. **Given** tier `medium` on integrated graphics, **When** they fly across the city, **Then** p50 frame time stays at or under 8.3 ms.

### User Story 2 - Budgets fail the build (Priority: P1)

A maintainer needs regressions caught before merge.

**Acceptance Scenarios**:

1. **Given** a change that adds 50 draw calls at a reference camera above 300, **When** CI runs, **Then** `e2e/perf.browser.ts` fails.

### User Story 3 - A maintainer sees where frame time goes (Priority: P2)

A maintainer opens the HUD to see draw calls, triangles and heap.

**Acceptance Scenarios**:

1. **Given** `?hud=perf`, **When** the city runs, **Then** the HUD shows the sample `getPerf()` returns.

### User Story 4 - A maintainer reads a telemetry report (Priority: P3)

A maintainer asks for the report of a play session and reads frame, memory, latency and activity figures.

**Acceptance Scenarios**:

1. **Given** a 20 s demo run with 10 scripted actions, **When** the maintainer exports the report, **Then** it holds 10 activity events and a frame p50 within 1 ms of the HUD.
2. **Given** a host with no telemetry sink, **When** the session ends, **Then** nothing leaves the device.

### User Story 5 - The planet holds 120 frames per second and says what a device gets (Priority: P1)

A player falls from orbit into a storm over a forest and sees no long frame. A phone user opens the same planet and gets the right next step.

**Acceptance Scenarios**:

1. **Given** the planet reference GPU host at 2560 by 1440 with the upscaler, **When** the reference scene runs, **Then** the frame p95 is at most 8.33 ms.
2. **Given** a fall from 400 km at 10 km/s, **When** the camera reaches 2 m, **Then** no frame lasts longer than 33 ms.
3. **Given** a scene above its share, **When** the governor reacts, **Then** one visible detail steps down and play stays equal for all players.
4. **Given** a phone, **When** the player opens the planet, **Then** a still globe, a plain reason and the button of the app show.

### User Story 6 - An overrun is recorded, never hidden (Priority: P2)

A maintainer reads the bench record of a scene that ran above its share.

**Acceptance Scenarios**:

1. **Given** a scene over its share, **When** the run ends, **Then** the record holds the measured p95, the share and the governor steps, and the number is not softened.
2. **Given** a scene under its share, **When** the run ends, **Then** the record holds no overrun and the report reads the record.

### Edge Cases

- A slow device steps down one tier at most every 10 s.
- A leaked geometry raises `perf.leak`.
- A source that is missing reports `null` and never 0.
- A report over 256 KiB drops the oldest activity buckets and sets `truncated`.
- The GPU timer is coarse or absent: the bench refuses pass times, and the governor uses the frame interval. Rows: `CITY-PERF-R019.2`, `CITY-PERF-R019.5`.
- A device refuses an allocation: the ground store shrinks in steps, and below 512 MiB the class falls. Rows: `CITY-PERF-R019.6`.
- The GPU runner is busy: the run ends as not measured and never as a pass. Rows: `CITY-PERF-R019.9`.

## Requirements

- **FR-001**: Static pieces batch per material set and repeats instance. Rows: `CITY-PERF-R001`, `CITY-PERF-R002`.
- **FR-002**: Chunks stream with tier radii and LOD distances. Rows: `CITY-PERF-R003`, `CITY-PERF-R004`.
- **FR-003**: World generation runs in a worker; lighting is baked with tiers. Rows: `CITY-PERF-R005`, `CITY-PERF-R006`.
- **FR-004**: A HUD, CI budgets and a leak monitor. Rows: `CITY-PERF-R007`, `CITY-PERF-R008`, `CITY-PERF-R009`.
- **FR-005**: Each render pass has a GPU-timed budget, with cascaded shadows and memory budgets per tier. Rows: `CITY-PERF-R010.1`, `CITY-PERF-R010.2`, `CITY-PERF-R010.3`, `CITY-PERF-R010.4`, `CITY-PERF-R010.5`, `CITY-PERF-R010.6`.
- **FR-006**: Debug tooling breaks down passes, captures frames and proves churn leaks nothing. Rows: `CITY-PERF-R011.1`, `CITY-PERF-R011.2`, `CITY-PERF-R011.3`, `CITY-PERF-R011.4`, `CITY-PERF-R011.5`.
- **FR-007**: The city is an 8 km island of seeded terrain, streamed through a worker queue with far impostors. Rows: `CITY-PERF-R012.1`, `CITY-PERF-R012.2`, `CITY-PERF-R012.3`, `CITY-PERF-R012.4`, `CITY-PERF-R012.5`, `CITY-PERF-R012.6`.
- **FR-008**: The Debug section shows tick rate, worker lag, the event tail and the selected entity's mapping. Rows: `CITY-PERF-R011.6`, `CITY-PERF-R011.7`.
- **FR-009**: Telemetry samples frame, memory, latency and activity, and exports one local report; sending needs a host sink and the player's consent. Rows: `CITY-PERF-R013.1`, `CITY-PERF-R013.2`, `CITY-PERF-R013.3`, `CITY-PERF-R013.4`, `CITY-PERF-R013.5`, `CITY-PERF-R013.6`.
- **FR-010**: The upstream engines carry per-profile budgets that CI gates, and a measured trigger governs the deferred animation runtime. Rows: `CITY-PERF-R014`, `CITY-PERF-R015`.
- **FR-011**: The planet view holds its frame and memory budgets on the planet reference GPU host, measured by one bench command. Rows: `CITY-PERF-R017`, `CITY-PERF-R017.1`, `CITY-PERF-R017.2`, `CITY-PERF-R017.3`, `CITY-PERF-R017.4`.
- **FR-012**: The water family holds its budgets on the planet reference GPU host: the survey and basin-recompute latencies, the transient-simulation pass at the high tier, and the water overhead over a dry frame with the planet frame budgets still holding. Rows: `CITY-PERF-R018`, `CITY-PERF-R018.1`, `CITY-PERF-R018.2`, `CITY-PERF-R018.3`, `CITY-PERF-R018.4`.
- **FR-013**: Every planet system has a share, a stress ceiling, a bench scene and a gate; a governor, a memory table and a class table cover all devices. Rows: `CITY-PERF-R019.1`–`CITY-PERF-R019.11`.
- **FR-014**: The laptop class holds 60 frames per second on a planet and reports its number. Rows: `CITY-PERF-R019.12`.
- **FR-015**: A budget the engine overruns is recorded with its measured number and reported, never hidden. Rows: `CITY-PERF-R021`.

## Success Criteria

- **SC-001**: At or under 300 draw calls at each reference camera. Rows: `CITY-PERF-R008`.
- **SC-002**: At or under 16 MB heap growth after a 10-minute soak. Rows: `CITY-PERF-R008`.
- **SC-003**: p50 frame time at or under 8.3 ms on the GPU runner. Rows: `CITY-PERF-R008`.
- **SC-004**: Every pass p50 within 110% of its budget on the GPU runner. Rows: `CITY-PERF-R010.6`.
- **SC-005**: Scene churn returns geometry and texture counts to baseline. Rows: `CITY-PERF-R011.3`.
- **SC-006**: A 20 s run reports 10 activity events and a frame p50 within 1 ms of the HUD value. Rows: `CITY-PERF-R013.6`.
- **SC-007**: The cold survey finishes within 2000 ms p95, a local edit recomputes its basins within 50 ms p95 and a 1 km brush within 5000 ms p95, the transient simulation pass holds 4 ms p95 at the high tier, and the water costs at most 2 ms p95 over the same dry frame while the planet frame budgets still hold. Rows: `CITY-PERF-R018.2`, `CITY-PERF-R018.3`, `CITY-PERF-R018.4`.
- **SC-008**: The reference scene holds 8.33 ms p95 at 1440 output lines and 16.67 ms at 2160 on the planet reference GPU host. Rows: `CITY-PERF-R017.2`, `CITY-PERF-R017.3`.
- **SC-009**: A fall from orbit has no frame longer than 33 ms. Rows: `CITY-PERF-R019.3`.
- **SC-010**: All GPU memory of the planet view stays within 3200 MiB on `desktop` and 1536 MiB on `laptop`. Rows: `CITY-PERF-R017.4`, `CITY-PERF-R019.6`.
- **SC-011**: Every device opens a planet page with a working next step. Rows: `CITY-PERF-R019.7`.
- **SC-012**: Every overrun the engine takes is visible in `build/bench/CITY-PERF-R021.json` and in the report. Rows: `CITY-PERF-R021`.

## Assumptions

- A GPU runner with integrated graphics exists for the frame-time check; software WebGL checks counts only.
- Telemetry is opt-in for sending; the engine opens no connection of its own.

## Why a new spec

Overstory's `OVERSTORY-CITY-R028`, `R065` and `R115` set 60 frames per second and per-district draw-call budgets. This spec owns the 120 frames per second target and the techniques that reach it; the supersede table maps those rows here.

## Scope and interfaces

Owned: batching, instancing, chunks, LOD, worker generation, lighting tiers, HUD, budgets and leaks. Not owned: asset triangle budgets (`CITY-KIT-R004`).

Also owned: the telemetry sampler, the activity log and the local report. Not owned: the host sink and any analysis service.
