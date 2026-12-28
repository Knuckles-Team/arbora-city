"""kitlib.py — Arbora City modular kit factory (runs inside Blender via MCP).

Shared helpers for the stage modules: Caribbean coastal palette, low-poly
primitives, per-family assembly, bottom-center pivots, and GLB export.

Units: metres, Z up inside Blender; the glTF exporter converts to Y up.
Vehicle families face +Y in Blender (= glTF forward -Z). Props and buildings:
free rotation. Every exported family must clear the overstory asset-QA budgets
(4000 triangles, 16 materials, no textures).

Transform convention (important): every primitive keeps its mesh centred on
the object origin and carries its placement in obj.location, so any rotation
pivots about the part's own centre, never the world origin. A box/cyl's z is
the bottom face; ico/torus z is the centre.
"""
import bmesh
import math
import os
import sys

import bpy
import mathutils
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from style import load_style  # noqa: E402
from sources import source_path  # noqa: E402,F401 - R018: the one way a stage reads an imported source
from mathutils import Color, Euler, Vector

OUT_ROOT = os.environ.get(
    "KIT_OUT_ROOT",
    os.path.join(os.path.dirname(os.path.abspath(__file__)),
                 "..", "..", "public", "city-assets", "kit"),
)

# --- Caribbean coastal palette: one source, kit/style/style.json (CITY-KIT-R001).
# Hex values are sRGB; converted to the linear space Blender's Principled
# BSDF expects, so the glTF baseColorFactor round-trips.
PALETTE = {swatch["id"]: swatch["srgb"] for swatch in load_style()["palette"]}


def _srgb_to_linear(v):
    if v <= 0.04045:
        return v / 12.92
    return ((v + 0.055) / 1.055) ** 2.4


def _hex(srgb_hex):
    s = srgb_hex.lstrip("#")
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0
    return (_srgb_to_linear(r), _srgb_to_linear(g), _srgb_to_linear(b))


def get_mat(name):
    """Shared palette material (one datablock per name; the glTF exporter
    dedups identical slots, keeping per-GLB material counts low)."""
    mat = bpy.data.materials.get(name)
    if mat is not None:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*_hex(PALETTE[name]), 1.0)
    bsdf.inputs["Roughness"].default_value = 0.85
    bsdf.inputs["Metallic"].default_value = 0.0
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def get_mat_glass(name):
    mat = get_mat(name)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = 0.12
    bsdf.inputs["Metallic"].default_value = 0.05
    return mat


def get_mat_metal(name):
    mat = get_mat(name)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = 0.35
    bsdf.inputs["Metallic"].default_value = 0.75
    return mat


def _new_obj(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = False
    return obj


def box(name, w, d, h, x=0.0, y=0.0, z=0.0, mat=None, rot=None, bevel=0.0):
    """Box resting on z (its bottom face), centred in x/y. Mesh is centred on
    the object origin (at the box centre) so rot pivots about the part."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= w
        v.co.y *= d
        v.co.z *= h
    if bevel > 0:
        bmesh.ops.bevel(
            bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
            offset=bevel, segments=1, profile=0.5, affect="EDGES",
        )
    obj = _new_obj(name, bm, mat)
    obj.location = (x, y, z + h / 2.0)
    if rot:
        obj.rotation_euler = Euler(rot)
    return obj


def cyl(name, r, h, verts=8, x=0.0, y=0.0, z=0.0, mat=None, rot=None, r2=None, cap=True):
    """Cylinder (or cone when r2 given) standing on z (bottom face at z)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=cap, segments=verts,
        radius1=r, radius2=r2 if r2 is not None else r, depth=h,
    )
    obj = _new_obj(name, bm, mat)
    obj.location = (x, y, z + h / 2.0)
    if rot:
        obj.rotation_euler = Euler(rot)
    return obj


def cone(name, r, h, verts=8, x=0.0, y=0.0, z=0.0, mat=None, rot=None):
    """Cone standing on z (apex up)."""
    return cyl(name, r, h, verts=verts, x=x, y=y, z=z, mat=mat, rot=rot, r2=0.0)


