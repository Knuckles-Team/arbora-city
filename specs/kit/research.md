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

Confidence: **run** for each row (a single run each, not a statistical sample). The tool is an authoring tool (constitution R-XIII), so the build fetches its output by digest and a maintainer re-bakes with `pnpm run kit:bake-materials` on a host where the tool renders. Running a self-hosted GPU runner for a public repository was rejected.
