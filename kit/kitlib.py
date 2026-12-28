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
import numpy as np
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


# spec: CITY-KIT-R003 -- the bevel of the kit: one Bevel modifier per object,
# its width and its segments following the material class of the style.
def apply_bevel(obj, material_class):
    """The one Bevel modifier of one object (CITY-KIT-R003).

    The width and the segments come from the material class entry of the
    style; the limit is the 30 degree angle and the normals harden at the
    bevel. A class of zero width carries no modifier and records 0/0.
    Returns the record the build report carries.
    """
    entry = _STYLE["materialClasses"][material_class]
    width = float(entry["bevelWidthM"])
    segments = int(entry["bevelSegments"])
    if width > 0.0:
        mod = obj.modifiers.new(name="bevel", type="BEVEL")
        mod.width = width
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(30.0)
        # harden_normals fills the bevel's corner normals through an
        # order-dependent C++ pass: the same mesh evaluates to different
        # normals run to run, which flips the exporter's vertex merge and
        # breaks the byte-identical builds of CITY-KIT-R008. The modifier is
        # applied without it and _snap rebuilds the same hardened look in pure
        # Python from the snapped geometry, so two builds write identical
        # normals (CITY-KIT-R008).
        mod.harden_normals = False
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.modifier_apply(modifier=mod.name)
        _snap(obj)
    return {"materialClass": material_class, "width": entry["bevelWidthM"], "segments": segments}


def _snap(obj, grid=1e-5):
    """Round the bevelled mesh onto a fixed grid and rebuild its normals
    (CITY-KIT-R008).

    The bevel evaluates new corner positions in mesh evaluation order, so a
    permutation of faces between runs leaves last-bit differences behind. The
    exporter merges vertices on exact bit equality over (position, normal,
    color) rows, so that noise flips merge decisions and the vertex counts
    wobble run to run. Snapping the positions to a 10 um grid removes the
    positional noise; _canonicalize rebuilds the mesh so the stored face and
    corner order cannot differ between runs; the hardened normals are then
    rebuilt from the canonical geometry in pure Python, because the bevel's
    own normal pass is order-dependent and cannot be snapped into agreement
    (its wobble is larger than any grid that stays invisible).
    """
    me = obj.data
    for v in me.vertices:
        v.co = (
            round(v.co.x / grid) * grid,
            round(v.co.y / grid) * grid,
            round(v.co.z / grid) * grid,
        )
    obj.data = _canonicalize(me)
    _split_normals(obj.data)


# spec: CITY-KIT-R008 -- the applied bevel stores some faces with an
# order-dependent corner rotation and face order; the exporter's index buffer
# follows the stored order, so two builds write different index buffers over
# identical geometry. This rebuilds the mesh canonically: every face's corners
# start at its lowest vertex index and the faces are sorted, with the
# per-corner UV and colour data rotated along with their corners.
def _canonicalize(me):
    """Rebuild `me`'s content into a new mesh in canonical order."""
    nloops = len(me.loops)
    uv_snap = []
    for layer in me.uv_layers:
        arr = np.empty(nloops * 2, dtype=np.float32)
        layer.data.foreach_get("uv", arr)
        uv_snap.append((layer.name, arr))
    col_snap = []
    for layer in me.color_attributes:
        if layer.domain != "CORNER":
            continue
        arr = np.empty(nloops * 4, dtype=np.float32)
        layer.data.foreach_get("color", arr)
        col_snap.append((layer.name, layer.data_type, arr))
    faces = []
    for p in me.polygons:
        vs = list(p.vertices)
        first = vs.index(min(vs))
        faces.append(vs[first:] + vs[:first])
    order = sorted(range(len(faces)), key=lambda i: tuple(faces[i]))
    faces = [faces[i] for i in order]
    perm_list = []
    for old_i in order:
        p = me.polygons[old_i]
        vs = list(p.vertices)
        t = len(vs)
        first = vs.index(min(vs))
        for j in range(t):
            perm_list.append(p.loop_start + (first + j) % t)
    perm = np.asarray(perm_list, dtype=np.int64)
    new = bpy.data.meshes.new(me.name)
    new.from_pydata([tuple(v.co) for v in me.vertices], [], faces)
    for m in me.materials:
        new.materials.append(m)
    new.update()
    for new_i, old_i in enumerate(order):
        src = me.polygons[old_i]
        dst = new.polygons[new_i]
        dst.material_index = src.material_index
        dst.use_smooth = src.use_smooth
    for name, arr in uv_snap:
        layer = new.uv_layers.new(name=name)
        out = np.empty(nloops * 2, dtype=np.float32)
        out[:] = arr.reshape(nloops, 2)[perm].reshape(-1)
        layer.data.foreach_set("uv", out)
    for name, data_type, arr in col_snap:
        layer = new.color_attributes.new(name=name, type=data_type, domain="CORNER")
        out = np.empty(nloops * 4, dtype=np.float32)
        out[:] = arr.reshape(nloops, 4)[perm].reshape(-1)
        layer.data.foreach_set("color", out)
    new.update()
    return new


