"""Write the catalog and the asset lock the engine reads (CITY-KIT-R016).

`write_catalog(out_dir)` reads `build-report.json` (one entry per built family) and the final
files, and writes `catalog.json` with `{ id, file, category, sockets, lodDistancesM, bounds,
triangles, sha256, bytes }` per family (plus `meshlets` when the family has a sidecar) and
`assets.lock.json` with `{ file, sha256, bytes }` for every file of the kit, the catalog included.
"""
# spec: CITY-KIT-R016
import hashlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from style import load_style  # noqa: E402
from sources import load_sources  # noqa: E402

# Reports the build writes about itself; they are not kit files and the lock does not list them.
REPORTS = {"build-report.json", "assets.lock.json", "validation.json"}


def _digest(path):
    with open(path, "rb") as fh:
        data = fh.read()
    return hashlib.sha256(data).hexdigest(), len(data)


def kit_files(out_dir):
    """Every kit file under `out_dir` as sorted posix-relative paths."""
    found = []
    for root, _dirs, names in os.walk(out_dir):
        for name in names:
            rel = os.path.relpath(os.path.join(root, name), out_dir).replace(os.sep, "/")
            if rel not in REPORTS and not rel.startswith("materials/raw/"):
                found.append(rel)
    return sorted(found)


def write_catalog(out_dir, style=None):
    style = style or load_style()
    with open(os.path.join(out_dir, "build-report.json"), encoding="utf-8") as fh:
        report = json.load(fh)
    families = []
    for fid in sorted(report["families"]):
        fam = report["families"][fid]
        sha, size = _digest(os.path.join(out_dir, fam["file"]))
        entry = {
            "id": fid,
            "file": fam["file"],
            "category": fam["category"],
            "sockets": fam.get("sockets", []),
            "lodDistancesM": style["lodDistancesM"].get(fam["category"], []),
            "bounds": fam["bounds"],
            "triangles": fam["triangles"],
            "sha256": sha,
            "bytes": size,
        }
        if fam.get("meshlets"):
            entry["meshlets"] = fam["meshlets"]
        families.append(entry)
    catalog = {"families": families}
    with open(os.path.join(out_dir, "catalog.json"), "w", encoding="utf-8") as fh:
        json.dump(catalog, fh, indent=2, sort_keys=True)
        fh.write("\n")
    imported = {src["kit"]: {"licence": src["licence"], "id": src["id"]} for src in load_sources() if src.get("kit")}
    # files the build made that are no family (the civilian pack, CITY-WORLD-R049) are recorded the same way
    for gen in report.get("generated", []):
        imported[gen["file"]] = {"licence": gen["licence"], "id": gen["source"]}
    lock = []
    for rel in kit_files(out_dir):
        sha, size = _digest(os.path.join(out_dir, rel))
        entry = {"file": rel, "sha256": sha, "bytes": size}
        if rel in imported:
            entry["licence"] = imported[rel]["licence"]
            entry["source"] = imported[rel]["id"]
        lock.append(entry)
    with open(os.path.join(out_dir, "assets.lock.json"), "w", encoding="utf-8") as fh:
        json.dump(lock, fh, indent=2, sort_keys=True)
        fh.write("\n")
    return catalog


if __name__ == "__main__":
    write_catalog(sys.argv[1])
