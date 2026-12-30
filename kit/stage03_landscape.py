"""stage03_landscape.py — vegetation and shoreline dressing (families 52-58)."""
import math

import bpy


def broadleaf(K):
    o = [K.cyl("trunk", 0.14, 2.2, verts=7, z=0.0, r2=0.19, mat=K.get_mat("palm_trunk"))]
    o.append(K.ico("canopy-a", 1.15, x=0.0, z=3.3, mat=K.get_mat("leaf")))
    o.append(K.ico("canopy-b", 0.85, x=0.8, y=0.3, z=2.9, mat=K.get_mat("leaf")))
    o.append(K.ico("canopy-c", 0.8, x=-0.75, y=-0.35, z=2.85, mat=K.get_mat("leaf_dark")))
    return o


def palm(K):
    o = []
    # segmented leaning trunk
    seg_h = 0.85
    for i in range(4):
        tilt = math.radians(3 * i)
        x = 0.09 * i * i * 0.4
        o.append(K.cyl(f"trunk-{i}", 0.16 - i * 0.015, seg_h, verts=7,
                       z=i * seg_h, x=x, rot=(0, tilt, 0), r2=0.19 - i * 0.015, mat=K.get_mat("palm_trunk")))
    top = (0.35, 3.4)
    # fronds
    for i in range(6):
        a = i / 6 * 2 * math.pi
        # a three-sided cone is four triangles; the fronds droop outward from the crown
        o.append(K.cone(f"frond-{i}", 0.3, 1.6, verts=3, x=top[0] + math.cos(a) * 0.6, y=math.sin(a) * 0.6,
                        z=top[1] - 0.2, rot=(0, math.radians(80), a), mat=K.get_mat("leaf_dark")))
    o.append(K.ico("crown", 0.5, x=top[0], z=top[1] + 0.25, mat=K.get_mat("leaf"), detail=0))
    for i in range(3):
        o.append(K.ico("coco", 0.07, x=top[0] + 0.1 * i, z=top[1] - 0.15, mat=K.get_mat("timber"), detail=0))
    return o


def conifer(K):
    o = [K.cyl("trunk", 0.1, 0.8, verts=6, mat=K.get_mat("palm_trunk"))]
    o.append(K.cone("tier-1", 1.0, 1.5, verts=8, z=0.5, mat=K.get_mat("leaf_dark")))
    o.append(K.cone("tier-2", 0.75, 1.3, verts=8, z=1.7, mat=K.get_mat("leaf")))
    o.append(K.cone("tier-3", 0.5, 1.1, verts=8, z=2.8, mat=K.get_mat("leaf_dark")))
    return o


def shrub(K):
    o = [K.ico("a", 0.4, x=-0.25, z=0.35, mat=K.get_mat("leaf"))]
    o.append(K.ico("b", 0.35, x=0.25, z=0.32, mat=K.get_mat("leaf_dark")))
    o.append(K.ico("c", 0.28, x=0.05, z=0.5, mat=K.get_mat("leaf")))
    return o


def flower_cluster(K):
    o = [K.ico("grass-a", 0.4, x=-0.3, z=0.15, mat=K.get_mat("grass"), detail=0)]
    o.append(K.ico("grass-b", 0.35, x=0.25, z=0.13, mat=K.get_mat("grass"), detail=0))
    flowers = [("coral", -0.4, 0.1), ("mango", 0.0, -0.25), ("turquoise", 0.35, 0.15)]
    for i, (m, x, y) in enumerate(flowers):
        o.append(K.cyl(f"stem-{i}", 0.015, 0.3, verts=4, x=x, y=y, z=0.15, mat=K.get_mat("leaf")))
        o.append(K.cone(f"head-{i}", 0.07, 0.1, verts=3, x=x, y=y, z=0.42, mat=K.get_mat(m)))
    return o


def reef_rocks(K):
    o = [K.ico("rock-a", 0.55, x=-0.4, z=0.25, mat=K.get_mat("paving"))]
    o.append(K.ico("rock-b", 0.4, x=0.35, z=0.2, mat=K.get_mat("stone_pale")))
    o.append(K.cyl("shallows", 1.5, 0.08, verts=8, mat=K.get_mat("sea")))
    return o


