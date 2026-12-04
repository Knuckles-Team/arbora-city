"""`pnpm run kit:validate`: one verifier per authoring recipe, one section each (CITY-KIT-R025).

Sections, in order: gltf, budgets, lod, meshlets, materials, effects, noiseGraphs, golden.
`build/kit/validation.json` holds the sections; a missing or failed section fails the run.
"""
# spec: CITY-KIT-R011
# spec: CITY-KIT-R004
# spec: CITY-KIT-R022.6
# spec: CITY-KIT-R025
# spec: CITY-KIT-R012
# spec: CITY-KIT-R023.5
# spec: CITY-KIT-R025
import hashlib
import json
import os
import shutil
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


_SUITES_RUN = set()


def run_suite(out, spec_file, results_name):
    """Run one Playwright suite against the kit in `out` once per process and return its results file.

    The dev server of `playwright.config.ts` serves `CITY_KIT_OUT` at `/city-kit`; the suite writes
    `<out>/<results_name>`. A suite that fails to run refuses `KIT_SUITE_FAILED` with the tail of its output.
    """
    if (out, spec_file) not in _SUITES_RUN:
        env = dict(os.environ, CITY_KIT_OUT=out)
        r = subprocess.run(["pnpm", "exec", "playwright", "test", spec_file, "--project=chromium"], cwd=ROOT, env=env, capture_output=True, text=True)
        _SUITES_RUN.add((out, spec_file))
        path = os.path.join(out, results_name)
        if not os.path.exists(path):
            raise KitRefusal("KIT_SUITE_FAILED", {"suite": spec_file, "status": r.returncode, "tail": (r.stdout + r.stderr)[-1500:]})
    return _read(out, results_name)


def check_golden(out):
    """Every family and camera matches the previous release or is approved (R012, R022.7, R023.6)."""
    r = run_suite(out, "e2e/golden.browser.ts", "golden-results.json")
    renders = r.get("renders") or []
    counts = {}
    for item in renders:
        counts[item["status"]] = counts.get(item["status"], 0) + 1
    ok = bool(r.get("passed")) and r.get("textured") is not None and r.get("lod") is not None
    return {"passed": ok, "reference": r.get("reference"), "renders": len(renders), "statuses": counts, "failed": r.get("failed", []), "textured": r.get("textured"), "lod": r.get("lod")}


def check_materials(out):
    """Every material has map digests that match the files, and an approved ball render (R023.5)."""
    lock = _read(os.path.join(out, "materials"), "maps.lock.json")
    bad = []
    for entry in lock:
        ktx = os.path.join(out, "materials", entry["id"], "%s.ktx2" % entry["map"])
        if not os.path.exists(ktx):
            bad.append({"id": entry["id"], "map": entry["map"], "problem": "KTX2_MISSING"})
            continue
        with open(ktx, "rb") as fh:
            if hashlib.sha256(fh.read()).hexdigest() != entry["ktx2Sha256"]:
                bad.append({"id": entry["id"], "map": entry["map"], "problem": "KTX2_DIGEST"})
    golden = run_suite(out, "e2e/golden.browser.ts", "golden-results.json")
    balls = golden.get("materials") or []
    changed = [b["key"] for b in balls if b["status"] == "changed"]
    ids = sorted({e["id"] for e in lock})
    missing = [i for i in ids if not any(b["key"].startswith(i + ".") for b in balls)]
    return {"passed": not bad and not changed and not missing and bool(balls), "maps": len(lock), "balls": len(balls), "bad": bad, "changed": changed, "missingBalls": missing}


def check_effects(out):
    """Every effect preset plays within its caps and matches three golden frames (R025)."""
    r = run_suite(out, "e2e/effects.browser.ts", "effects-results.json")
    return r


def check_noise_graphs(out):
    """`pnpm run planet:graphs:verify`: our evaluator agrees with the reference library (CITY-PLANET-R015.6)."""
    env = dict(os.environ)
    if shutil.which("cargo", path=env.get("PATH")) is None:
        # a non-login shell does not read ~/.cargo/env, which is where rustup puts cargo
        cargo_bin = os.path.join(env.get("CARGO_HOME") or os.path.expanduser("~/.cargo"), "bin")
        if os.path.exists(os.path.join(cargo_bin, "cargo")):
            env["PATH"] = cargo_bin + os.pathsep + env.get("PATH", "")
    if "RUSTUP_TOOLCHAIN" not in env:
        # cargo runs from the repository root, so name the toolchain the engine pins
        with open(os.path.join(ROOT, "planet-engine", "rust-toolchain.toml"), encoding="utf-8") as fh:
            for line in fh:
                if line.startswith("channel"):
                    env["RUSTUP_TOOLCHAIN"] = line.split('"')[1]
    r = subprocess.run(["pnpm", "run", "planet:graphs:verify"], cwd=ROOT, env=env, capture_output=True, text=True)
    report_path = os.path.join(ROOT, "build", "planet", "graphs-verify.json")
    if r.returncode != 0 or not os.path.exists(report_path):
        raise KitRefusal("NOISE_GRAPH_MISMATCH", {"status": r.returncode, "tail": (r.stdout + r.stderr)[-1500:]})
    with open(report_path, encoding="utf-8") as fh:
        graphs = json.load(fh)
    return {"passed": bool(graphs), "graphs": graphs}


VERIFIERS = {
    "gltf": check_gltf,
    "budgets": check_budgets,
    "lod": check_lod,
    "meshlets": check_meshlets,
    "materials": check_materials,
    "effects": check_effects,
    "noiseGraphs": check_noise_graphs,
    "golden": check_golden,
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
