---
name: arbora-city-kit
skill_type: skill
description: >-
  The arbora-city asset kit: how 3D families are scripted in Blender and built headless, and the
  rules each GLB must meet (style file, module grid and sockets, bevels, triangle budgets, LODs,
  baked ambient occlusion, provenance, meshopt, glTF validation, golden renders), how a person
  reviews a family in a live Blender through Arbora fleet.call and the blender-connector, and how a
  mesh or texture made with the craft-suite connector (ArtCraft, SolidCraft, TextureCraft,
  MaterialCraft) enters a kit family under the same rules. It also holds the authoring recipes for
  materials, terrain noise graphs, effects, and meshopt LODs and meshlets. Use when a row touches
  kit/, a family, the style file, the kit catalog, a material, a noise graph or an effect, or asks
  for a visual review or a generated asset. Do NOT use for
  rendering the kit in the engine (use city-engine-threejs) or for runtime performance budgets
  (use city-performance).
license: MIT
tags: [arbora-city, blender, assets, gltf, kit, materials, vfx, noise]
metadata:
  version: '0.2.0'
---

# Arbora City asset kit

Every 3D object in the city (a house, a car, a road tile, a tree) is a **family**: a Python script
that builds it in Blender, a 3D program. The build runs Blender with no window, exports each family
as a GLB file (binary glTF, the standard 3D format for the web), and checks it against fixed rules.
GLB files are build products: they are never committed (constitution R-IV,
[CITY-KIT-R009](../../specs/kit/requirements.md)).

Read [specs/kit/spec.md](../../specs/kit/spec.md), [specs/kit/requirements.md](../../specs/kit/requirements.md),
[kit/README.md](../../kit/README.md) and [kit/CONVENTIONS.md](../../kit/CONVENTIONS.md) before you
change a family.

## When to use

- A row under [specs/kit](../../specs/kit/requirements.md), or any edit under `kit/`.
- A family looks wrong and a person wants to review it in Blender.
- You want to turn a mesh or texture from the craft-suite apps into a kit family.
- You make a material, a terrain noise graph or a visual effect, or tune LODs and meshlets: follow
  [references/recipes.md](references/recipes.md).

## When NOT to use

- Loading and drawing the kit in the engine: `city-engine-threejs`.
- Frame-time or draw-call budgets: `city-performance`.

## Files

| Path | Role | State |
|---|---|---|
| `kit/kitlib.py` | Shared builders (`box`, `cyl`, `prism`, `join`, `origin_bottom`), palette, export | exists |
| `kit/stage01_roads.py` ... `kit/stage18_fauna.py` | One module per family group, each with a `SPECS` table | exist |
| `kit/CONVENTIONS.md` | Placement and modelling traps learned the hard way | exists |
| `src/kit/families.json`, `src/kit/style.json` | Today's family list and style data | exist |
| `kit/style/style.json`, `kit/style.py` | The one style file and its loader | exists (KIT-R001) |
| `kit/build.py`, `kit/blender.lock.json`, `scripts/kit-build.mjs` | Headless pinned build | exists (KIT-R008) |
| `kit/export.py`, `kit/catalog.py` | `export_family`, `write_catalog` | exists (KIT-R007, R016) |
| `kit/compress.mjs`, `kit/validate.py` | meshopt pass, budgets, validator | exists (KIT-R010, R011) |
| `kit/golden/` | Golden-render cameras and approvals | exists (KIT-R012) |
| `kit/lod.mjs`, `kit/meshlets.mjs` | meshopt LOD chains and meshlet sidecars | exists (KIT-R022) |
| `kit/materials/*.ptex`, `kit/materials/materials.json`, `scripts/kit-materials.mjs` | Material graphs, catalog and bake | exists (KIT-R023) |
| `kit/vfx/*.efkefc`, `kit/vfx/effects.json`, `kit/vfx.mjs` | Effects, catalog and pack step | exists (KIT-R024) |
| `planet-engine/graphs/*.fn2`, `graphs.json` | Terrain noise graphs | exists (PLANET-R015) |
| [references/review-loop.md](references/review-loop.md) | The exact review calls through Arbora | this skill |
| [references/recipes.md](references/recipes.md) | Step-by-step recipes for every authoring tool | this skill |

## Usage

### The rules every family meets, by row

