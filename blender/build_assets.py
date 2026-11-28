"""
Builds every BUBBLOE 3D asset and exports glTF for the web runtime.

    blender --background --python blender/build_assets.py

Outputs
    blender/<name>.blend           editable source per asset
    public/models/<name>.glb       runtime asset
    blender/previews/<name>.png    render, so the asset can be reviewed

GEOMETRY PROVENANCE — read before changing numbers.

The can is built to published 250 ml "sleek" beverage-can dimensions
(53 mm body, 134 mm tall, 200-series end). Standard can geometry is industry
spec, not brand packaging, so building it invents nothing.

The LABEL is a separate material slot. It currently takes the existing product
photographs from public/images, which are flat product shots and not dieline
artwork — they will distort where they wrap. That is a deliberate stand-in
chosen to get scenes moving; replace with real artwork when REQ-01 and REQ-02
land. See documentation/ASSET-MANIFEST.md.
"""

import math
import os
import sys

import bpy
import bmesh

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.path.join(ROOT, "public", "models")
PREVIEWS = os.path.join(ROOT, "blender", "previews")

# Can dimensions, metres (glTF is metres).
# Measured off the product renders in public/images rather than guessed: the
# can there is 360 px wide and 740 px tall, a height:width ratio of 2.06. The
# first pass used a 250 ml "sleek" can (ratio 2.53) which read far too narrow
# and tall next to the real pack. These numbers are a 330 ml slim can.
BODY_R = 0.0315          # 63 mm diameter
HEIGHT = 0.130           # 130 mm, ratio 2.06
NECK_R = 0.0255

# The printed label runs from just above the base rim right up over the
# shoulder, as it does on the real can - not a short band round the middle.
LABEL_Z0 = 0.009
LABEL_Z1 = 0.1252


# --------------------------------------------------------------------------
# helpers
# --------------------------------------------------------------------------

def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.engine = "BLENDER_EEVEE_NEXT"