def ico(name, r, x=0.0, y=0.0, z=0.0, mat=None, detail=1):
    """Icosphere centred at (x, y, z)."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=r)
    obj = _new_obj(name, bm, mat)
    obj.location = (x, y, z)
    return obj


def torus(name, R, r, x=0.0, y=0.0, z=0.0, mat=None, seg=10, rad=6, rot=None):
    """Torus centred at (x, y, z), ring in the x/y plane."""
    bm = bmesh.new()
    ring = []
    for i in range(seg):
        a = i / seg * 2 * math.pi
        cx, cy = math.cos(a) * R, math.sin(a) * R
        for j in range(rad):
            b = j / rad * 2 * math.pi
            rx = cx + math.cos(b) * r * math.cos(a)
            ry = cy + math.cos(b) * r * math.sin(a)
            rz = math.sin(b) * r
            ring.append(bm.verts.new((rx, ry, rz)))
    for i in range(seg):
        for j in range(rad):
            v1 = ring[i * rad + j]
            v2 = ring[i * rad + (j + 1) % rad]
            v3 = ring[((i + 1) % seg) * rad + j]
            v4 = ring[((i + 1) % seg) * rad + (j + 1) % rad]
            bm.edges.new((v1, v2))
            bm.edges.new((v1, v3))
    for i in range(seg):
        for j in range(rad):
            v1 = ring[i * rad + j]
            v2 = ring[i * rad + (j + 1) % rad]
            v3 = ring[((i + 1) % seg) * rad + j]
            v4 = ring[((i + 1) % seg) * rad + (j + 1) % rad]
            bm.faces.new((v1, v2, v4, v3))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _new_obj(name, bm, mat)
    obj.location = (x, y, z)
    if rot:
        obj.rotation_euler = Euler(rot)
    return obj


def prism(name, points, h, z=0.0, mat=None):
    """Extruded polygon (points in x/y), base at z, mesh centred in x/y on
    the points' centroid (z runs 0..h in local space)."""
    bm = bmesh.new()
    c = sum((Vector((px, py)) for px, py in points), Vector((0.0, 0.0))) / len(points)
    verts = [bm.verts.new((px - c.x, py - c.y, 0.0)) for px, py in points]
    face = bm.faces.new(verts)
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    up = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=up, vec=(0, 0, h))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _new_obj(name, bm, mat)
    obj.location = (c.x, c.y, z)
    return obj


def _bake(obj):
    """Bake the object's world transform into its mesh, then reset the
    object to identity. The join operator must never depend on
    object-level transforms: with a rotated active object Blender bakes
    the other parts at the wrong position. After baking, every part is
    identity-placed and the join is a plain mesh merge."""
    obj.data.transform(obj.matrix_world)
    obj.location = (0.0, 0.0, 0.0)
    obj.rotation_euler = (0.0, 0.0, 0.0)
    obj.scale = (1.0, 1.0, 1.0)


def join(objs, name):
    """Merge objects into one mesh (materials become shared slots).
    Bakes each part's transform into its mesh first, so the result is
    independent of object-level transforms and depsgraph freshness."""
    bpy.context.view_layer.update()
    for o in objs:
        _bake(o)
    bpy.context.view_layer.update()
    if len(objs) == 1:
        objs[0].name = name
        return objs[0]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    out = bpy.context.view_layer.objects.active
    out.name = name
    return out


