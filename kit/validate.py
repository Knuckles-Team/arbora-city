"""`pnpm run kit:validate`: one verifier per authoring recipe, one section each (CITY-KIT-R025).

Sections, in order: gltf, budgets, lod, meshlets, materials, effects, noiseGraphs, golden.
`build/kit/validation.json` holds the sections; a missing or failed section fails the run.
"""
# spec: CITY-KIT-R011
# spec: CITY-KIT-R004
# spec: CITY-KIT-R022.6
# spec: CITY-KIT-R025
import hashlib
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from style import load_style  # noqa: E402

SECTIONS = ["gltf", "budgets", "lod", "meshlets", "materials", "effects", "noiseGraphs", "golden"]


class KitRefusal(Exception):
    def __init__(self, code, detail):
        super().__init__("%s: %s" % (code, json.dumps(detail, sort_keys=True)))
        self.code = code
        self.detail = detail


def _read(out, name):
    with open(os.path.join(out, name), encoding="utf-8") as fh:
        return json.load(fh)


def check_gltf(out):
    """Run gltf-validator over every GLB; any error or warning fails (R011)."""
    r = subprocess.run(["node", os.path.join(ROOT, "scripts", "gltf-validate.mjs"), out], capture_output=True, text=True, check=True)
    files = json.loads(r.stdout)
    bad = [f for f in files if f["errors"] or f["warnings"]]
    return {"passed": not bad, "files": files, "failed": [f["file"] for f in bad]}


def check_budgets(out, style=None):
    """Every family and LOD at or under its category cap (R004)."""
    style = style or load_style()
    over = []
    for fam in _read(out, "catalog.json")["families"]:
        caps = style["budgets"].get(fam["category"])
        if caps is None:
            over.append({"family": fam["id"], "category": fam["category"], "problem": "BUDGET_CATEGORY_UNKNOWN"})
            continue
        for level, count in enumerate(fam["triangles"]):
            if level >= len(caps) or count > caps[level]:
                over.append({"family": fam["id"], "lod": level, "triangles": count, "budget": caps[level] if level < len(caps) else 0})
    return {"passed": not over, "over": over}


def check_lod(out):
    """Per family: `lod: [{level, triangles, budget, error}]` from the build report (R022.6)."""
    report = _read(out, "build-report.json")["families"]
    fams = {fid: f.get("lod", []) for fid, f in sorted(report.items())}
    return {"passed": True, "families": fams}


def check_meshlets(out):
    """Recompute each sidecar digest and compare with the catalog (R022.6); mismatch refuses KIT_DIGEST_MISMATCH."""
    found = {}
    for fam in _read(out, "catalog.json")["families"]:
        m = fam.get("meshlets")
        if not m:
            continue
        with open(os.path.join(out, m["file"]), "rb") as fh:
            data = fh.read()
        digest = hashlib.sha256(data).hexdigest()
        if digest != m["sha256"] or len(data) != m["bytes"]:
            raise KitRefusal("KIT_DIGEST_MISMATCH", {"family": fam["id"], "file": m["file"], "expected": m["sha256"], "actual": digest})
        found[fam["id"]] = {"count": m["count"], "bytes": m["bytes"], "sha256": digest}
    return {"passed": True, "families": found}


def read_result(out, name):
    """A section another verifier writes (`<name>-results.json`); absent means KIT_VERIFIER_MISSING."""
    path = os.path.join(out, name)
    if not os.path.exists(path):
        raise KitRefusal("KIT_VERIFIER_MISSING", {"section": name})
    return _read(out, name)


VERIFIERS = {
    "gltf": check_gltf,
    "budgets": check_budgets,
    "lod": check_lod,
    "meshlets": check_meshlets,
    "materials": lambda out: read_result(out, "materials-results.json"),
    "effects": lambda out: read_result(out, "effects-results.json"),
    "noiseGraphs": lambda out: read_result(out, "noise-graphs-results.json"),
    "golden": lambda out: read_result(out, "golden-results.json"),
}


def validate(out, verifiers=None):
    """Run the verifiers in order, write validation.json, and fail on a missing or failed section."""
    verifiers = VERIFIERS if verifiers is None else verifiers
    report = {}
    failure = None
    for name in SECTIONS:
        fn = verifiers.get(name)
        if fn is None:
            failure = failure or KitRefusal("KIT_VERIFIER_MISSING", {"section": name})
            continue
        try:
            report[name] = fn(out)
        except KitRefusal as e:
            report[name] = {"passed": False, "refused": e.code, "detail": e.detail}
            failure = failure or e
    with open(os.path.join(out, "validation.json"), "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2)
        fh.write("\n")
    if failure:
        raise failure
    failed = [n for n in SECTIONS if not report[n].get("passed")]
    if failed:
        raise KitRefusal("KIT_VALIDATION_FAILED", {"sections": failed})
    return report


if __name__ == "__main__":
    try:
        validate(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "build", "kit")))
    except KitRefusal as e:
        print(e, file=sys.stderr)
        sys.exit(1)
    print("kit:validate passed")