def sand_dune(K):
    o = [K.box("sand", 4.0, 4.0, 0.3, mat=K.get_mat("sand"))]
    o.append(K.ico("dune-a", 0.8, x=-0.8, z=0.35, mat=K.get_mat("sand"), detail=0))
    o.append(K.ico("dune-b", 0.6, x=0.9, y=0.5, z=0.32, mat=K.get_mat("sand"), detail=0))
    o.append(K.ico("pebble-a", 0.12, x=0.5, y=-0.8, z=0.32, mat=K.get_mat("paving_joint"), detail=0))
    o.append(K.ico("pebble-b", 0.09, x=-1.2, y=1.0, z=0.32, mat=K.get_mat("paving_joint"), detail=0))
    return o


def rocky_coast(K):
    # a sand land pad on the shore side and a rock cluster straddling
    # the waterline over a shallow sea disc
    o = [K.box("land-pad", 4.0, 5.0, 0.35, x=-2.2, mat=K.get_mat("sand"))]
    o.append(K.cyl("shallows", 2.2, 0.06, verts=8, x=1.6,
                   mat=K.get_mat("sea")))
    for (x, y, r) in ((0.4, -1.2, 0.6), (1.2, 0.4, 0.45),
                      (-0.3, 1.4, 0.5), (1.8, -0.6, 0.35)):
        o.append(K.ico("rock", r, x=x, y=y, z=r * 0.6,
                      mat=K.get_mat("stone_pale"), detail=0))
    return o


def cliff(K):
    # a tall rock face with a talus of boulders at its foot and a land
    # pad behind it
    o = [K.box("land-pad", 3.0, 5.0, 0.4, x=-1.8, mat=K.get_mat("paving"))]
    o.append(K.box("cliff-face", 1.2, 5.0, 4.5, x=0.6,
                   mat=K.get_mat("stone_pale")))
    o.append(K.box("cliff-cap", 1.4, 5.0, 0.3, x=0.6, z=4.5,
                   mat=K.get_mat("paving")))
    for y in (-1.5, 0.0, 1.5):
        o.append(K.ico("talus", 0.5, x=-0.4, y=y, z=0.3,
                      mat=K.get_mat("stone_pale"), detail=0))
    o.append(K.cyl("shallows", 2.0, 0.06, verts=8, x=2.6,
                   mat=K.get_mat("sea")))
    return o


def delta(K):
    # a sand fan splitting a water channel, with a small island beyond
    o = [K.cyl("water", 3.5, 0.06, verts=10, mat=K.get_mat("sea"))]
    for s in (-1, 1):
        o.append(K.box("fan", 2.5, 4.0, 0.35, x=s * 1.2, y=-1.0,
                       rot=(0, 0, math.radians(-20 * s)),
                       mat=K.get_mat("sand")))
    o.append(K.box("island", 1.2, 1.2, 0.4, y=1.6, mat=K.get_mat("sand")))
    return o


def pier(K):
    # a deck on piles over the water plane with handrails both sides
    o = [K.box("deck", 1.6, 6.0, 0.12, z=0.5, mat=K.get_mat("timber_dark"))]
    for y in (-2.5, 0.0, 2.5):
        for x in (-0.6, 0.6):
            o.append(K.cyl("pile", 0.09, 0.7, verts=6, x=x, y=y,
                          mat=K.get_mat("timber_dark")))
    for s in (-1, 1):
        o.append(K.box("rail", 0.06, 6.0, 0.5, x=s * 0.75, z=0.62,
                       mat=K.get_mat("timber_dark")))
    return o


def harbour_wall(K):
    # a quay wall: land-side paving, the wall with coping and fenders,
    # bollards on top and the water beyond
    o = [K.box("land-side", 2.0, 6.0, 0.35, x=-2.2,
               mat=K.get_mat("paving"))]
    o.append(K.box("quay", 1.2, 6.0, 0.45, x=-0.6,
                  mat=K.get_mat("stone_pale")))
    o.append(K.box("coping", 1.4, 6.0, 0.1, x=-0.6, z=0.45,
                  mat=K.get_mat("paving")))
    o.append(K.box("fender", 0.15, 6.0, 0.3, x=0.05, z=0.1,
                  mat=K.get_mat("charcoal")))
    o.append(K.cyl("water", 1.8, 0.06, verts=8, x=1.9, mat=K.get_mat("sea")))
    for y in (-2.0, 0.0, 2.0):
        o.append(K.cyl("bollard", 0.08, 0.35, verts=6, x=-0.6, y=y, z=0.55,
                       mat=K.get_mat("metal_dark")))
    return o


