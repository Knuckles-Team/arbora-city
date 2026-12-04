# Authoring recipes: materials, noise graphs, effects, LODs and meshlets

Each recipe turns a person's work in an upstream tool into a committed **source file**. The kit build
turns that source into an artifact, and `pnpm run kit:validate` checks it with one verifier section
([CITY-KIT-R025](../../../specs/kit/requirements.md)). You commit only the source. Every build
product stays out of Git (constitution R-IV).

The tools and their tiers are in the upstream table of [AGENTS.md](../../../AGENTS.md) and in
constitution R-XIII. Scripts marked *planned* are named by the row in brackets and do not exist yet;
until they land, stop at the step that needs them and report the row.

| Recipe | Tool | You commit | Verifier section | Rows |
|---|---|---|---|---|
| 1. Material | Material Maker 1.8 | `kit/materials/<id>.ptex`, `kit/materials/materials.json` | `materials` | [CITY-KIT-R023](../../../specs/kit/requirements.md) |
| 2. Terrain noise graph | FastNoise2 1.1.1 node editor | `planet-engine/graphs/<id>.fn2`, `planet-engine/graphs/graphs.json` | `noiseGraphs` | [CITY-PLANET-R015](../../../specs/planet/requirements.md) |
| 3. Effect | Effekseer 1.80.8 editor | `kit/vfx/<id>.efkefc`, `kit/vfx/<id>/*.png`, `kit/vfx/effects.json` | `effects` | [CITY-KIT-R024](../../../specs/kit/requirements.md) |
| 4. LOD and meshlets | `meshoptimizer` (npm, in the build) | nothing new; the knobs live in `kit/style/style.json` | `lod`, `meshlets` | [CITY-KIT-R022](../../../specs/kit/requirements.md) |
| 5. Blender family | Blender 4.5.3 | `kit/stage*.py` | `gltf`, `budgets`, `golden` | [SKILL.md](../SKILL.md) |

## 1. Generate a material in Material Maker and bake it into the kit

**Inputs:** a material class from `kit/style/style.json` (`masonry`, `wood`, `metal`, `plastic`,
`trim`, `vehicle_body`, `road`), and the family that will use it.
**Outputs:** three maps (`albedo`, `normal`, `orm`) as KTX2 inside each bound GLB, and
`build/kit/materials/maps.lock.json`.

1. Install the pinned tool. Read `url` and `sha256` from `kit/material-maker.lock.json` *(planned,
   CITY-KIT-R023.1)*, download the Linux archive, and check it:

   ```bash
   sha256sum material_maker_1_8_linux.tar.gz   # must equal the sha256 in the lock; unpack, the binary is material_maker.x86_64
   ```

2. Open Material Maker. Build the graph from its procedural nodes. Use no imported photo or texture:
   every pixel must come from nodes (constitution R-VII).
3. On the Material node, set the texture size to the `sizePx` you will register: `512` for props and
   trim, `1024` for building and road surfaces. Connect albedo, roughness, metallic, normal and
   ambient occlusion.
4. Save as `kit/materials/<class>-<name>.ptex`, for example `kit/materials/masonry-brick-red.ptex`.
   The file is JSON text, so review its diff like code.
5. Register it in `kit/materials/materials.json`:

   ```json
   { "id": "masonry-brick-red", "ptex": "masonry-brick-red.ptex", "materialClass": "masonry",
     "sizePx": 1024, "maps": ["albedo", "normal", "orm"] }
   ```

6. Bind it to a family: add `material: 'masonry-brick-red'` to that family's entry in its stage
   module's `SPECS` table.
7. Bake once by hand to see the maps. This is the exact command the build runs:

   ```bash
   LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=1 xvfb-run -a \
     material_maker.x86_64 --export-material --target Godot --size 1024 \
     -o build/kit/materials/raw/masonry-brick-red/ kit/materials/masonry-brick-red.ptex
   ls build/kit/materials/raw/masonry-brick-red/   # *_albedo.png, *_normal.png, *_orm.png
   ```

   The tool writes its three maps and then keeps running; the build waits for the maps to settle and ends
   the tool by its process id, so end it yourself with Ctrl-C when you bake by hand. It needs a display with
   a working Vulkan driver (`xvfb-run -a` with a software or hardware driver, or an existing `DISPLAY`).
   Measured with Material Maker 1.8: on a CPU without AVX under `xvfb-run` with Mesa software Vulkan it
   segfaults before writing a map; on an Intel Iris Xe host under a desktop display two bakes are byte
   identical. The size comes from `--size`, not from the graph.

