"""Writes tests/fixtures/detmath-reference.f64, the reference table of CITY-ARCH-R015.

Each function has 10000 seeded arguments (20000 for atan2) and the 50-digit
result rounded to a double. The argument generator uses only multiplication and
addition, which IEEE 754 fixes, so the TypeScript test regenerates the same bits.

Run: python3 kit/detmath_reference.py   (needs mpmath)
"""
import struct
from pathlib import Path

from mpmath import mp, mpf, sin, cos, atan2, exp, log, power

mp.dps = 50
N = 10000
RANGES = {
    "dsin": (-1000.0, 1000.0),
    "dcos": (-1000.0, 1000.0),
    "datan2": (-100.0, 100.0),
    "dexp": (-30.0, 7.0),
    "dlog": (1e-6, 1e6),
    "dpow": None,
}
ORDER = ["dsin", "dcos", "datan2", "dexp", "dlog", "dpow"]


def stream(seed):
    s = seed
    while True:
        s = (s * 1664525 + 1013904223) % 4294967296
        yield s / 4294967296.0


def args(index, name):
    u = stream(12345 + index)
    out = []
    for _ in range(N):
        if name == "datan2":
            lo, hi = RANGES[name]
            out.append((lo + next(u) * (hi - lo), lo + next(u) * (hi - lo)))
        elif name == "dlog":
            lo, hi = RANGES[name]
            t = next(u)
            out.append((lo + (t * t * t) * (hi - lo),))
        elif name == "dpow":
            out.append((0.1 + next(u) * (10.0 - 0.1), 0.0 + next(u) * 2.5))
        else:
            lo, hi = RANGES[name]
            out.append((lo + next(u) * (hi - lo),))
    return out


def ref(name, a):
    v = [mpf(x) for x in a]
    if name == "dsin":
        return float(sin(v[0]))
    if name == "dcos":
        return float(cos(v[0]))
    if name == "datan2":
        return float(atan2(v[0], v[1]))
    if name == "dexp":
        return float(exp(v[0]))
    if name == "dlog":
        return float(log(v[0]))
    return float(power(v[0], v[1]))


values = []
for i, name in enumerate(ORDER):
    values.extend(ref(name, a) for a in args(i, name))
out = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "detmath-reference.f64"
out.write_bytes(struct.pack(f"<{len(values)}d", *values))
print(f"wrote {len(values)} values to {out}")