| Topic | What the row fixes | Row |
|---|---|---|
| Style file | One palette, material classes, grid and budgets; no colour defined anywhere else | [CITY-KIT-R001](../../specs/kit/requirements.md) |
| Grid and sockets | Module sizes, and named empties `socket.<kind>.<n>` exported as glTF nodes | [CITY-KIT-R002](../../specs/kit/requirements.md) |
| Bevels | Width and segments per material class, one Bevel modifier per object | [CITY-KIT-R003](../../specs/kit/requirements.md) |
| Triangle budgets | A cap per category and LOD | [CITY-KIT-R004](../../specs/kit/requirements.md) |
| LODs | LOD1 and LOD2 by the meshopt simplifier, node names and switch distances | [CITY-KIT-R005](../../specs/kit/requirements.md), [CITY-KIT-R022](../../specs/kit/requirements.md) |
| Meshlets | Clusters of 64 vertices and 96 triangles for families of 2000 or more triangles | [CITY-KIT-R022](../../specs/kit/requirements.md) |
| Materials | Baked PBR maps from a committed Material Maker graph, encoded as KTX2 | [CITY-KIT-R023](../../specs/kit/requirements.md) |
| Effects | Committed effect-editor files with a particle and draw-call budget | [CITY-KIT-R024](../../specs/kit/requirements.md) |
| Recipe verifiers | One `kit:validate` section per recipe | [CITY-KIT-R025](../../specs/kit/requirements.md) |
| AO bake | Ambient occlusion baked into vertex colour `COLOR_0`; the only images are catalog material maps | [CITY-KIT-R006](../../specs/kit/requirements.md) |
| Provenance | `asset.extras.arboraCity` names the script and style digests | [CITY-KIT-R007](../../specs/kit/requirements.md) |
| Headless build | Pinned Blender, seeded per family, byte-identical output | [CITY-KIT-R008](../../specs/kit/requirements.md) |
| meshopt | Every GLB compressed with `EXT_meshopt_compression` | [CITY-KIT-R010](../../specs/kit/requirements.md) |
| Validator | glTF validator: zero errors, zero warnings | [CITY-KIT-R011](../../specs/kit/requirements.md) |
| Golden renders | Fixed cameras; a changed look fails unless approved | [CITY-KIT-R012](../../specs/kit/requirements.md) |
| Review | Interactive Blender is for review only, through Arbora | [CITY-KIT-R013](../../specs/kit/requirements.md), [CITY-KIT-R015](../../specs/kit/requirements.md) |
| Catalogue | Every family listed with its category; the catalog the engine reads | [CITY-KIT-R014](../../specs/kit/requirements.md), [CITY-KIT-R016](../../specs/kit/requirements.md) |
| Seating | Buildings sit on dry ground on a plinth | [CITY-KIT-R017](../../specs/kit/requirements.md) |

### Build and validate

```bash
pnpm run kit:build       # pinned Blender, headless, every family
pnpm run kit:validate    # budgets, glTF validator, LOD, meshlets, materials, effects, noise graphs, golden renders
pnpm exec vitest run tests/kit
git ls-files '*.glb' '*.gltf'   # must print nothing
```

These scripts are built by [CITY-KIT-R008](../../specs/kit/requirements.md) to
[CITY-KIT-R012](../../specs/kit/requirements.md). `kit:validate` runs the golden and effect browser
suites (`e2e/golden.browser.ts`, `e2e/vfx.browser.ts`) and the noise graph verifier
(`pnpm run planet:graphs:verify`, which needs a host with the Rust toolchain). A family is authored with the
stage modules and `kitlib.py` as [kit/README.md](../../kit/README.md) describes.

### Write or change a family

1. Find the family in its stage module's `SPECS` table and in `src/kit/families.json`.
2. Build it from `kitlib` primitives in metres, Z up. Keep the pivot at the bottom centre
   (`origin_bottom`). Vehicles face +Y in Blender, which the exporter turns into glTF forward.
3. Give each part a palette material whose class sets its bevel. Never type a colour.
4. Add sockets: every building needs a `door` socket on the grid.
5. Build headless, then validate. Fix the script until budgets, validator and golden renders pass.
6. If the look changed on purpose, add the new digest to `kit/golden/approved.json` in the same
   change and say why.

### Review a family in a live Blender (through Arbora)

Review is optional and for people only. No build, validation or release step opens a Blender
session ([CITY-KIT-R013](../../specs/kit/requirements.md)). The review goes through Arbora: the
intent tool `act` with op `fleet.call`, server `blender-connector`, and the tools
`blender_execute_blender_code` (run Python in the live session) and `blender_look` (one image of
the viewport). The full call sequence, with arguments, is in
[references/review-loop.md](references/review-loop.md).

The blender-connector has its own skills; load them by name for detail: `blender` (the router),
`blender-inspect-scene` (facts and counts), `blender-review-viewport` (images),
`blender-build-scene` (Python edits) and `blender-session-controls` (telemetry off).

### Bring a craft-suite asset into a family

The craft-suite connector (server `craft-suite-api`, reached through Arbora `fleet.call` like the
blender-connector) drives several creative apps. Its skills, by name:

- `artcraft-starter`: browse the ArtCraft mesh, image and splat model catalogues. It lists what
  exists; this connector does not run generation jobs.
- `solidcraft`, `solidcraft-product-model`: parametric solids; measure, then export STL or STEP.
  SolidCraft works in millimetres.
- `texturecraft`, `texturecraft-texture-product`: paint and bake textures on a mesh; export the
  mesh as GLB, or the textures.
