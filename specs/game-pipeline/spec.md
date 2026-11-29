# GAME-PIPELINE — Build system, CI, distribution, and asset management

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Build Pipeline
Depends-on: [GAME-PLATFORM](../platform/spec.md) R005 (build script).
References: none.

## User Scenarios & Testing

### User Story 1 - The build produces a deployable package (Priority: P1)

The developer runs the build script. The script compiles the source, bundles the assets, and outputs a distributable directory.

**Acceptance Scenarios**:

1. **Given** the source code is written, **When** the build runs, **Then** the output directory contains an index.html and a bundle file.

### Edge Cases

- A request to typescript compilation with a missing or invalid input is refused and leaves the game state unchanged (R001).
- A request to javascript bundling with a missing or invalid input is refused and leaves the game state unchanged (R002).
- A request to asset copying with a missing or invalid input is refused and leaves the game state unchanged (R003).
- A request to index generation with a missing or invalid input is refused and leaves the game state unchanged (R004).

## Requirements

- **FR-001**: The build script compiles the TypeScript source with strict type checking and outputs JavaScript. Rows: `GAME-PIPELINE-R001`.
- **FR-002**: The build script bundles the JavaScript output with a bundler. The output is a single bundle file. Rows: `GAME-PIPELINE-R002`.
- **FR-003**: The build script copies all assets from the assets directory to the output directory. Rows: `GAME-PIPELINE-R003`.
- **FR-004**: The build script generates an index.html that loads the bundle file. The index.html includes the game canvas element. Rows: `GAME-PIPELINE-R004`.
- **FR-005**: The build script produces the output directory at the configured path. The default output path is the dist directory. Rows: `GAME-PIPELINE-R005`.

## Success Criteria

- **SC-001**: The build succeeds with no TypeScript errors. Rows: `GAME-PIPELINE-R001`.
- **SC-002**: The output index.html loads the bundle without JavaScript errors. Rows: `GAME-PIPELINE-R004`.
- **SC-003**: The output directory contains all asset files from the assets directory. Rows: `GAME-PIPELINE-R003`.

## Assumptions

- The build runs on a CI server with Node 20 or later.
- Assets are stored in the src/assets directory.

## Why a new spec

No existing spec owns the build script, the bundler configuration, asset copying, or the CI pipeline. The platform spec owns the build script stub only. This spec owns the full build and distribution pipeline.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: TypeScript compilation, JavaScript bundling, asset copying, index.html generation, and the dist output.
Dependencies: the source code structure is defined by the platform spec. The asset directory is a convention defined here.
Non-goals: automated testing (covered by the test spec), Docker packaging, mobile builds, native client builds.

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PIPELINE-R001 | Section 3 | T-601 |  |
| FR-002 | GAME-PIPELINE-R002 | Section 4 | T-602 |  |
| FR-003 | GAME-PIPELINE-R003 | Section 5 | T-603 |  |
| FR-004 | GAME-PIPELINE-R004 | Section 6 | T-604 |  |
| FR-005 | GAME-PIPELINE-R005 | Section 7 | T-605 |  |