8. Build and verify:

   ```bash
   pnpm run kit:build      # bakes, encodes KTX2 with the pinned toktx, binds the maps
   pnpm run kit:validate   # section "materials": digests, sizes, material-ball golden render
   ```

9. The first bake has no reference render. Add the new ball digest for this material to
   `kit/golden/approved.json` and say why in the commit.
10. Commit the `.ptex`, `materials.json`, the stage module change and `approved.json`. Never commit a
    PNG or KTX2 file.

**How the kit verifies it:** `MATERIAL_TOOL_DIGEST`, `MATERIAL_EXPORT_INCOMPLETE` and
`MATERIAL_SIZE_MISMATCH` fail the build (CITY-KIT-R023.4). Two bakes must be byte-identical
(CITY-KIT-R023.2). Each map's SHA-256 goes into `maps.lock.json`, and the material ball must match
the previous release or be approved (CITY-KIT-R023.5).

## 2. Design a terrain noise graph and commit it for planet-engine

**Inputs:** a terrain role (`elevation`, `detail`, `cavern` or `moisture`).
**Outputs:** heights from the `terrain-v1` WebAssembly kernel, evaluated in scalar Rust.

The node editor previews with the wide vector instructions of your own machine. The game never runs
that library: `planet-engine` decodes the graph and evaluates it in scalar Rust, because many player
and server CPUs lack AVX2. The verify step proves both give the same terrain.

1. Install the node editor from the FastNoise2 release whose version equals `toolVersion` in
   `planet-engine/graphs/graphs.json` (1.1.1). Another version encodes trees differently.
2. Build the tree only from the supported nodes listed in
   [CITY-PLANET-R015.3](../../../specs/planet/requirements.md). Any other node fails the build with
   `NOISE_GRAPH_UNSUPPORTED`. Keep it under 256 nodes and 32 levels deep.
3. Use the editor's copy-encoded-tree action on the output node. Paste the string into one file:

   ```bash
   printf '%s\n' '<paste the encoded tree here>' > planet-engine/graphs/terrain-elevation.fn2
   sha256sum planet-engine/graphs/terrain-elevation.fn2
   ```

4. Add or update its entry in `planet-engine/graphs/graphs.json` with that `sha256`, the `role`, the
   `frequency` on the unit sphere, `amplitudeM` and `seedOffset`. A changed graph raises the terrain
   recipe version.
5. Build and verify:

   ```bash
   pnpm run planet:build            # decodes every graph; refuses bad digests and nodes
   pnpm run planet:graphs:verify    # reference library vs our evaluator, error <= 1e-4 of range
   pnpm exec vitest run tests/engine/planet
   pnpm run test:e2e -- planet      # browser and Node heights equal in bits
   ```

6. Look at it: `pnpm run playtest:planet` opens the planet sandbox at seed 42.
7. Commit the `.fn2` file and `graphs.json` only.

**How the kit verifies it:** `planet-engine/build.rs` refuses `NOISE_GRAPH_DIGEST`,
`NOISE_GRAPH_UNSUPPORTED`, `NOISE_GRAPH_LIMIT` and `NOISE_GRAPH_MALFORMED` (CITY-PLANET-R015.5).
`pnpm run kit:validate` runs the reference comparison as its `noiseGraphs` section and refuses
`NOISE_GRAPH_MISMATCH` (CITY-PLANET-R015.6).

## 3. Author an effect in the Effekseer editor and export it

**Inputs:** an effect id such as `vfx.spark-burst`, and its budget.
**Outputs:** `build/kit/vfx/<id>/` with the effect and its textures, listed in the kit catalog.

1. Install the editor version pinned as `editor` in `kit/effekseer.lock.json` (1.80.8).
2. Author the effect. Stay inside the caps of CITY-KIT-R024.1: at most 2000 particles at the peak,
   at most 4 draw calls (one per distinct material and blend), textures at most 512 pixels a side,
   at most 2 MiB of files. Use only textures you made.