- `materialcraft`, `materialcraft-product-material`: node materials; export base colour and other
  outputs.

A craft output is a **source** for a family, never a kit file. It enters the kit only through a
stage module and the same build, so every rule above still applies:

1. **Export** the mesh as GLB, STL or OBJ, or the texture as PNG, from the craft app. Upload it to
   the `kit-sources` release and list it with its digest in `kit/sources.json`; the build fetches
   it into `build/sources/` and the stage module reads it with `source_path(id)`. Never commit it
   ([CITY-KIT-R018](../../specs/kit/requirements.md)).
2. **Import it inside the stage module's `build`** with Blender's importer, never by copying a GLB
   into the kit (provenance refuses outside GLBs, [CITY-KIT-R007](../../specs/kit/requirements.md)).
3. **Normalise**: scale to metres (SolidCraft millimetres times 0.001), Z up in Blender, pivot at
   the bottom centre with `origin_bottom`, vehicles facing +Y. Apply all transforms.
4. **Restyle**: replace every imported material with palette materials by class
   ([CITY-KIT-R001](../../specs/kit/requirements.md)). A craft texture never ships: the only images
   in the kit are catalog material maps ([CITY-KIT-R006](../../specs/kit/requirements.md)). Use a
   texture only to choose swatches, bake its colour into the vertex colours, or rebuild the look as a
   material graph (recipe 1 of [references/recipes.md](references/recipes.md)).
5. **Fit the grid**: snap the footprint to the module grid and add the sockets
   ([CITY-KIT-R002](../../specs/kit/requirements.md)).
6. **Build, then gate**: bevel, LODs, AO bake, export with provenance, meshopt, validator, budget
   check and golden renders, exactly as for a scripted family.
7. **Review** the result in Blender through the review loop if a person wants to see it.

## Rules that must not be broken

- Never commit a GLB, glTF, golden PNG or build folder (constitution R-IV,
  [CITY-KIT-R009](../../specs/kit/requirements.md)).
- No colour literal outside the style file ([CITY-KIT-R001](../../specs/kit/requirements.md)).
- No build, validation or release step opens a socket or an add-on
  ([CITY-KIT-R008](../../specs/kit/requirements.md), [CITY-KIT-R013](../../specs/kit/requirements.md)).
- Review goes through Arbora `fleet.call` to `blender-connector` only; never a direct Blender
  server configured in your own tools ([CITY-KIT-R015](../../specs/kit/requirements.md)).
- No GLB enters the kit from outside the build, including craft-suite exports
  ([CITY-KIT-R007](../../specs/kit/requirements.md)).
- Every family stays within its category budget at every LOD
  ([CITY-KIT-R004](../../specs/kit/requirements.md)); fix the mesh, never the cap.
- Each stage seeds its randomness from the family id, so two builds are byte-identical
  ([CITY-KIT-R008](../../specs/kit/requirements.md)).

## Examples

Adding a third variant of a fast-food building:

1. Read [CITY-KIT-R014.3](../../specs/kit/requirements.md); it lists `building.fast-food` with its
   variant count and category.
2. In the stage module that owns it, add a builder that joins `kitlib` boxes for the body, a
   canopy and a sign, each with a palette material of the right class.
3. Add a `door` socket on the front face, on the grid, and a `sign` socket above it.
4. Run `pnpm run kit:build` and `pnpm run kit:validate`. The report says LOD0 is over the
   `building-small` budget. Remove hidden faces under the canopy and lower the sign's segment
   count; rebuild until it passes.
5. Review it: follow [references/review-loop.md](references/review-loop.md) to build only this
   family in a live Blender and look at it from the front and street views.
6. Commit the stage module change only. No GLB.

## Common mistakes

- Placing a cylinder by its centre when `kitlib` places it by its bottom face. Read
  [kit/CONVENTIONS.md](../../kit/CONVENTIONS.md).
- Boolean cutters that end exactly on a face. They leave a stray cap; overshoot every face.
- Importing a craft mesh in millimetres. It arrives a thousand times too big.
- Keeping an imported texture. The AO row refuses any image that is not a catalog material map.
- Committing a baked map, a KTX2 file or a packed effect. Commit only the `.ptex`, `.efkefc` or
  `.fn2` source and its catalog entry.
- Using a node-editor node that `planet-engine` does not evaluate. The build refuses it; check the
  list in [CITY-PLANET-R015.3](../../specs/planet/requirements.md) first.
- Running the review loop on a scene with unsaved work. `blender_execute_blender_code` runs any
  Python; save first.
- Treating a review screenshot as a gate. Only the build and validation gate a family.

## Stop and ask when

- A family cannot meet its budget without losing its shape.
- The blender-connector answers `CONNECTOR_UNAVAILABLE` or `SCOPE_REQUIRED`: review stops, nothing
  is written.
- A golden render changed and you did not mean it to.
- A recipe step needs a script that its row marks as planned. Report the row instead of writing
  the script outside its own change.
