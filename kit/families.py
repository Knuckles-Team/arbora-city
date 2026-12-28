"""Write kit/families.json: the family registry of CITY-KIT-R014.1.

Every family the stage modules list in their `SPECS` tables gets one entry
naming the stage module that owns it and the budget category the build
derives from its declared bounds. The registry is generated, never
hand-edited: run `python3 kit/families.py` from the repo root and commit
the result. It needs no Blender and no network — the stage modules are
imported with the Blender modules stubbed, and only their `SPECS` tables
are read.
"""
# spec: CITY-KIT-R014.1
import glob
import importlib
import json
import os
import sys
import types

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from style import budget_category, load_style  # noqa: E402

# The stage modules import bpy (and bmesh) at module level and use it only
# inside their builders; the registry reads the SPECS tables alone, so empty
# stubs satisfy the imports without a Blender install.
for _name in ("bpy", "bmesh"):
    sys.modules.setdefault(_name, types.ModuleType(_name))


def stage_modules():
    """The stage module names, in build order (the glob build.py walks)."""
    here = os.path.dirname(os.path.abspath(__file__))
    return sorted(os.path.splitext(os.path.basename(f))[0]
                 for f in glob.glob(os.path.join(here, "stage[0-9][0-9]_*.py")))


def registry():
    """One entry per family: `{stage, category}`, sorted by family id."""
    style = load_style()
    out = {}
    for name in stage_modules():
        module = importlib.import_module(name)
        for entry in getattr(module, "SPECS", ()):
            fid, group = entry[0], entry[2]
            bbox = entry[3] if len(entry) > 3 else None
            if fid in out:
                raise SystemExit("FAMILY_DUPLICATE: " + fid)
            category = budget_category(style, group, bbox) if bbox is not None else group
            out[fid] = {"stage": name, "category": category}
    return dict(sorted(out.items()))


def main():
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "families.json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(registry(), fh, indent=1)
        fh.write("\n")
    print("wrote %s (%d families)" % (path, len(registry())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