3. Put the textures in `kit/vfx/<id>/` and reference them by relative path from the effect.
4. Save with File, Save As, to `kit/vfx/<id>.efkefc`. The web runtime loads this file directly, so
   no separate export runs in the build.
5. Register it in `kit/vfx/effects.json`:

   ```json
   { "id": "vfx.spark-burst", "file": "vfx.spark-burst.efkefc", "textures": ["spark.png"],
     "maxParticles": 600, "maxDrawCalls": 2, "durationFrames": 45, "loop": false }
   ```

6. Build and verify:

   ```bash
   pnpm run kit:build      # packs the effect and its textures, writes vfx.lock.json
   pnpm run kit:validate   # section "effects": loads each effect, measures peaks, frames 10, 30, 60
   ```

7. Watch it in the game, on the WebGL2 backend only, while the runtime is a trial
   ([CITY-RENDER-R011](../../../specs/render/requirements.md)):

   ```bash
   pnpm dev   # then open the page with ?renderer=webgl2&vfx=effect-runtime
   ```

8. Approve the first frame digests in `kit/golden/approved.json`. Commit the `.efkefc`, its PNG
   sources and `effects.json`.

**How the kit verifies it:** `VFX_ASSET_MISSING` and `VFX_OVER_BUDGET` fail the build
(CITY-KIT-R024.3). Each effect's three frames must match the previous release or be approved
(CITY-KIT-R024.4). If the trial of CITY-RENDER-R011 rejects the runtime, this recipe is removed with
its rows.

## 4. Run meshopt simplification, LODs and meshlets on a GLB

**Inputs:** a family that the Blender build exported as LOD0.
**Outputs:** LOD1 and LOD2 nodes inside the family GLB, and for families of 2000 or more LOD0
triangles the sidecar `build/kit/meshlets/<family>.lod0.meshlets.bin`.

The kit build runs this for every family; you do not run a separate tool. The order is export, LOD,
meshlets, compression, catalog (CITY-KIT-R022.4).

1. Tune only the knobs in `kit/style/style.json`: `lod` (`startError`, `errorStep`, `maxError`,
   `lockBorder`) and `meshlets` (`minTriangles`, `maxVertices`, `maxTriangles`, `coneWeight`).
   Never raise a triangle budget of CITY-KIT-R004 to pass; fix the family script instead.
2. Build and verify:

   ```bash
   pnpm run kit:build
   pnpm run kit:validate   # sections "lod" and "meshlets" in build/kit/validation.json
   pnpm exec vitest run tests/kit/lods.test.ts tests/kit/meshlets.test.ts
   ```

3. Read the family's entry in `build/kit/validation.json`. `lod` lists each level's triangles,
   budget and the simplification error that met it. `meshlets` lists the count and digest.
4. To explore one mesh by hand, the build calls exactly this API:

   ```js
   import { MeshoptSimplifier, MeshoptClusterizer } from 'meshoptimizer';
   await MeshoptSimplifier.ready;
   const [lod1, error] = MeshoptSimplifier.simplify(indices, positions, 3, targetIndexCount, 0.01, ['LockBorder']);
   await MeshoptClusterizer.ready;
   const meshlets = MeshoptClusterizer.buildMeshlets(indices, positions, 3, 64, 96, 0.25);
   ```

**How the kit verifies it:** `LOD_BUDGET_UNREACHED` fails the build and names the family
(CITY-KIT-R022.5). Each sidecar digest must equal the catalog, or the run refuses
`KIT_DIGEST_MISMATCH` (CITY-KIT-R022.6). Two builds of one commit must be byte-identical
(CITY-KIT-R008).

## 5. A Blender family (pointer)

Scripted families keep the flow of [SKILL.md](../SKILL.md): write the family in its stage module with
`kitlib` primitives, build headless, then validate. [kit/README.md](../../../kit/README.md) and
[kit/CONVENTIONS.md](../../../kit/CONVENTIONS.md) hold the placement and modelling rules, and
[review-loop.md](review-loop.md) holds the optional live review through Arbora. After the Blender
export, recipe 4 runs on the family automatically, and recipe 1 applies if the family binds a
material.
