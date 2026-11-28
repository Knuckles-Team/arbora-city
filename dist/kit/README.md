# Asset kit scripts

These Blender scripts author the city kit. Each family is a script. The kit is a build product and is never committed.

## Files

- `kitlib.py` holds the shared builders, the palette, the export step and the catalog writer.
- `stage01_roads.py` to `stage18_fauna.py` hold one builder module per family group. Each module declares a `SPECS` table.
- `gen_packaging.py` rebuilds the kit section of `assets.lock.json` from the files on disk. It records the digest, the byte count, the footprint and the triangle and material counts per GLB.
- `register_fauna.py` registers the fauna families.
- `CONVENTIONS.md` states the naming, scale and material rules.

## Contract

- A stage exports GLB files under `kitlib.OUT_ROOT`.
- Source attribution for each file comes from the `SPECS` table of its stage.
- Run the packaging script after every export. It prunes stale kit entries and keeps the external pins.
- Shared code changes re-export every family they touch. Digests are rebuilt from the final files.

## Rebuilding

The stage scripts and `kitlib.py` are the full authoring recipe. A fresh Blender on any system reproduces the kit from them. The headless build of CITY-KIT-R008 replaces the interactive drivers.