def triangulate(obj):
    """Triangulate once, here, so the exporter never triangulates (its fill order
    was not stable between runs; CITY-KIT-R008)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    bm.to_mesh(obj.data)
    bm.free()


AO_SAMPLES = 64
AO_DISTANCE_M = 1.0
_STYLE = load_style()
_CLASS_OF = {sw["id"]: sw["materialClass"] for sw in _STYLE["palette"]}


def bake_ao_to_vertex_colors(obj):
    """Bake ambient occlusion with Cycles (64 samples, 1.0 m) into the vertex colour layer
    `AO` (CITY-KIT-R006). The stored value is the occlusion mixed by the class `aoStrength` of
    the corner's swatch, `1 - aoStrength * (1 - ao)`, so a class with strength 0 stays white.
    The material multiplies it by the swatch colour at render time (CITY-RENDER-R001.2)."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = AO_SAMPLES
    scene.cycles.seed = 0
    scene.cycles.use_denoising = False
    scene.render.bake.target = "VERTEX_COLORS"
    scene.render.bake.use_clear = True
    world = scene.world or bpy.data.worlds.new("KitWorld")
    scene.world = world
    world.light_settings.distance = AO_DISTANCE_M
    mesh = obj.data
    for layer in list(mesh.color_attributes):
        mesh.color_attributes.remove(layer)
    layer = mesh.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
    mesh.color_attributes.active_color = layer
    mesh.color_attributes.render_color_index = mesh.color_attributes.find("AO")
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type="AO")
    layer = mesh.color_attributes["AO"]
    strengths = []
    for poly in mesh.polygons:
        mat = mesh.materials[poly.material_index] if mesh.materials else None
        cls = _CLASS_OF.get(mat.name if mat else "", "masonry")
        strengths.append(_STYLE["materialClasses"][cls]["aoStrength"])
    for poly, strength in zip(mesh.polygons, strengths):
        for loop in poly.loop_indices:
            ao = layer.data[loop].color[0]
            v = 1.0 - strength * (1.0 - ao)
            layer.data[loop].color = (v, v, v, 1.0)
    mesh.update()


def tri_count(obj):
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)


def origin_bottom(obj, cx=None, cy=None):
    """Pivot to the bounding box's bottom centre (or given x/y centre).
    Forces a depsgraph update so bound_box/matrix_world are current."""
    bpy.context.view_layer.update()
    bb = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    minz = min(v.z for v in bb)
    if cx is None:
        cx = sum(v.x for v in bb) / 8.0
    if cy is None:
        cy = sum(v.y for v in bb) / 8.0
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.scene.cursor.location = Vector((cx, cy, minz))
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")


def ensure_outdir(category):
    d = os.path.join(OUT_ROOT, category)
    os.makedirs(d, exist_ok=True)
    return d


# spec: CITY-KIT-R002 -- the module grid and the named sockets: the socket
# kinds a kit piece can carry, and the 0.5 m grid every socket sits on.
SOCKET_KINDS = (
    "door", "road_in", "road_out", "stack_top", "stack_bottom",
    "wall_l", "wall_r", "sign", "seat", "vehicle_spawn", "npc_spawn", "furniture",
)


def _grid_half(v):
    """The nearest multiple of 0.5 m (the socket grid of CITY-KIT-R002)."""
    return round(v * 2.0) / 2.0


def add_socket(parent, kind, direction, x=0.0, y=0.0, z=0.0, index=1):
    """One named socket empty under `parent` (CITY-KIT-R002).

    The empty is named for its kind and index — `socket`, a dot, the kind, a
    dot, the index — and carries `socket = {kind, dir}` as a custom property,
    so the exporter writes it as a glTF node with `extras.socket`. The
    direction arrives in the Blender frame (Z up) and is stored in the glTF
    frame (Y up) the exported node carries, because the exporter transforms
    node transforms but never the extras. The position is kept in world space
    whatever the parent transform is. Returns the empty.
    """
    if kind not in SOCKET_KINDS:
        raise ValueError("SOCKET_KIND_UNKNOWN: " + kind)
    empty = bpy.data.objects.new("%s.%s.%d" % ("socket", kind, index), None)
    empty.empty_display_type = "PLAIN_AXES"
    empty.empty_display_size = 0.25
    empty.location = (float(x), float(y), float(z))
    dx, dy, dz = (float(v) for v in direction)
    empty["socket"] = {"kind": kind, "dir": [dx, dz, -dy]}
    empty.parent = parent
    bpy.context.scene.collection.objects.link(empty)
    bpy.context.view_layer.update()
    empty.matrix_parent_inverse = parent.matrix_world.inverted()
    return empty


