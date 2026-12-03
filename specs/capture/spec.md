# CITY-CAPTURE — Photo mode and golden-capture pipeline: reference-quality browser captures for CI regression

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City capture
Depends-on: CITY-RENDER-R001, CITY-RENDER-R003, CITY-WORLD-R048.7, CITY-KIT-R001

## Outcome

The city can capture reference-quality images of every viewport angle and lighting condition, and CI compares those captures against approved goldens to reject regression. A viewer can also stop the city, frame a view and save a personal photo.

## User Scenarios & Testing

### User Story 1 - A viewer saves a personal photo (Priority: P2)

A viewer pauses the city, frames a view and saves it as a PNG.

**Acceptance Scenarios**:

1. **Given** photo mode is active, **When** the viewer presses capture, **Then** a PNG downloads with its long side at most 4096 px.
2. **Given** the city is in simulated mode, **When** the viewer captures, **Then** the `DEMO` badge is burned into the capture.

### User Story 2 - CI captures golden reference images (Priority: P1)

CI captures reference-quality images at every reference camera, at noon and midnight, and compares them against approved goldens.

**Acceptance Scenarios**:

1. **Given** a reference camera configuration, **When** CI mounts the city at seed 42, **Then** a PNG is captured per camera per time and stored in `goldens/`.
2. **Given** approved goldens exist, **When** CI renders a new city, **Then** each golden is compared pixel-by-pixel with a 0.1 threshold, and a diff above that value fails the test.
3. **Given** the city is in simulated mode, **When** CI captures, **Then** the `DEMO` badge is burned in the golden.

### User Story 3 - Golden capture is deterministic (Priority: P1)

Re-running CI with the same seed and code produces identical goldens. A different seed produces different goldens.

**Acceptance Scenarios**:

1. **Given** seed 42 and city code version X, **When** CI runs twice, **Then** the goldens are byte-identical.
2. **Given** seed 42 vs seed 99, **When** CI runs both, **Then** the goldens differ significantly.

## Requirements

- **FR-001**: Photo mode lets a viewer compose and save a PNG. Rows: `CITY-CAPTURE-R001`, `CITY-RENDER-R003.1`, `CITY-RENDER-R003.2`, `CITY-RENDER-R003.3`.
- **FR-002**: Golden capture automates reference-quality captures at defined viewports. Rows: `CITY-CAPTURE-R002`, `CITY-WORLD-R048.7`.
- **FR-003**: Golden compare diffs captures against approved goldens and fails on regression. Rows: `CITY-CAPTURE-R003`.
- **FR-004**: Demo mode goldens include a `DEMO` badge burned in; live mode goldens do not. Rows: `CITY-CAPTURE-R004`.
- **FR-005**: Golden captures are deterministic under the same seed and code version. Rows: `CITY-CAPTURE-R002`.

## Success Criteria

- **SC-001**: Golden captures cover dense core, suburban street, waterfront/canal and skyline at day and night. Rows: `CITY-WORLD-R048.7`.
- **SC-002**: Golden compare rejects diffs above 0.1 threshold. Rows: `CITY-CAPTURE-R003`.
- **SC-003**: Photo mode saves a PNG with long side ≤ 4096 px. Rows: `CITY-CAPTURE-R001`.

## Assumptions

- The CI GPU runner is available for golden capture.
- Golden captures are rendered on a software adapter when a GPU is not available.
- The `goldens/` directory is committed to the repository.

## Why a new spec

`CITY-RENDER-R003` covers a single photo mode feature (press P to save). `CITY-WORLD-R048.7` requires "Approved browser captures cover dense core, suburban street, waterfront/canal and skyline in day/night" for visual evidence. This golden-capture pipeline is the CI test foundation and is a different concern from the viewer-facing photo mode. No spec owns the golden-capture pipeline, the reference camera configuration, the golden compare logic, or the deterministic capture guarantee. This spec owns both the viewer photo mode and the golden-capture system.

## Scope and interfaces

Owned: photo mode (viewer-facing), golden capture (CI-facing), reference camera configuration, golden compare logic, demo badge burning, deterministic capture.
Not owned: the 3D renderer (`CITY-RENDER`), the world seed (`CITY-WORLD`), the asset kit (`CITY-KIT`), the embed page (`CITY-PACKAGE`).
