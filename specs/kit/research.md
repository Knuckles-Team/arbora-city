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

## Grounding

- The style rows: `CITY-KIT-R001` and `CITY-KIT-R022.1`.
- The LOD and meshlet rows: `CITY-KIT-R005` and `CITY-KIT-R022.2` to `CITY-KIT-R022.7`.
- The material rows: `CITY-KIT-R023.1` to `CITY-KIT-R023.7`.
- The catalog rows: `CITY-KIT-R014.1` to `CITY-KIT-R016`.
- The kit gate rows: `CITY-KIT-R020` and `CITY-KIT-R021`.
- The bound suites carry `CITY-KIT-R001` to `CITY-KIT-R025` under `tests/kit/` and `e2e/`.

## Assumptions

- A-1: Twenty rows are landed; twenty-four are planned. Status: resolved-by-fact `CITY-KIT-R005`. Decision: the planned rows keep their specified clauses until the owning change lands.
- A-2: The triggered rows already carry clauses in a legacy shape with backticked codes. Status: resolved-by-fact `CITY-KIT-R022.1`. Decision: the refusal texts normalise to the bare code shape; the codes stay verbatim.
- A-3: The refusal row of the materials names its codes collectively. Status: resolved-by-fact `CITY-KIT-R023.4`. Decision: the clause lists the six material codes verbatim.

## Gap sweep

- crud: `CITY-KIT-R016` (the catalog lists and the lock pins every file).
- consumers: `CITY-KIT-R001` (the engine consumes the style file).
- config: n/a: the family holds no knob; the style and lock files carry the values.
- docs: `CITY-KIT-R015` (the skill holds the recipes and the review loop).
- observability: `CITY-KIT-R022.6` (the validation report records each LOD error).
- security-privacy: `CITY-KIT-R013` (no build step opens a socket).
- performance: `CITY-KIT-R004` (the triangle budgets are gates).
- deploy: `CITY-KIT-R021` (CI builds the kit and runs the suites).
- non-goals: n/a: the kit never renders in the engine beyond the baked maps.

## Contradictions

- same-repo: none found; the rows agree with the rollups and the GPU note above.
- cross-repo-index: none found; no row cites a cross-repo row.
- constitution: none found; the upstream tools stay behind the kit seams.
- ecosystem-boundaries: none found; the family owns the asset kit in this repository.

## Decisions

- D-1: The planned rows keep their specified clauses until the owning change lands.
- D-2: The legacy refusal texts normalise to the bare code shape; the codes stay verbatim.
- D-3: The material refusal row names its six codes explicitly.

- D-4: Ground, bark and street materials grow from recipes in the build. A recipe is some hundred bytes, needs no GPU host and gives as many variants as seeds.
- D-5: The growth engine is our own code. The studied generator carries a licence that the runtime tier of constitution R-XIII does not allow, and it was eight days old. One engine of our own serves the build and, if the trial `CITY-KIT-R026.13` passes, the browser. Its code is neither copied nor translated.
- D-6: Growth saves download and storage, not texture memory and not drawing time. The browser therefore still gets compressed maps, and `CITY-KIT-R026.12` loads them in two steps.
- D-7: A grown material is not equal to a scan. The class `near` or `far` and the approval of a person decide where it may be used.
- D-8: Generated geometry enters through one offline stage with the generator's provenance. Inference is not byte-reproducible, so the stage records the digests of its inputs and outputs, and `CITY-KIT-R008` scopes its byte-identity claim to the Blender stages.
- D-9: Mesh cleanup runs PyMeshLab, the scripted form of MeshLab, in a process and an environment of its own. One script imports it, and no tool byte is in `dist/` (`CITY-PACKAGE-R013`), and a mesh within its budget passes through unchanged so the builds stay byte-identical.
- D-10: A CC0 archive is a content source, not a code upstream. The committed manifest and the catalogue rows carry the attribution and the digests; `CITY-PACKAGE-R013` holds no entry for content.

## Alternatives

