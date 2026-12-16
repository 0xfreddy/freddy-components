# Bake the six relief levels from your own models (Blender).

# The website runtime blends six aligned renders per layout, from nearly flush
# (0) to full relief (5). This scene implements the suggested recipe so the
# same flower arrangement renders identically at every depth step:
#
#   - normalize bounds, orient blooms toward an orthographic camera
#   - compress depth toward a warm plaster plane
#   - matte ivory materials, broad raking area light, soft contact shadows
#   - framing, transforms in x/y, exposure, white balance locked
#   - depth animates in six equal steps ONLY
#
# Landscape layout: 1600x1000 (8:5). Portrait layout: 800x1200 (2:3).
# Export: opaque sRGB WebP, frames 0-5 per layout:
#   desktop-0.webp … desktop-5.webp   mobile-0.webp … mobile-5.webp
#
# Usage (Blender 4.x):
#   blender --background --python bake-relief-blender.py -- \
#     --models flower.glb cosmos_flower.glb dry_flower.glb \
#     --out ./relief-bake
#
# Before publishing, keep the CC BY attributions for those models (see the
# credit sidecar you ship next to the textures). Frame 0 doubles as the poster
# unless you override it in the ReliefSurface props.

import bpy
import sys
import os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def flag(name, default):
    if name in argv:
        return argv[argv.index(name) + 1]
    return default


MODELS = []
if "--models" in argv:
    MODELS = argv[argv.index("--models") + 1].split(",")
else:
    MODELS = ["flower.glb", "cosmos_flower.glb", "dry_flower.glb"]
OUT = flag("--out", "./relief-bake")
LEVELS = 6
IVORY = (0.93, 0.90, 0.85, 1.0)
WALL = (0.88, 0.84, 0.78, 1.0)


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def normalize_group(group):
    bpy.context.view_layer.update()
    children = [o for o in group.children_recursive if o.type == "MESH"]
    points = []
    for o in children:
        for corner in o.bound_box:
            points.append(o.matrix_world @ Vector(corner))
    lo = Vector((min(p[i] for p in points) for i in range(3)))
    hi = Vector((max(p[i] for p in points) for i in range(3)))
    centre = (lo + hi) / 2
    scale = 1.0 / max(hi - lo)
    for o in children:
        o.matrix_parent_inverse.identity()
        o.matrix_world = (
            Vector((0.9, 0.9, 1.0)) @ Vector((scale, scale, scale)) @ o.matrix_world
        )  # flatten depth toward the wall plane
        o.location -= centre * scale
    group.location = (0, 0, 0)


def plaster_material():
    material = bpy.data.materials.new("plaster")
    material.use_nodes = True
    node = material.node_tree.nodes["Principled BSDF"]
    node.inputs["Base Color"].default_value = IVORY
    node.inputs["Roughness"].default_value = 0.95
    node.inputs["Specular IOR Level"].default_value = 0.05
    return material


def build_scene(portrait):
    scene = bpy.context.scene
    scene.render.resolution_x = 800 if portrait else 1600
    scene.render.resolution_y = 1200 if portrait else 1000
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGB"

    # Wall plane with the same warm plaster tone as level 0.
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -6))
    wall = bpy.context.active_object
    wall.name = "wall"
    wall_material = bpy.data.materials.new("wall")
    wall_material.use_nodes = True
    wall_material.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = WALL
    wall_material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.95
    wall.data.materials.append(wall_material)

    # Orthographic camera, locked framing.
    camera_data = bpy.data.cameras.new("camera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 3.2 if not portrait else 2.4
    camera = bpy.data.objects.new("camera", camera_data)
    scene.collection.objects.link(camera)
    camera.location = (0, -8, 0)
    camera.rotation_euler = (1.5707963, 0, 0)  # look along +y
    scene.camera = camera

    # Broad raking area light from the upper left, soft shadows.
    light_data = bpy.data.lights.new("rake", type="AREA")
    light_data.size = 6.0
    light_data.energy = 900
    light_data.use_shadow = True
    light = bpy.data.objects.new("rake", light_data)
    scene.collection.objects.link(light)
    light.location = (-3, -4, 3)
    light.rotation_euler = (0.9, 0.4, -0.6)

    # Fill from the right keeps shadows readable without flattening the relief.
    fill_data = bpy.data.lights.new("fill", type="AREA")
    fill_data.size = 8.0
    fill_data.energy = 180
    fill = bpy.data.objects.new("fill", fill_data)
    scene.collection.objects.link(fill)
    fill.location = (4, -5, 1)
    fill.rotation_euler = (1.2, 0.3, 0.9)

    scene.eevee.taa_render_samples = 64
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    # Soft contact shadows.
    scene.eevee.shadow_cube_size = "2048"
    return scene


def arrange(portrait):
    """Group the blooms across the frame; portrait recomposes the same set."""
    positions = [(0.9, 0.7, 0.32), (-0.9, 0.55, 0.42), (0.35, 1.25, 0.24), (-0.5, 1.3, 0.28)]
    if portrait:
        positions = [(0.25, 0.5, 0.34), (-0.45, -0.15, 0.4), (0.35, -0.75, 0.3)]
    for index, (x, y, scale) in enumerate(positions):
        group = bpy.data.objects.get(f"bloom_{index}")
        if not group:
            continue
        normalize_group(group)
        group.scale = (scale, 1, scale)
        group.location = (x, 0, y)


def set_depth(level):
    """Animate depth ONLY: six equal steps from nearly flush to full relief."""
    t = level / (LEVELS - 1)
    for group in [o for o in bpy.data.objects if o.name.startswith("bloom_")]:
        base = group.scale.x  # locked x/y framing, z lifts with depth
        group.scale = (group.scale.x, 0.05 + 0.95 * t, group.scale.z)
    light = bpy.data.objects["rake"]
    light.data.energy = 900 * (0.85 + 0.15 * t)


def main():
    clean()
    plaster = plaster_material()
    for path in MODELS:
        bpy.ops.import_scene.gltf(filepath=path)
    index = 0
    for obj in list(bpy.context.scene.objects):
        if obj.type != "MESH":
            continue
        obj.data.materials.clear()
        obj.data.materials.append(plaster)
    # Group imported meshes into three blooms.
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    per_group = max(1, len(meshes) // 3)
    for start in range(0, len(meshes), per_group):
        group = bpy.data.objects.new(f"bloom_{index}", None)
        bpy.context.scene.collection.objects.link(group)
        for obj in meshes[start:start + per_group]:
            obj.parent = group
        index += 1
    os.makedirs(OUT, exist_ok=True)
    for portrait in (False, True):
        prefix = "mobile" if portrait else "desktop"
        scene = build_scene(portrait)
        arrange(portrait)
        for level in range(LEVELS):
            set_depth(level)
            scene.render.filepath = os.path.join(OUT, f"{prefix}-{level}.png")
            bpy.ops.render.render(write_still=True)
            print("rendered", scene.render.filepath)
    print("Convert PNG frames to opaque sRGB WebP (e.g. cwebp -q 80) and name")
    print("them desktop-0..5.webp and mobile-0..5.webp next to your project.")


main()
