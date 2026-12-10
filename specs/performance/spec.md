# CITY-PERF — 120 frames per second: batching, streaming and budgets

[The mobile release profile](../../docs/vision-reconciliation.md#release-gates) is the first game release target. The integrated graphics and desktop results below are separate benchmarks.

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City rendering performance
Part: city.engine — City engine

## Outcome

The city holds 120 frames per second on integrated graphics at tier `medium`. Draw calls stay at or under 300, memory does not leak, and CI enforces the budgets.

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

### Edge Cases

- A slow device steps down one tier at most every 10 s.
- A leaked geometry raises `perf.leak`.
- A source that is missing reports `null` and never 0.
- A report over 256 KiB drops the oldest activity buckets and sets `truncated`.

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

## Success Criteria

- **SC-001**: At or under 300 draw calls at each reference camera. Rows: `CITY-PERF-R008`.
- **SC-002**: At or under 16 MB heap growth after a 10-minute soak. Rows: `CITY-PERF-R008`.
- **SC-003**: p50 frame time at or under 8.3 ms on the GPU runner. Rows: `CITY-PERF-R008`.
- **SC-004**: Every pass p50 within 110% of its budget on the GPU runner. Rows: `CITY-PERF-R010.6`.
- **SC-005**: Scene churn returns geometry and texture counts to baseline. Rows: `CITY-PERF-R011.3`.
- **SC-006**: A 20 s run reports 10 activity events and a frame p50 within 1 ms of the HUD value. Rows: `CITY-PERF-R013.6`.

## Assumptions

- A GPU runner with integrated graphics exists for the frame-time check; software WebGL checks counts only.
- Telemetry is opt-in for sending; the engine opens no connection of its own.

## Why a new spec

Overstory's `OVERSTORY-CITY-R028`, `R065` and `R115` set 60 frames per second and per-district draw-call budgets. This spec owns the 120 frames per second target and the techniques that reach it; the supersede table maps those rows here.

## Scope and interfaces

Owned: batching, instancing, chunks, LOD, worker generation, lighting tiers, HUD, budgets and leaks. Not owned: asset triangle budgets (`CITY-KIT-R004`).

Also owned: the telemetry sampler, the activity log and the local report. Not owned: the host sink and any analysis service.