def pbr(name, color, metallic=0.0, roughness=0.5, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        b.inputs["Transmission Weight"].default_value = 0.92
        # EEVEE Next (4.2+) renamed this; blend_method alone leaves glass opaque.
        if hasattr(mat, "surface_render_method"):
            mat.surface_render_method = "BLENDED"
        else:
            mat.blend_method = "BLEND"
        mat.use_backface_culling = False
    return mat


def textured(name, image_path, roughness=0.45):
    """Material whose base colour is an image, used for the can label."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Metallic"].default_value = 0.0
    if os.path.exists(image_path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(image_path)
        tex.location = (-400, 200)
        nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    return mat


def shade_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def export(objs, name):
    os.makedirs(MODELS, exist_ok=True)
    os.makedirs(os.path.join(ROOT, "blender"), exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    blend = os.path.join(ROOT, "blender", f"{name}.blend")
    glb = os.path.join(MODELS, f"{name}.glb")
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(
        filepath=glb, export_format="GLB", use_selection=True,
        export_apply=True, export_yup=True,
    )
    kb = os.path.getsize(glb) / 1024
    tris = sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons
               if hasattr(o.data, "polygons"))
    print(f"ASSET {name} tris={tris} kb={kb:.1f}")
    return glb


def aim_at(obj, target):
    """
    Point an object at a target with a Track-To constraint.

    Hand-rolled Euler aiming was used here first and every render came back
    empty because the camera was facing away. A constraint is the reliable
    way to do this in Blender.
    """
    c = obj.constraints.new("TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"


def preview(name, target_z=0.07, dist=0.45):
    """Three-quarter studio render so the asset can actually be looked at."""
    os.makedirs(PREVIEWS, exist_ok=True)
    scn = bpy.context.scene

    target = bpy.data.objects.new("PreviewTarget", None)
    target.location = (0.0, 0.0, target_z)
    scn.collection.objects.link(target)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 70
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    scn.collection.objects.link(cam)
    cam.location = (dist * 0.85, -dist, target_z + dist * 0.42)
    aim_at(cam, target)
    scn.camera = cam

    world = bpy.data.worlds.new("W")
    world.use_nodes = True
    # Metals show what they reflect. With a near-black world the lid came out
    # as a flat black disc; this gives it a room to pick up.
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.26, 0.27, 0.30, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    scn.world = world

    s = max(dist, 0.4)
    for mul, energy_per_m2, size in (
        ((1.1, -1.1, 1.5), 62, 1.3),
        ((-1.5, -0.5, 0.9), 34, 1.5),
        ((0.0, 1.5, 1.1), 26, 1.1),
    ):
        loc = (mul[0] * s, mul[1] * s, target_z + mul[2] * s * 0.5)
        energy = energy_per_m2 * (s ** 2)
        size = size * s
        ld = bpy.data.lights.new("K", type="AREA")
        ld.energy = energy
        ld.size = size
        lo = bpy.data.objects.new("K", ld)
        lo.location = loc
        scn.collection.objects.link(lo)
        aim_at(lo, target)

    # Blender 4.x defaults to the AgX view transform, which rolls off and
    # desaturates highlights hard. On a bright printed label that reads as a
    # washed-out can even though the texture itself is fully saturated.
    # Standard shows the artwork's real colour, which is the point of a
    # product preview.
    scn.view_settings.view_transform = "Standard"
    scn.view_settings.look = "None"
    scn.view_settings.exposure = -0.35

    # The world stays bright so the metal has something to reflect, but the
    # camera should not see grey card. A dark backdrop gives the product shot
    # its black studio background while reflections keep working.
    bpy.ops.mesh.primitive_plane_add(size=max(dist * 14, 6.0),
                                     location=(0.0, dist * 2.2, 0.0))
    back = bpy.context.active_object
    back.name = "PreviewBackdrop"
    back.rotation_euler = (math.radians(90), 0.0, 0.0)
    bk = bpy.data.materials.new("MAT_Backdrop")
    bk.use_nodes = True
    bk.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.008, 0.008, 0.010, 1)
    bk.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.98
    back.data.materials.append(bk)

    bpy.ops.mesh.primitive_plane_add(size=max(dist * 14, 6.0), location=(0.0, 0.0, 0.0))
    floor = bpy.context.active_object
    floor.name = "PreviewFloor"
    floor.data.materials.append(bk)

    scn.render.resolution_x = 640
    scn.render.resolution_y = 640
    scn.render.film_transparent = False
    scn.render.filepath = os.path.join(PREVIEWS, f"{name}.png")
    bpy.ops.render.render(write_still=True)


# --------------------------------------------------------------------------
# can
# --------------------------------------------------------------------------

# Half-silhouette, base centre up to lid centre. A real can is a long
# straight body with a short, fast shoulder near the top - not the long gentle
# taper the first version had.
CAN_PROFILE = [
    (0.0, 0.0, 0.0055),           # base centre, domed upward
    (0.0210, 0.0, 0.0),           # base contact ring
    (0.0300, 0.0, 0.0040),        # base rim roll
    (BODY_R, 0.0, 0.0090),        # body starts
    (BODY_R, 0.0, 0.1105),        # body ends - straight all the way
    (0.0305, 0.0, 0.1165),        # shoulder, short and fast
    (0.0285, 0.0, 0.1215),
    (NECK_R, 0.0, 0.1255),        # neck
    (NECK_R + 0.0012, 0.0, 0.1285),  # rim bead rolls outward
    (NECK_R + 0.0014, 0.0, HEIGHT - 0.0012),  # top of the seam
    (NECK_R - 0.0008, 0.0, HEIGHT),  # seam crown
    (NECK_R - 0.0030, 0.0, HEIGHT - 0.0014),  # countersink wall, drops in
    (NECK_R - 0.0052, 0.0, HEIGHT - 0.0042),  # bottom of the countersink
    (NECK_R - 0.0120, 0.0, HEIGHT - 0.0050),  # recessed end panel
    (0.0, 0.0, HEIGHT - 0.0038),  # panel domes slightly to the centre
]


def build_can(label_image=None, name="can"):
    mesh = bpy.data.meshes.new("Can_Body_Mesh")
    obj = bpy.data.objects.new("Can_Body", mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    verts = [bm.verts.new(p) for p in CAN_PROFILE]
    for a, b in zip(verts, verts[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(
        bm, geom=bm.verts[:] + bm.edges[:], axis=(0, 0, 1), cent=(0, 0, 0),
        dvec=(0, 0, 0), angle=math.tau, steps=64, use_merge=True,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    shade_smooth(obj)

    alu = pbr("MAT_Aluminium", (0.86, 0.87, 0.89), 1.0, 0.24)
    label = (textured("MAT_Label", label_image) if label_image
             else pbr("MAT_Label", (0.85, 0.29, 0.07), 0.15, 0.45))
    lid = pbr("MAT_Lid", (0.80, 0.81, 0.83), 0.92, 0.30)
    for m in (alu, label, lid):
        obj.data.materials.append(m)

    for p in obj.data.polygons:
        z = p.center[2]
        p.material_index = 1 if LABEL_Z0 < z < LABEL_Z1 else (2 if z > 0.1258 else 0)

    # UVs for the label band, computed directly rather than with
    # uv.cylinder_project: the operator's scale_to_bounds blew the artwork up
    # to roughly six times its proper size, so only one letter was visible.
    # Here u goes exactly once around the can and v spans the label height.
    md = obj.data
    uv = md.uv_layers.new(name="UVMap") if not md.uv_layers else md.uv_layers.active
    Z0, Z1 = LABEL_Z0, LABEL_Z1
    for poly in md.polygons:
        if poly.material_index != 1:
            for li in poly.loop_indices:
                uv.data[li].uv = (0.0, 0.0)
            continue
        idx = list(poly.loop_indices)
        us, vs = [], []
        for li in idx:
            co = md.vertices[md.loops[li].vertex_index].co
            us.append(math.atan2(co.y, co.x) / math.tau + 0.5)
            vs.append((co.z - Z0) / (Z1 - Z0))
        # Faces crossing the wrap seam would otherwise stretch the whole label
        # backwards across the can; lift the low side by one turn.
        if max(us) - min(us) > 0.5:
            us = [u + 1.0 if u < 0.5 else u for u in us]
        for li, u, v in zip(idx, us, vs):
            uv.data[li].uv = (u, v)

    # Pull tab. A can tab is a flat stamped ring lying ON the end panel, held
    # by a rivet - the previous torus floated above the lid and read as a dark
    # doughnut. Origin stays on the rivet so it can be animated open.
    tab_mat = pbr("MAT_Tab", (0.83, 0.84, 0.86), 0.92, 0.26)
    lid_z = HEIGHT - 0.0046

    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.0062, minor_radius=0.0016,
        major_segments=24, minor_segments=8, location=(0, 0, 0),
    )
    tab = bpy.context.active_object
    tab.name = "Can_Tab"
    tab.scale = (1.0, 1.55, 0.34)
    bpy.ops.object.transform_apply(scale=True)
    tab.location = (0.0, 0.0055, lid_z + 0.0012)
    tab.data.materials.append(tab_mat)
    shade_smooth(tab)
    tab.parent = obj

    bpy.ops.mesh.primitive_cylinder_add(radius=0.0016, depth=0.0016, vertices=12,
                                        location=(0.0, 0.0, lid_z + 0.0010))
    rivet = bpy.context.active_object
    rivet.name = "Can_Rivet"
    rivet.data.materials.append(tab_mat)
    shade_smooth(rivet)
    rivet.parent = obj

    # Scored opening panel, sunk a hair below the end so it catches a shadow
    # line the way the real score does.
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0098, depth=0.0006, vertices=28,
                                        location=(0.0, -0.0088, lid_z - 0.0004))
    score = bpy.context.active_object
    score.name = "Can_Score"
    score.scale = (1.0, 0.72, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    score.data.materials.append(pbr("MAT_Score", (0.74, 0.75, 0.77), 0.9, 0.38))
    shade_smooth(score)
    score.parent = obj

    return [obj, tab, rivet, score]


# --------------------------------------------------------------------------
# fridge
# --------------------------------------------------------------------------

def box(name, size, loc, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    return o


def beveled(name, size, loc, material, width=0.005, segments=3):
    """
    A box with its edges taken off.

    Perfectly sharp 90-degree edges are the clearest tell that something was
    modelled rather than photographed: real sheet metal and mouldings always
    carry a small radius that catches a highlight. Every cabinet part goes
    through here.
    """
    o = box(name, size, loc, material)
    m = o.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(40)
    shade_smooth(o)
    return o


def tube(name, radius, depth, loc, material, axis="Z", verts=20):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth,
                                        vertices=verts, location=loc)
    o = bpy.context.active_object
    o.name = name
    if axis == "X":
        o.rotation_euler = (0, math.radians(90), 0)
    elif axis == "Y":
        o.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.transform_apply(rotation=True)
    o.data.materials.append(material)
    shade_smooth(o)
    return o


def emissive(name, colour, strength):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value = (colour[0], colour[1], colour[2], 1.0)
    em.inputs[1].default_value = strength
    nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    return mat


def build_fridge():
    """
    Upright glass-door merchandiser cooler.

    Rebuilt from a stack of plain cubes into something that reads as a real
    appliance. What was missing and now is not:

      * bevels on every edge - the main reason the first pass looked like CG
      * door furniture: tubular handles, hinge barrels, a rubber gasket
      * a lit header panel, the way a shop cooler is branded
      * glass shelves with a front trim strip rather than solid slabs
      * LED strips under each shelf, not a single bar at the top
      * kickplate, vent grille and levelling feet at the base
      * a pale interior liner, so the cabinet bounces light instead of
        swallowing it

    The door origins still sit ON THE HINGE EDGE; that is what lets a scene
    swing them properly rather than spinning them about their centres.
    """
    steel = pbr("MAT_Fridge_Steel", (0.30, 0.31, 0.33), 0.95, 0.34)
    dark = pbr("MAT_Fridge_Shell", (0.045, 0.046, 0.050), 0.60, 0.42)
    alu = pbr("MAT_Fridge_Alu", (0.72, 0.73, 0.76), 1.00, 0.22)
    liner = pbr("MAT_Fridge_Liner", (0.62, 0.65, 0.70), 0.10, 0.46)
    rubber = pbr("MAT_Fridge_Gasket", (0.025, 0.025, 0.028), 0.0, 0.80)
    glass = pbr("MAT_Fridge_Glass", (0.82, 0.88, 0.92), 0.0, 0.03, alpha=0.12)
    led = emissive("MAT_Fridge_LED", (0.82, 0.91, 1.00), 7.0)
    header = emissive("MAT_Fridge_Header", (1.00, 0.29, 0.07), 1.9)

    W, D, H = 0.72, 0.66, 1.98
    objs = []

    # --- cabinet shell ----------------------------------------------------
    objs.append(beveled("Fridge_Side_L", (0.040, D, H - 0.10),
                        (-W / 2, 0, (H - 0.10) / 2 + 0.10), dark))
    objs.append(beveled("Fridge_Side_R", (0.040, D, H - 0.10),
                        (W / 2, 0, (H - 0.10) / 2 + 0.10), dark))
    objs.append(beveled("Fridge_Top", (W, D, 0.055), (0, 0, H - 0.028), dark))
    objs.append(beveled("Fridge_Back", (W - 0.08, 0.035, H - 0.20),
                        (0, D / 2 - 0.02, (H - 0.20) / 2 + 0.14), liner))

    # Pale liner so the interior bounces the LED light instead of eating it.
    objs.append(beveled("Fridge_Liner_L", (0.016, D - 0.10, H - 0.30),
                        (-W / 2 + 0.028, -0.02, (H - 0.30) / 2 + 0.16), liner))
    objs.append(beveled("Fridge_Liner_R", (0.016, D - 0.10, H - 0.30),
                        (W / 2 - 0.028, -0.02, (H - 0.30) / 2 + 0.16), liner))
    objs.append(beveled("Fridge_Liner_Floor", (W - 0.09, D - 0.10, 0.018),
                        (0, -0.02, 0.165), liner))

    # --- base: plinth, kickplate, vent slots, levelling feet ---------------
    objs.append(beveled("Fridge_Plinth", (W, D, 0.095), (0, 0, 0.105), dark))
    objs.append(beveled("Fridge_Kickplate", (W - 0.02, 0.018, 0.070),
                        (0, -D / 2 + 0.004, 0.100), steel))
    for i in range(9):
        objs.append(beveled("Fridge_Vent_%02d" % (i + 1), (0.052, 0.010, 0.008),
                            (-0.28 + i * 0.07, -D / 2 - 0.004, 0.100), dark,
                            width=0.0015, segments=2))
    for sx in (-1, 1):
        for sy in (-1, 1):
            nm = "Fridge_Foot_%s%s" % ("L" if sx < 0 else "R", "F" if sy < 0 else "B")
            objs.append(tube(nm, 0.018, 0.058,
                             (sx * (W / 2 - 0.05), sy * (D / 2 - 0.07), 0.029), steel))

    # --- lit header panel --------------------------------------------------
    objs.append(beveled("Fridge_Header_Housing", (W, D * 0.55, 0.165),
                        (0, -D * 0.2, H - 0.14), dark))
    objs.append(beveled("Fridge_Header_Panel", (W - 0.07, 0.012, 0.105),
                        (0, -D / 2 + 0.012, H - 0.14), header, width=0.003))

    # --- shelves: glass, front trim, LED beneath each -----------------------
    for i, z in enumerate((0.40, 0.76, 1.12, 1.48), start=1):
        objs.append(beveled("Fridge_Shelf_%02d" % i, (W - 0.105, D - 0.145, 0.013),
                            (0, -0.012, z), glass, width=0.003))
        objs.append(beveled("Fridge_Shelf_Trim_%02d" % i, (W - 0.105, 0.016, 0.026),
                            (0, -(D - 0.145) / 2 - 0.012, z + 0.004), alu, width=0.003))
        objs.append(beveled("Fridge_LED_%02d" % i, (W - 0.16, 0.020, 0.010),
                            (0, -(D - 0.20) / 2, z - 0.016), led, width=0.002))
    objs.append(beveled("Fridge_LED_Top", (W - 0.16, 0.020, 0.010),
                        (0, -(D - 0.20) / 2, H - 0.26), led, width=0.002))

    # --- doors -------------------------------------------------------------
    # Built at the origin, mesh shifted so the object origin lands on the
    # hinge edge, then positioned. Rotating Z then swings the door correctly.
    for side, sign in (("L", -1), ("R", 1)):
        dw = W / 2
        dh = H - 0.42
        dz = 0.20 + dh / 2

        frame = beveled("Fridge_Door_%s_Frame" % side, (dw, 0.042, dh), (0, 0, 0), alu, width=0.004)
        pane = beveled("Fridge_Door_%s_Glass" % side, (dw - 0.075, 0.016, dh - 0.09), (0, 0, 0), glass, width=0.002)
        seal = beveled("Fridge_Door_%s_Gasket" % side, (dw - 0.012, 0.016, dh - 0.014), (0, 0.022, 0), rubber, width=0.003)

        handle_x = sign * (dw - 0.055)
        handle = tube("Fridge_Door_%s_Handle" % side, 0.013, dh * 0.56, (handle_x, -0.045, 0), alu)
        grip_a = tube("Fridge_Door_%s_HandleMount_A" % side, 0.009, 0.045,
                      (handle_x, -0.024, dh * 0.26), alu, axis="Y")
        grip_b = tube("Fridge_Door_%s_HandleMount_B" % side, 0.009, 0.045,
                      (handle_x, -0.024, -dh * 0.26), alu, axis="Y")
        hinge_a = tube("Fridge_Door_%s_Hinge_1" % side, 0.013, 0.052,
                       (-sign * (dw / 2 - 0.004), 0.0, dh * 0.40), steel)
        hinge_b = tube("Fridge_Door_%s_Hinge_2" % side, 0.013, 0.052,
                       (-sign * (dw / 2 - 0.004), 0.0, -dh * 0.40), steel)

        parts = [pane, seal, handle, grip_a, grip_b, hinge_a, hinge_b]

        # Shift every mesh so x = 0 becomes the hinge edge.
        for ob in [frame] + parts:
            for v in ob.data.vertices:
                v.co.x -= sign * dw / 2

        for part in parts:
            part.parent = frame

        frame.location = (sign * W / 2, -D / 2 + 0.012, dz)
        objs.append(frame)
        objs.extend(parts)

    return objs

def build_props():
    objs = []

    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.038, segments=32, ring_count=16, location=(0, 0, 0.038))
    peach = bpy.context.active_object
    peach.name = "Prop_Peach"
    peach.scale = (1.0, 1.0, 0.92)
    bpy.ops.object.transform_apply(scale=True)
    peach.data.materials.append(pbr("MAT_Peach", (0.95, 0.58, 0.32), 0.0, 0.55))
    shade_smooth(peach)
    objs.append(peach)

    bpy.ops.mesh.primitive_cylinder_add(radius=0.004, depth=0.12, vertices=12, location=(0.12, 0, 0.004))
    pod = bpy.context.active_object
    pod.name = "Prop_VanillaPod"
    pod.rotation_euler = (0, math.radians(90), 0)
    pod.data.materials.append(pbr("MAT_VanillaPod", (0.18, 0.11, 0.07), 0.0, 0.6))
    shade_smooth(pod)
    objs.append(pod)

    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.03, subdivisions=1, location=(-0.12, 0, 0.03))
    leaf = bpy.context.active_object
    leaf.name = "Prop_MintLeaf"
    leaf.scale = (1.3, 0.75, 0.12)
    bpy.ops.object.transform_apply(scale=True)
    leaf.data.materials.append(pbr("MAT_MintLeaf", (0.33, 0.72, 0.45), 0.0, 0.5))
    objs.append(leaf)

    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.026, subdivisions=1, location=(0, 0.14, 0.026))
    ice = bpy.context.active_object
    ice.name = "Prop_IceCrystal"
    ice.data.materials.append(pbr("MAT_Ice", (0.82, 0.92, 0.98), 0.0, 0.08, alpha=0.5))
    objs.append(ice)

    for i, x in enumerate((-0.05, -0.02, 0.01)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.013, segments=16, ring_count=10,
                                             location=(x, -0.13, 0.013))
        b = bpy.context.active_object
        b.name = f"Prop_Berry_{i + 1:02d}"
        b.data.materials.append(pbr("MAT_Berry", (0.42, 0.16, 0.55), 0.0, 0.4))
        shade_smooth(b)
        objs.append(b)

    return objs


# --------------------------------------------------------------------------
# crate
# --------------------------------------------------------------------------

def build_crate():
    mat = pbr("MAT_Crate", (0.13, 0.12, 0.11), 0.2, 0.65)
    rim = pbr("MAT_Crate_Rim", (0.85, 0.29, 0.07), 0.3, 0.45)
    W, D, H = 0.20, 0.14, 0.085
    objs = [
        box("Crate_Floor", (W, D, 0.008), (0, 0, 0.004), mat),
        box("Crate_Wall_F", (W, 0.008, H), (0, -D / 2, H / 2), mat),
        box("Crate_Wall_B", (W, 0.008, H), (0, D / 2, H / 2), mat),
        box("Crate_Wall_L", (0.008, D, H), (-W / 2, 0, H / 2), mat),
        box("Crate_Wall_R", (0.008, D, H), (W / 2, 0, H / 2), mat),
        box("Crate_Rim", (W + 0.004, D + 0.004, 0.006), (0, 0, H), rim),
    ]
    return objs


# --------------------------------------------------------------------------
# vending machine
# --------------------------------------------------------------------------

def build_vending():
    shell = pbr("MAT_Vend_Shell", (0.08, 0.08, 0.09), 0.7, 0.4)
    trim = pbr("MAT_Vend_Trim", (0.85, 0.29, 0.07), 0.4, 0.35)
    glass = pbr("MAT_Vend_Glass", (0.75, 0.82, 0.85), 0.0, 0.05, alpha=0.15)
    coil = pbr("MAT_Vend_Coil", (0.6, 0.61, 0.63), 1.0, 0.3)

    W, D, H = 0.90, 0.70, 1.85
    objs = [
        box("Vend_Back", (W, 0.05, H), (0, D / 2, H / 2), shell),
        box("Vend_Side_L", (0.06, D, H), (-W / 2, 0, H / 2), shell),
        box("Vend_Side_R", (0.06, D, H), (W / 2, 0, H / 2), shell),
        box("Vend_Top", (W, D, 0.07), (0, 0, H), shell),
        box("Vend_Header", (W, 0.06, 0.22), (0, -D / 2, H - 0.14), trim),
        box("Vend_Glass", (W - 0.14, 0.02, H - 0.70), (0, -D / 2 + 0.03, 0.98), glass),
        box("Vend_Tray", (W - 0.20, D - 0.22, 0.05), (0, -0.04, 0.22), shell),
        box("Vend_Tray_Lip", (W - 0.20, 0.02, 0.10), (0, -D / 2 + 0.12, 0.27), trim),
    ]
    for i, z in enumerate((0.62, 0.94, 1.26, 1.56), start=1):
        objs.append(box(f"Vend_Shelf_{i:02d}", (W - 0.16, D - 0.14, 0.012), (0, 0.02, z), shell))
        for j, x in enumerate((-0.24, 0.0, 0.24), start=1):
            bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.26, vertices=12,
                                                location=(x, 0.06, z + 0.14))
            c = bpy.context.active_object
            c.name = f"Vend_Coil_{i:02d}_{j}"
            c.rotation_euler = (math.radians(90), 0, 0)
            c.data.materials.append(coil)
            objs.append(c)
    return objs


# --------------------------------------------------------------------------

def stage(name, builder, preview_z, preview_dist):
    reset()
    objs = builder()
    export(objs, name)
    preview(name, preview_z, preview_dist)


def main():
    # One can per flavour, wrapped with the dieline artwork from
    # blender/make_labels.py. These replaced the product photographs, which
    # were pictures OF a can and smeared when wrapped onto one.
    textures = os.path.join(ROOT, "public", "textures")
    for slug in ("pure-vanilla", "peach-surge", "minty-motion", "berry-blast"):
        reset()
        label = os.path.join(textures, f"label-{slug}.png")
        objs = build_can(label, slug)
        export(objs, f"can-{slug}")
        preview(f"can-{slug}", 0.07, 0.42)

    reset()
    fridge = build_fridge()
    export(fridge, "fridge")
    for o in fridge:
        if o.name == "Fridge_Door_L_Frame":
            o.rotation_euler = (0, 0, math.radians(115))
        elif o.name == "Fridge_Door_R_Frame":
            o.rotation_euler = (0, 0, math.radians(-115))
    preview("fridge", 1.00, 4.1)
    stage("vending", build_vending, 0.95, 3.4)
    stage("crate", build_crate, 0.05, 0.55)
    stage("props", build_props, 0.03, 0.55)

    print("DONE")


if __name__ == "__main__":
    main()
    sys.exit(0)
