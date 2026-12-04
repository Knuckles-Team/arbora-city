# CITY-KIT — Research

Findings that support or limit the decisions in [plan.md](plan.md). Every number says how it was obtained.

## The pinned material tool cannot render without a GPU

`CITY-KIT-R023.2` pins the baked material maps as sources instead of rendering them in the build. The reason is measured, not assumed: Material Maker 1.8 (a Godot 4.7.2 application) was run on a CPU-and-GPU host with Mesa 26.0.8, which is the software stack a GitHub-hosted Ubuntu runner has, to export `kit/materials/masonry-brick-floor.ptex` at 256 px (`--export-material --target Godot`).

| Setup | Observation | Method |
|---|---|---|
| `xvfb-run`, `LIBGL_ALWAYS_SOFTWARE=1`, default (Vulkan) driver | no map is written; the build refuses `MATERIAL_EXPORT_INCOMPLETE` (albedo, normal, orm) | `pnpm run kit:build` on a clean clone, run once |
| Vulkan with only the lavapipe ICD visible (`VK_DRIVER_FILES`) | the tool reports llvmpipe as "Unsupported" and crashes with a segmentation fault (exit 139) | `--verbose` run, exit code read |
| `--rendering-driver opengl3` (Mesa llvmpipe, OpenGL 4.5 compatibility) | the tool starts, then writes nothing and does not exit; nothing was written after 120 s, 150 s and 570 s | three runs ended by `timeout` |
| Real GPU (GTX 1080) in a private headless Wayland compositor, Vulkan | the GPU is listed "Unsupported" by Godot's device check and the tool segfaults on llvmpipe | one run, `--verbose` device list read |
| Real GPU (GTX 1080, driver 580) in a headless NVIDIA Xorg (`UseDisplayDevice none`), Vulkan and `opengl3` | the tool segfaults (SIGSEGV, null object) before any map is written, on every renderer and with the tool's own examples; an official Godot 4.7.2 debug template running the tool's pack reports `Cannot call method 'shader_compile_spirv_from_source' on a null value` at `engine/pipeline/pipeline.gd:108`, the compute device (`mm_renderer.rendering_device`) being null | gdb, debug template, `--verbose` |
| The same, with the first open of the `.ptex` held 10 s (then, as the shipped fix, the patched build of `kit/material-maker-cli-export.patch`) | the maps are written and are correct (the "Unsupported" device line is only the surface-less local device listing) | one bake of `masonry-brick-floor`, maps viewed |

Cause (measured on a GPU host): `multi_renderer.gd` starts the compute device on a worker thread from an autoload `_ready` without waiting, and `parse_args.gd` begins exporting at once; the release build crashes on the null device and the debug build logs it. The GPU is not the cause.

Confidence: **run** for each row (a single run each, not a statistical sample). The tool is an authoring tool (constitution R-XIII), so the build fetches its output by digest and a maintainer re-bakes with `pnpm run kit:bake-materials` on a host where the tool renders. Running a self-hosted GPU runner for a public repository was rejected.
