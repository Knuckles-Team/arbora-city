# CITY-CAPTURE — Golden capture pipeline: reference-quality browser captures for CI regression

Owner: arbora-city. Cross-repo IDs: none outside this repository.
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City capture
Part: city.assets — Asset kit
Depends-on: CITY-RENDER-R001, CITY-RENDER-R003.2, CITY-WORLD-R048.7, CITY-KIT-R001

## Outcome

The city captures reference-quality images of fixed cameras at noon and midnight. CI compares each capture with an approved luminance grid and rejects regression. No golden image is committed. The viewer photo mode belongs to `CITY-RENDER-R003`; its capture path also burns the badge.

## User Scenarios & Testing

### User Story 1 - CI captures reference images (Priority: P1)

CI captures four reference cameras at noon and midnight and compares each capture with its approved luminance grid.

**Acceptance Scenarios**:

1. **Given** `e2e/cameras.json`, **When** CI mounts the city at seed 42, **Then** 8 PNG files are written to `build/captures/`.
2. **Given** `e2e/goldens/approved.json`, **When** CI compares a new capture, **Then** it fails when the mean cell difference is above 25.5 or any cell differs by more than 96.
3. **Given** a failed or passed compare, **When** the CI job ends, **Then** the capture PNGs are uploaded as the artifact `golden-captures`.
4. **Given** the city is in simulated mode, **When** CI captures, **Then** the `DEMO` badge is burned into each capture.

### User Story 2 - Capture is deterministic (Priority: P1)

Re-running CI with the same seed and code produces identical captures. A different seed produces different captures.

**Acceptance Scenarios**:

1. **Given** seed 42 and one code version, **When** CI runs twice, **Then** the PNG digests are equal.
2. **Given** seed 42 and seed 99, **When** CI runs both, **Then** at least one grid differs from the seed-42 run's by a mean above 2.55.

### Edge Cases

- A golden with no approved entry fails the compare.
- A mean of exactly 25.5 and a max of exactly 96 pass.
- `--regenerate` rewrites only `e2e/goldens/approved.json`.
- A live capture carries no badge.

## Requirements

- **FR-001**: Golden capture writes one PNG per reference camera and time. Rows: `CITY-CAPTURE-R002`, `CITY-CAPTURE-R002.1`, `CITY-CAPTURE-R002.2`, `CITY-CAPTURE-R002.5`, `CITY-CAPTURE-R002.6`.
- **FR-002**: Golden compare checks each capture against an approved luminance grid and fails on regression. Rows: `CITY-CAPTURE-R003`, `CITY-CAPTURE-R003.1`, `CITY-CAPTURE-R003.2`, `CITY-CAPTURE-R003.3`, `CITY-CAPTURE-R003.4`, `CITY-CAPTURE-R003.5`, `CITY-CAPTURE-R003.6`.
- **FR-003**: A simulated capture, from golden capture or photo mode, carries a `DEMO` badge; a live capture does not. Rows: `CITY-CAPTURE-R004`, `CITY-CAPTURE-R004.1`, `CITY-CAPTURE-R004.2`, `CITY-CAPTURE-R004.3`, `CITY-CAPTURE-R004.4`.
- **FR-004**: Capture is deterministic under the same seed and code version. Rows: `CITY-CAPTURE-R002.3`, `CITY-CAPTURE-R002.4`.

## Success Criteria

- **SC-001**: Eight captures cover dense core, suburban street, waterfront canal and skyline at noon and midnight. Rows: `CITY-CAPTURE-R002.1`, `CITY-CAPTURE-R002.2`.
- **SC-002**: The compare rejects a mean difference above 25.5 and a cell difference above 96. Rows: `CITY-CAPTURE-R003.2`.
- **SC-003**: Two runs at seed 42 give equal digests. Rows: `CITY-CAPTURE-R002.4`.

## Assumptions

- The CI GPU runner is available for capture.
- A software adapter renders the capture when no GPU is available.
- No golden image is committed, because constitution rule R-IV forbids committed generated assets.
- Only `e2e/goldens/approved.json` is tracked; the capture PNGs are CI artifacts.
- `CITY-RENDER-R003.2` is the photo capture path; this spec adds only the badge to it.

## Why a new spec

`CITY-RENDER-R003` owns the viewer photo mode and its PNG save. `CITY-WORLD-R048.7` requires approved browser captures as visual evidence. No spec owns the capture pipeline, the reference camera file, the luminance-grid compare or the deterministic capture guarantee. This spec owns them. It does not own photo mode.

## Scope and interfaces

Owned: golden capture, reference cameras, luminance grid, golden compare, badge burning. Not owned: viewer photo mode (`CITY-RENDER-R003`), the 3D renderer (`CITY-RENDER`), the world seed (`CITY-WORLD`), the asset kit (`CITY-KIT`), the embed page (`CITY-PACKAGE`).
