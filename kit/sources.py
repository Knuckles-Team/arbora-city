"""Imported sources: pinned by digest, fetched into `build/sources/`, never committed (CITY-KIT-R018).

No Blender import here, so the fetcher and the tests run anywhere. `kitlib.source_path` delegates to
`source_path` below.
"""
# spec: CITY-KIT-R018
import hashlib
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SOURCES_JSON = os.environ.get("KIT_SOURCES_JSON") or os.path.join(HERE, "sources.json")
SOURCES_DIR = os.path.join(ROOT, "build", "sources")


class SourceRefusal(Exception):
    def __init__(self, code, source_id):
        super().__init__("%s: %s" % (code, source_id))
        self.code = code
        self.source_id = source_id


def load_sources(path=SOURCES_JSON):
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)["sources"]


def _digest(path):
    with open(path, "rb") as fh:
        data = fh.read()
    return hashlib.sha256(data).hexdigest(), len(data)


def _good(path, src):
    return os.path.exists(path) and _digest(path) == (src["sha256"], src["bytes"])


def fetch_sources(dest=SOURCES_DIR, sources_json=SOURCES_JSON):
    """Download each listed source once; verify bytes and sha256 and refuse a mismatch by id."""
    os.makedirs(dest, exist_ok=True)
    fetched = []
    for src in load_sources(sources_json):
        path = os.path.join(dest, src["file"])
        if _good(path, src):
            continue
        try:
            with urllib.request.urlopen(src["url"], timeout=60) as resp:  # noqa: S310 - the url is a pinned entry
                data = resp.read()
        except OSError as exc:
            raise SourceRefusal("SOURCE_MISSING", src["id"]) from exc
        if len(data) != src["bytes"] or hashlib.sha256(data).hexdigest() != src["sha256"]:
            raise SourceRefusal("SOURCE_DIGEST_MISMATCH", src["id"])
        with open(path, "wb") as fh:
            fh.write(data)
        fetched.append(src["id"])
    return fetched


def source_path(source_id, dest=SOURCES_DIR, sources_json=SOURCES_JSON):
    """The verified local file of a listed source; `SOURCE_UNLISTED` for any other id."""
    for src in load_sources(sources_json):
        if src["id"] == source_id:
            path = os.path.join(dest, src["file"])
            if not os.path.exists(path):
                raise SourceRefusal("SOURCE_MISSING", source_id)
            if not _good(path, src):
                raise SourceRefusal("SOURCE_DIGEST_MISMATCH", source_id)
            return path
    raise SourceRefusal("SOURCE_UNLISTED", source_id)


if __name__ == "__main__":
    try:
        print(json.dumps({"fetched": fetch_sources(*(sys.argv[1:2] or []))}))
    except SourceRefusal as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