# spec: CITY-KIT-R008 -- the bevel's harden_normals fills custom corner
# normals through an order-dependent C++ path; this rebuilds the same intent
# (smooth within a surface, hard across a sharp edge) deterministically.
_SHARP_COS = math.cos(math.radians(30.0))


def _split_normals(me):
    """Set deterministic split normals on one mesh (CITY-KIT-R008).

    Face normals come from the snapped vertices with Newell's method; faces
    joined by an edge whose dihedral angle is at most 30 degrees share a
    smoothing group (union-find), and each corner averages the face normals of
    the group's faces that meet that corner. Pure Python over a fixed iteration
    order, so two builds write identical normals.
    """
    nf = len(me.polygons)
    fn = [Vector((0.0, 0.0, 0.0)) for _ in range(nf)]
    for poly in me.polygons:
        vs = list(poly.vertices)
        m = len(vs)
        # Start the Newell cycle at the lowest vertex index: the stored
        # winding may be any rotation of the same cycle, and the float
        # summation order must not depend on which rotation Blender kept.
        first = vs.index(min(vs))
        if first:
            vs = vs[first:] + vs[:first]
        n = fn[poly.index]
        for i in range(m):
            a = me.vertices[vs[i]].co
            b = me.vertices[vs[(i + 1) % m]].co
            n.x += (a.y - b.y) * (a.z + b.z)
            n.y += (a.z - b.z) * (a.x + b.x)
            n.z += (a.x - b.x) * (a.y + b.y)
        if n.length_squared > 0.0:
            n.normalize()
    edge_faces = {}
    for poly in me.polygons:
        for ek in poly.edge_keys:
            edge_faces.setdefault(ek, []).append(poly.index)
    parent = list(range(nf))

    def find(x):
        root = x
        while parent[root] != root:
            root = parent[root]
        while parent[x] != root:
            parent[x], x = root, parent[x]
        return root

    for ek in sorted(edge_faces):
        faces = edge_faces[ek]
        if len(faces) != 2:
            continue
        a, b = faces
        if fn[a].length_squared == 0.0 or fn[b].length_squared == 0.0:
            continue
        if fn[a].dot(fn[b]) >= _SHARP_COS:
            ra, rb = find(a), find(b)
            if ra != rb:
                parent[rb] = ra
    gv_rows = {}
    for poly in me.polygons:
        root = find(poly.index)
        n = fn[poly.index]
        row = (n.x, n.y, n.z)
        for vi in poly.vertices:
            gv_rows.setdefault((root, vi), []).append(row)
    gv = {}
    for key in sorted(gv_rows):
        rows = sorted(gv_rows[key])
        acc = Vector((0.0, 0.0, 0.0))
        for x, y, z in rows:
            acc.x += x
            acc.y += y
            acc.z += z
        if acc.length_squared > 0.0:
            acc.normalize()
        gv[key] = acc
    loop_poly = {}
    for poly in me.polygons:
        start = poly.loop_start
        for k in range(poly.loop_total):
            loop_poly[start + k] = poly.index
    out = []
    for li, loop in enumerate(me.loops):
        acc = gv.get((find(loop_poly[li]), loop.vertex_index))
        if acc is not None and acc.length_squared > 0.0:
            out.append((acc.x, acc.y, acc.z))
        else:
            out.append((0.0, 0.0, 1.0))
    me.normals_split_custom_set(out)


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
    # spec: CITY-KIT-R008 -- join and triangulate store the loops in an order
    # that varies run to run, and the bake writes the AO layer in the stored
    # order, so the baked colours wobble before any bevel runs. Canonicalise
    # the mesh first: the bake then sees the same input in every build.
    obj.data = _canonicalize(obj.data)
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
    # spec: CITY-KIT-R003 -- the bevel of the piece: the class of the
    # dominant material slot (the slot with the most faces) pins the width
    # and the segments of the one Bevel modifier the object carries.
    bevel = None
    if obj.data.materials:
        counts = [0] * len(obj.data.materials)
        for poly in obj.data.polygons:
            counts[poly.material_index] += 1
        dominant = max(range(len(counts)), key=lambda i: counts[i])
        dominant_mat = obj.data.materials[dominant]
        if dominant_mat is not None and dominant_mat.name in _CLASS_OF:
            bevel = apply_bevel(obj, _CLASS_OF[dominant_mat.name])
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
        "bevel": bevel,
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
