# Asset kit scripts

These Blender scripts author the city kit. Each family is a script. The kit is a build product and is never committed.

## Files

- `kitlib.py` holds the shared factory: the palette, origin-centred low-poly primitives, the baked join, and the `family()` pipeline with its export-time checks (join mismatch, design-intent size guards, budgets, bottom-centre pivot), the export step, the catalog writer and the review shelf.
- `stage01_roads.py` to `stage18_fauna.py` hold one builder module per family group. Each module declares a `SPECS` table of `(family-id, builder, category[, expected extents])` and one builder per family.
- `gen_packaging.py` rebuilds `kit/catalog.json` and the kit section of `assets.lock.json` from the files on disk. It records the digest, the byte count, the footprint and the triangle and material counts per GLB, with the source attribution from each stage's `SPECS` table. It prunes stale kit entries and keeps the external pins.
- `register_fauna.py` registers the fauna families.
- `run_batch.py` is the batch runner: it clears the scene, sets up the world and the sun, builds a slice of one stage's `SPECS`, places the result on the review shelf, purges, and writes a JSON QA report. It is safe to call repeatedly across separate code executions in one Blender session.
- `run_stage18.py` drives the fauna stage the same way.
- `blendermcp_startup.py` starts the Blender add-on server on loopback when Blender launches. Blender must run with its interface for the add-on to serve.
- `CONVENTIONS.md` states the naming, scale, part placement, rotation, boolean cutter, expected-extent and memory rules. Read it before writing a new stage.

`scene-manifest.json` is not a Blender input. It holds the reviewed recipes and locked geometry hashes of the TypeScript scene generators; `pnpm run kit:scene-check` verifies it (CITY-KIT-R019).

## Contract

- A stage exports GLB files under `kitlib.OUT_ROOT`.
- Source attribution for each file comes from the `SPECS` table of its stage.
- Run the packaging script after every export.
- Shared code changes re-export every family they touch. Digests are rebuilt from the final files.

## Rebuilding

Until the headless build of CITY-KIT-R008 replaces them, the interactive drivers rebuild the kit:

1. Launch Blender with its interface and `blendermcp_startup.py` as the startup script.
2. Reach the session through Arbora: `fleet.call` with server `blender-connector` and the tool `blender_execute_blender_code` (CITY-KIT-R013, the review loop of the `arbora-city-kit` skill).
3. For each stage, call `run_batch.run(stage_module, start, end, tag)` with at most 6 families per call on the reference machine.
4. Review each stage's exported GLBs with renders from several angles (`blender_look`) before writing the reports.
5. Run `gen_packaging.py` to regenerate `kit/catalog.json` and the lock from the final files.

`kitlib.OUT_ROOT` points at the kit output directory. The stage scripts and `kitlib.py` are the full authoring recipe: a fresh Blender on any system reproduces the kit from them.