# spec: CITY-KIT-R014.3 — the row's `ground.cemetery` id; the landscape group is
# the only one that maps to a budget category, and under 20 m a side it is `nature`.
def cemetery(K):
    """A small cemetery: a lawn, a central path, headstones, crosses, two conifers."""
    o = [K.box("lawn", 13.0, 10.0, 0.25, mat=K.get_mat("grass"))]
    o.append(K.box("path", 1.8, 10.0, 0.06, z=0.25, mat=K.get_mat("paving")))
    for s in (-1, 1):
        for i in range(4):
            x = s * (2.2 + (i % 2) * 2.6)
            y = -3.6 + (i // 2) * 4.2 + (1.0 if s > 0 else 0.0)
            # slab headstones: the rounded-cap variant pushed the family past the
            # nature LOD0 triangle cap once the masonry bevel ran
            o.append(K.box("stone", 0.8, 0.18, 1.0, x=x, y=y, z=0.25,
                           mat=K.get_mat("stone_pale")))
    for (x, y) in [(-5.2, 3.8), (5.2, 3.8)]:
        o.append(K.box("cross-upright", 0.16, 0.16, 1.5, x=x, y=y, z=0.25,
                       mat=K.get_mat("stone_pale")))
        o.append(K.box("cross-arm", 0.7, 0.16, 0.16, x=x, y=y, z=1.15,
                       mat=K.get_mat("stone_pale")))
    for x in (-4.5, 4.5):
        o.append(K.cyl("trunk", 0.15, 1.0, verts=6, x=x, y=4.2, z=0.25,
                       mat=K.get_mat("palm_trunk")))
        o.append(K.cone("tier", 1.1, 1.6, verts=8, x=x, y=4.2, z=1.0,
                       mat=K.get_mat("leaf_dark")))
        o.append(K.cone("tier2", 0.75, 1.2, verts=8, x=x, y=4.2, z=2.0,
                       mat=K.get_mat("leaf_dark")))
    return o


SPECS = [
    # spec: CITY-KIT-R014.1 -- the declared bounds bracket each family's measured extent (the size guard) and
    # let kit/families.py derive the budget category without a build: every one is under the 20 m side
    # threshold, so the landscape group maps each of them to the `nature` budget.
    ("landscape.broadleaf", broadleaf, "landscape", (3.1, 4.5, 2.1)),
    ("landscape.palm", palm, "landscape", (2.7, 4.2, 2.3)),
    ("landscape.conifer", conifer, "landscape", (2.1, 4.0, 2.1)),
    ("landscape.shrub", shrub, "landscape", (1.2, 0.9, 0.7)),
    ("landscape.flower-cluster", flower_cluster, "landscape", (1.3, 0.9, 0.7)),
    ("landscape.reef-rocks", reef_rocks, "landscape", (3.1, 1.2, 3.1)),
    ("shore.rocky-coast", rocky_coast, "landscape", (8.2, 5.2, 1.2)),
    ("shore.cliff", cliff, "landscape", (8.1, 5.2, 5.0)),
    ("shore.delta", delta, "landscape", (7.7, 7.2, 0.6)),
    ("shore.pier", pier, "landscape", (1.8, 6.2, 1.2)),
    ("shore.harbour-wall", harbour_wall, "landscape", (7.1, 6.2, 1.0)),
    ("landscape.sand-dune", sand_dune, "landscape", (4.1, 1.6, 4.1)),
    ("ground.cemetery", cemetery, "landscape", (13.25, 10.5, 3.4)),
]


def build(family_ids, style):
    """Build the named families (`"all"` for every one) and return their reports."""
    import kitlib

    return kitlib.build_specs(SPECS, family_ids, style)
