"""Renderiza a tomada ou entrega a mesma animação ao Three.js via GLB."""

import sys

import bpy

if not bpy.app.background:
    raise RuntimeError("Execute a comparação em segundo plano.")
s = bpy.context.scene
if (s.frame_start, s.frame_end, s.frame_step, s.render.fps, s.render.fps_base) != (1, 360, 1, 24, 1):
    raise ValueError("A comparação usa os quadros 1 a 360 a 24 fps.")
s.render.resolution_x = 450
s.render.resolution_y = 800
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "JPEG"
s.render.image_settings.quality = 95
mode = sys.argv[sys.argv.index("--") + 1]
s.frame_set(1)
if mode == "three":
    bpy.ops.export_scene.gltf(
        filepath=bpy.path.abspath("//turno.glb"),
        export_format="GLB",
        export_apply=True,
        export_texcoords=False,
        export_animations=True,
        export_animation_mode="SCENE",
        export_anim_scene_split_object=False,
        export_cameras=True,
        export_lights=False,
        export_force_sampling=True,
        export_frame_range=True,
        export_optimize_animation_size=True,
    )
elif mode in ("cycles", "eevee"):
    if mode == "cycles":
        cp = bpy.context.preferences.addons["cycles"].preferences
        cp.compute_device_type = "METAL"
        cp.refresh_devices()
        if not any(d.type == "METAL" for d in cp.devices):
            raise RuntimeError("Cycles requer um dispositivo Metal neste teste.")
        for d in cp.devices:
            d.use = d.type == "METAL"
        s.render.engine = "CYCLES"
        s.cycles.device = "GPU"
    else:
        s.render.engine = "BLENDER_EEVEE"
        s.eevee.taa_render_samples = 16
    s.render.filepath = f"//{mode}/f"
    bpy.ops.render.render(animation=True)
else:
    raise ValueError(mode)