def export_glb(obj, path, category, sockets=()):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    # spec: CITY-KIT-R002 -- the socket empties leave with their piece.
    for empty in sockets:
        empty.select_set(True)
    bpy.context.view_layer.objects.active = obj
    ensure_outdir(category)
    bpy.ops.export_scene.gltf(
        filepath=path,
        use_selection=True,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_animations=False,
        export_skins=False,
        export_materials="EXPORT",
        export_extras=True,
        export_vertex_color="ACTIVE",
    )


def _union_ext(objs):
    """World-space extents of the parts' union, measured with a fresh
    depsgraph. Baseline for the join-mismatch guard in family()."""
    xs, ys, zs = [], [], []
    for p in objs:
        for v in p.data.vertices:
            c = p.matrix_world @ v.co
            xs.append(c.x)
            ys.append(c.y)
            zs.append(c.z)
    if not xs:
        return (0.0, 0.0, 0.0)
    return (round(max(xs) - min(xs), 3),
            round(max(ys) - min(ys), 3),
            round(max(zs) - min(zs), 3))


def family(fid, build_fn, category, lib=None, outdir=None, expect=None, material=None):
    """Build one family: assemble, pivot, export, report. Returns (report, obj).
    Builders receive the kitlib module as their single argument.
    expect: optional (dx, dy, dz) max extents used as a size guard in the
    export-time QA report."""
    objs = build_fn(lib)
    if not isinstance(objs, (list, tuple)):
        objs = [objs]
    bpy.context.view_layer.update()
    pre = _union_ext(objs)
    obj = join(objs, fid)
    triangulate(obj)
    origin_bottom(obj)
    obj.location = (0.0, 0.0, 0.0)  # export with the pivot at the world origin
    bpy.context.view_layer.update()  # refresh bound_box before measuring
    if material:
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.02)
        bpy.ops.object.mode_set(mode="OBJECT")
    bake_ao_to_vertex_colors(obj)
    tri = tri_count(obj)
    nmat = len(obj.data.materials)
    bb = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    ext = tuple(round(max(v[i] for v in bb) - min(v[i] for v in bb), 3) for i in (0, 1, 2))
    qa = []
    for i, lim in enumerate(ext):
        if abs(lim - pre[i]) > 0.02:
            qa.append(f"join-mismatch axis {i} {pre[i]:.2f}!={lim:.2f}m")
    if expect is not None:
        for i, lim in enumerate(expect):
            if ext[i] > lim + 0.05:
                qa.append(f"oversize {ext[i]:.1f}>{lim:.1f}m")
    obj.name = fid + ".lod0"  # CITY-KIT-R005: the exported node is the LOD0 level
    obj.data.name = fid + ".lod0"
    # spec: CITY-KIT-R002 -- the sockets the piece places: a building family
    # gets a door socket on the grid at its front, a tower family its stack
    # sockets. Every socket sits on the 0.5 m grid.
    sockets = []
    mins = [min(v[i] for v in bb) for i in (0, 1, 2)]
    maxs = [max(v[i] for v in bb) for i in (0, 1, 2)]
    cx = _grid_half((mins[0] + maxs[0]) / 2.0)
    cy = _grid_half((mins[1] + maxs[1]) / 2.0)
    if fid.startswith("building."):
        sockets.append(add_socket(obj, "door", (0.0, -1.0, 0.0), x=cx, y=_grid_half(mins[1]), z=0.0, index=1))
    if fid.startswith("tower."):
        sockets.append(add_socket(obj, "stack_bottom", (0.0, 0.0, -1.0), x=cx, y=cy, z=math.floor(mins[2] * 2.0) / 2.0, index=1))
        sockets.append(add_socket(obj, "stack_top", (0.0, 0.0, 1.0), x=cx, y=cy, z=math.floor(maxs[2] * 2.0) / 2.0, index=1))
    path = os.path.join(outdir or ensure_outdir(category), fid + ".glb")
    export_glb(obj, path, category, sockets)
    size = os.path.getsize(path)
    report = {
        "id": fid,
        "category": category,
        "file": f"city-assets/kit/{category}/{fid}.glb",
        "triangles": tri,
        "materials": nmat,
        "bytes": size,
        "bbox": list(ext),
        "path": path,
        "qa": qa,
        "material": material,
        "sockets": [
            # The report carries the glTF frame (Y up) the exported node has:
            # (x, y, z) in Blender becomes (x, z, -y) in the kit.
            {"kind": s["socket"]["kind"], "dir": list(s["socket"]["dir"]), "position": [s.location[0], s.location[2], -s.location[1]]}
            for s in sockets
        ],
    }
    for s in sockets:
        bpy.data.objects.remove(s, do_unlink=True)
    return report, obj


