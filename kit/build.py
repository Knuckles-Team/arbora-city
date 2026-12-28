"""Headless kit build: `blender --background --factory-startup --python kit/build.py -- --out build/kit --families all`.

Imports each stage module, calls its `build(family_ids, style)` and writes one
GLB per family under `<out>/<category>/`. Opens no socket and loads no add-on
(CITY-KIT-R008). Prints `KIT_BUILD_REPORT <json>` for `scripts/kit-build.mjs`.
"""
# spec: CITY-KIT-R008
import argparse
import glob
import importlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import kitlib  # noqa: E402
from style import budget_category, load_style  # noqa: E402


def parse(argv):
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True)
    p.add_argument("--families", default="all", help='"all" or a comma-separated list of family ids')
    return p.parse_args(argv)


def stage_modules():
    here = os.path.dirname(os.path.abspath(__file__))
    return sorted(os.path.splitext(os.path.basename(f))[0] for f in glob.glob(os.path.join(here, "stage[0-9][0-9]_*.py")))


def main(argv=None):
    args = parse(argv if argv is not None else sys.argv[sys.argv.index("--") + 1:])
    style = load_style()
    ids = "all" if args.families == "all" else set(args.families.split(","))
    out = os.path.abspath(args.out)
    os.makedirs(out, exist_ok=True)
    kitlib.OUT_ROOT = out
    reports = []
    for name in stage_modules():
        reports.extend(importlib.import_module(name).build(ids, style))
    if ids != "all":
        missing = sorted(ids - {r["id"] for r in reports})
        if missing:
            raise SystemExit("KIT_FAMILY_UNKNOWN: " + ",".join(missing))
    summary = [{k: r[k] for k in ("id", "category", "triangles", "materials", "bytes", "bbox", "qa", "material", "sockets", "bevel")} for r in reports]
    for r in summary:
        r["file"] = "%s/%s.glb" % (r["category"], r["id"])  # the output group names the directory
        r["category"] = budget_category(style, r["category"], r["bbox"])  # the budget category names the caps
    sys.stdout.write("\nKIT_BUILD_REPORT " + json.dumps(summary, sort_keys=True) + "\n")
    sys.stdout.flush()
    return 0


if __name__ == "__main__":
    sys.exit(main())