- Runtime screen-space occlusion. Rejected: occlusion bakes into vertex colours and the scene holds no pass.
- Committed build artifacts. Rejected: generated kit files stay untracked and CI fails on them.
- An interactive Blender session in the build. Rejected: the build is headless and no step opens a socket.

- A generator of another project as a pinned build tool. Rejected: a second engine for the browser would follow, and both would have to agree.
- Stored light directions for each texel. Rejected: 16 bytes for each texel against 2.5 for all maps of a material.
- Tracing a paved scan into outlines. Rejected: it serves laid stones only, and `CITY-KIT-R026.6` grows them.
- Generating assets in the browser at runtime. Rejected: a phone has no GPU headroom for inference and the result is not reproducible.
- Importing PyMeshLab into the build itself. Rejected: GPL-3.0 code stays outside the build graph; one script in a process of its own keeps the boundary.
- The command `meshlabserver`. Rejected: the current MeshLab source no longer holds it.
- TRELLIS.2 as the generator. Rejected on 2026-12-28: its texture and export path needs `nvdiffrast` and `nvdiffrec`, whose licences allow non-commercial use only (their section 3.3).
- Committing fetched CC0 files. Rejected: fetched and generated artifacts stay untracked; the manifest holds the digests and the fetch is reproducible.

## External sources for grown materials

Read on 2026-12-26: the description, the method page, the comparison pictures and parts of the interfaces of a [public generator](https://github.com/xirtus/Matsynth/tree/5a34614fb7f1a9ef6c55a04848bae5c9c2a77e18) (MPL-2.0). Nothing was run, so its numbers are its own statements. It is a reference in the sense of constitution R-XIII.

| Statement of the source | What follows here |
|---|---|
| Four surfaces take 92 KB of code and curves; the scans take 11.0 MB as JPEG at 1024 px | the idea of recipes; the code size counts in `CITY-KIT-R026.13` |
| Four materials at 1024 px take about 2.8 s on four CPU cores | the limit of 5 s for each material on one core in `CITY-KIT-R026.2` |
| The spectrum distance is 1.41 dB (mud), 2.06 dB (rock), 3.22 dB (bark) and 3.59 dB (forest floor) | the limits of 2 dB and 4 dB in `CITY-KIT-R026.10` |
| At arm's length bark, grass and rock joints still look synthetic | the classes `near` and `far` |

## External sources for generated and imported assets

Read on 2026-12-27 and corrected on 2026-12-28: the README, the licence file and the interface docs of [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) (MIT, with two required components that allow non-commercial use only), [TripoSG](https://github.com/VAST-AI-Research/TripoSG) (MIT; its optional `diso` allows non-commercial use only, and its face reduction uses PyMeshLab), [PyMeshLab](https://github.com/cnr-isti-vclab/PyMeshLab) (GPL-3.0) and the [Poly Haven](https://polyhaven.com) archive (CC0-1.0 assets). Nothing was run, so the face caps and the budgets are the sources' own statements. TripoSG and PyMeshLab are candidates in the sense of constitution R-XIII: each becomes a tool-tier entry of `CITY-PACKAGE-R013` with a lock file when its stage lands. Poly Haven is a content source and holds no registry entry.

## Review

- Author: spec-city lane author.
- Reviewer: independent review lane (spec-review), 2026-12-11
- R-1: Twenty-four rows are planned. Closed by: decided D-1.

- Independent review (independent review lane (spec-review), 2026-12-11): mechanically verified all 47 rows against the code at the branch tip — every cited `file:line`, `file::symbol` and bound-test path resolves and each computed delivery_state is plausible — and deep-checked 6 of them semantically (Trigger/Outcome/Refuses vs implementation; bound tests assert the outcome, not just imports).
- R-2: The CITY-KIT-R014 rollup cited `tests/kit/catalog.test.ts::every_listed_family_is_in_the_catalog_with_its_category`, which is no test in the file; repointed to the real `catalog_and_lock_agree_with_the_files`, which asserts the catalog's families equal the built files and each carries its category. Closed by: CITY-KIT-R014