def build_specs(specs, family_ids, style):
    """Build each listed spec, seeded by its family id (CITY-KIT-R008), and drop it
    from the scene after export so the next family starts clean."""
    import random
    import zlib

    lib = sys.modules[__name__]
    reports = []
    for entry in specs:
        fid, fn, cat = entry[:3]
        if family_ids != "all" and fid not in family_ids:
            continue
        random.seed(zlib.crc32(fid.encode("utf-8")))
        expect = entry[3] if len(entry) > 3 else None
        options = entry[4] if len(entry) > 4 else {}  # `{"material": "<id>"}` binds a catalog material (CITY-KIT-R023.1)
        rep, obj = family(fid, fn, cat, lib, expect=expect, material=options.get("material"))
        reports.append(rep)
        bpy.data.objects.remove(obj, do_unlink=True)
        for block in (bpy.data.meshes, bpy.data.images):
            for b in list(block):
                if b.users == 0:
                    block.remove(b)
    return reports


def collect_reports(reports):
    """Aggregate the stage's family reports into the running log."""
    global _REPORTS
    for r in reports:
        _REPORTS.append(r)


_REPORTS = []


def report_dump():
    import json

    print("KIT_REPORT_JSON " + json.dumps(_REPORTS, indent=1))
    return list(_REPORTS)


_SHELF = {"y": 0.0}
_ROW = {}


def shelf_reset():
    """Clear the review shelf collection and its layout state."""
    global _SHELF, _ROW
    col = bpy.data.collections.get("KitShelf")
    if col:
        for o in list(col.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(col)
    _SHELF = {"y": 0.0}
    _ROW = {}


def shelf_add(obj, cat):
    """Copy a family onto the review shelf. Placement is adaptive: items in
    the same category share rows with gaps sized to the widest item so far,
    and rows wrap at 90 m — so nothing overlaps whatever the family size."""
    col = bpy.data.collections.get("KitShelf")
    if col is None:
        col = bpy.data.collections.new("KitShelf")
        bpy.context.scene.collection.children.link(col)
    copy = obj.copy()
    copy.data = obj.data.copy()
    copy.name = "shelf_" + obj.name
    col.objects.link(copy)

    bb = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    ex = max(v.x for v in bb) - min(v.x for v in bb)
    ey = max(v.y for v in bb) - min(v.y for v in bb)
    ez = max(v.z for v in bb) - min(v.z for v in bb)

    gap = 1.2
    st = _ROW.get(cat)
    if st is None:
        st = _ROW[cat] = {"x": 0.0, "y": _SHELF["y"], "pitch": 0.0, "depth": 0.0}
    if st["x"] + ex > 90.0 and st["x"] > 0.0:
        st["y"] += st["depth"] + 1.5
        st["x"] = 0.0
        st["pitch"] = 0.0
    st["pitch"] = max(st["pitch"], ex)
    st["depth"] = max(st["depth"], ey, ez)
    copy.location = (st["x"] + ex / 2.0, st["y"] + ey / 2.0, 0.0)
    st["x"] += st["pitch"] + gap
    _SHELF["y"] = st["y"] + st["depth"] + 1.5
    return copy


def clear_stage():
    """Remove non-shelf scene objects (the stage built everything fresh)."""
    keep = {"KitShelf"}
    for obj in list(bpy.data.objects):
        linked = any(c.name in keep for c in obj.users_collection)
        if not linked and obj.type == "MESH":
            bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        if col.name.startswith("stage_"):
            bpy.data.collections.remove(col)
