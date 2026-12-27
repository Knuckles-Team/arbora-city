# CITY-KIT — The asset kit: one style, headless build, gates and families

[The asset recipe and landmark briefs](../../docs/vision-reconciliation.md#streets-assets-and-progression) define the initial playing-scale assets. Preserve the existing family identifiers and authoring scripts while adding exterior, entrance and room metadata.

Owner: arbora-city. Cross-repo IDs: `CONN-BLENDER-CONNECTOR-CONTENT-R008` (the review functionality).
Public provenance: this specification. All required detail is below.

## Delivery mapping

Component: Arbora City asset kit
Part: city.assets — Asset kit
Depends-on: CONN-BLENDER-CONNECTOR-CONTENT-R008

## Outcome

Every 3D asset comes from a script in this repository, built headless with a pinned Blender, in one palette with soft bevels, inside budget, validated and compared with golden renders. No GLB is committed. The release carries the kit.

## User Scenarios & Testing

### User Story 1 - A maintainer rebuilds the whole kit with one command (Priority: P1)

A maintainer changes the style or a stage script and rebuilds every family on a clean machine.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** they run `pnpm run kit:build`, **Then** every family builds with the pinned Blender and the report state is `Passed`.
2. **Given** two builds of one commit, **When** their files are compared, **Then** every byte is equal.

### User Story 2 - The gates stop a bad asset (Priority: P1)

A reviewer needs a broken or over-budget asset to fail before release.

**Acceptance Scenarios**:

1. **Given** a family over its LOD0 budget, **When** `kit:validate` runs, **Then** it fails naming the family and count.
2. **Given** a 2% change in a golden render without approval, **When** `kit:validate` runs, **Then** it fails naming the family and camera.

### User Story 3 - A reviewer inspects a family in a live Blender (Priority: P3)

A person checks a family by eye through the platform, never through a direct socket.

**Acceptance Scenarios**:

1. **Given** a reviewer with Arbora access, **When** they load the review skill, **Then** the skill drives the blender connector through `fleet.call`.

### User Story 4 - The ground looks real without a large download (Priority: P2)

A player starts on a phone and walks from a cliff through a wood into a street.

**Acceptance Scenarios**:

1. **Given** a first visit, **When** the scene opens, **Then** the first picture waits for no fine map, and a surface sharpens as the player comes near.
2. **Given** a changed recipe, **When** a maintainer runs the kit build on a host without a GPU, **Then** the same maps come out twice, and a material that is too far from its reference is refused.

### User Story 5 - Assets from a generator or an archive arrive honest (Priority: P2)

A maintainer grows a prop from a prompt, repairs a dirty mesh and imports a CC0 texture set.

**Acceptance Scenarios**:

1. **Given** a committed prompt and a pinned generator, **When** the maintainer runs the generation command, **Then** the GLB carries the generator id, the checkpoint digest, the prompt and the seed, and it passes the budgets and the provenance check.
2. **Given** a dirty or over-budget mesh, **When** the build cleans it, **Then** it comes out watertight and within its budget, and a mesh still over budget fails the build by name.
3. **Given** a committed import manifest, **When** the assets are fetched, **Then** every catalogue row names its author, its source and `CC0-1.0`, and a changed byte fails with `ASSET_HASH_MISMATCH`.

### Edge Cases

- A Blender archive with a wrong SHA-256 stops the build before any family.
- A family missing from `kit/families.json` fails the catalogue test.
- A hand-made GLB fails provenance.
- A generated GLB without the generator extras fails provenance.
- An imported asset whose bytes differ from the manifest fails with `ASSET_HASH_MISMATCH`.

## Requirements

- **FR-001**: One style file sets palette, materials, grid and budgets. Rows: `CITY-KIT-R001`, `CITY-KIT-R002`.
- **FR-002**: Bevels, budgets, LODs and baked AO follow the style. Rows: `CITY-KIT-R003`, `CITY-KIT-R004`, `CITY-KIT-R005`, `CITY-KIT-R006`.
- **FR-003**: The build is headless, pinned, reproducible and carries provenance. Rows: `CITY-KIT-R007`, `CITY-KIT-R008`, `CITY-KIT-R009`.
- **FR-004**: Compression, validation and golden renders gate every GLB. Rows: `CITY-KIT-R010`, `CITY-KIT-R011`, `CITY-KIT-R012`.
- **FR-005**: Interactive review goes through Arbora only. Rows: `CITY-KIT-R013`, `CITY-KIT-R015`.
- **FR-006**: The catalogue covers every family and the engine reads its catalog. Rows: `CITY-KIT-R014`, `CITY-KIT-R016`.
- **FR-007**: Sources made outside the build are pinned by digest, fetched at build and never committed. Rows: `CITY-KIT-R018`.
- **FR-008**: The scene generators' manifest is tracked and verified, and kit suites run against a built kit instead of skipping. Rows: `CITY-KIT-R019`, `CITY-KIT-R020`, `CITY-KIT-R021`.
- **FR-009**: meshoptimizer builds LOD chains and meshlets, a material tool bakes PBR maps, and the catalog effects are particle presets, each verified by `kit:validate`. Rows: `CITY-KIT-R022`, `CITY-KIT-R023`, `CITY-KIT-R025`.
- **FR-010**: Hillside families. Rows: `CITY-KIT-R014.10`.
- **FR-011**: Materials grow from recipes in the build, are measured against a scan and load in two steps. Rows: `CITY-KIT-R026`.
- **FR-012**: Generated, cleaned and imported assets carry their provenance, their budget and their attribution. Rows: `CITY-KIT-R027`, `CITY-KIT-R028`, `CITY-KIT-R029`.

## Success Criteria

- **SC-001**: Two builds of one commit are byte-identical. Rows: `CITY-KIT-R008`.
- **SC-002**: Zero validator errors and zero warnings across the kit. Rows: `CITY-KIT-R011`.
- **SC-003**: Zero GLB files are tracked. Rows: `CITY-KIT-R009`.
- **SC-004**: Every recipe output passes its verifier section, and two bakes of one material graph are byte-identical. Rows: `CITY-KIT-R025`, `CITY-KIT-R023.2`.
- **SC-005**: The small levels of all ground, bark and street materials take at most 1 MiB of the first download. Rows: `CITY-KIT-R026.12`.
- **SC-006**: No GLB enters the kit without its provenance, whether it was built, generated, cleaned or imported. Rows: `CITY-KIT-R007`, `CITY-KIT-R027`.

## Assumptions

- Blender 4.5.3 runs headless on the CI runner.
- The material tool runs under a virtual display with Mesa software rendering on the CI runner and bakes identical bytes with one rasteriser thread; `CITY-KIT-R023.2` proves it.
- The blender connector serves `blender_execute_blender_code` and `blender_look` through Arbora.

## Why a new spec

Overstory's `OVERSTORY-CITY-R024` and `R063` cover provenance and Blender-only hygiene, but the build depends on a hand-driven session and has no shared style, bevel rule, budget table or golden render. This spec owns the kit pipeline; the supersede table maps `R024` and `R063` here.

## Scope and interfaces

Owned: the style, the stage modules, the build driver, the gates, the catalogue, the review skill, the material and effect catalogs, and the LOD and meshlet steps. The noise graphs are owned by `CITY-PLANET-R015`; the kit only runs their verifier. Not owned: the blender connector and its tools.
