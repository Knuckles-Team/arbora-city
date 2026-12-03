---
name: city-performance
skill_type: skill
description: >-
  How arbora-city keeps its frame rate and memory inside budget: the three device profiles that
  carry every budget, budgets written as failing tests, how to measure with the performance HUD,
  the debug section, getPerf and frame capture, the efficiency rules of the foundation, and a
  step-by-step method to find and fix a regression. Use when a row states a budget, a test fails
  on draw calls, triangles, frame time or heap, or a change makes the game slower. Do NOT use for
  writing renderer code from scratch (use city-engine-threejs), asset triangle budgets inside
  Blender (use arbora-city-kit), or general debugging of wrong behaviour (use city-playtest-debug).
license: MIT
tags: [arbora-city, performance, budgets, profiling]
metadata:
  version: '0.1.0'
---

# City performance

The game must stay smooth on a phone, a laptop and a desktop. Every limit (frame time, draw calls,
triangles, memory) is written once in a spec row and checked by a test, so a slow change fails the
build instead of shipping. This skill tells you where the limits live, how to measure, and how to
find what got slower.

## When to use

- A row under [specs/performance](../../specs/performance/requirements.md), or any row that states
  a budget.
- A budget test fails, or the HUD shows a frame-time or memory jump after your change.

## When NOT to use

- Writing the renderer or materials: `city-engine-threejs`.
- Triangle budgets of a kit family: `arbora-city-kit`.
- Wrong behaviour that is not about speed or memory: `city-playtest-debug`.

## Key ideas for a beginner

- **Profile**: a named device class (`phone`, `laptop`, `desktop`) with its own budget table. The
  engine picks one at mount ([CITY-ARCH-R016](../../specs/arch/requirements.md)).
- **Tier**: a quality level (`low`, `medium`, `high`) that changes shadows, draw distance and
  effects. Each profile starts at its tier ([CITY-PERF-R006](../../specs/performance/requirements.md)).
- **p50 / p95 / p1**: percentiles. p50 is the typical frame; p95 is a slow frame; p1 frames per
  second is the worst one percent.
- **Draw call, triangle, heap**: GPU requests per frame, geometry drawn per frame, JavaScript
  memory in use.
- **Leak**: memory or GPU objects that stay after the thing that made them is gone
  ([CITY-PERF-R009](../../specs/performance/requirements.md)).

## Files

| Path | Role | State |
|---|---|---|
| `src/engine/core/budgets.ts` | The repository budget constants | exists |
| `src/engine/core/frameBudget.ts`, `src/engine/performance.ts` | Today's frame and performance helpers | exists |
| `tests/engine/budgets.test.ts`, `tests/engine/perfBudget.test.ts` | Today's budget tests | exist |
| `src/engine/arch/profiles.ts` | `PROFILES`, `selectProfile` | planned (ARCH-R016) |
| `src/engine/core/perf.ts` | `samplePerf`, `checkLeaks` | planned (PERF-R007, R009) |
| `src/engine/perf/telemetry.ts` | Frame ring and percentiles | planned (PERF-R013.1) |
| `src/engine/core/frameCapture.ts` | Frame capture to a file | planned (PERF-R011.2) |
| `e2e/perf.browser.ts`, `e2e/cameras.json` | Reference cameras and the soak | planned (PERF-R008) |

## Usage

### Where the numbers live

Never copy a budget number. Link it:

- Device budgets per profile: [CITY-ARCH-R016](../../specs/arch/requirements.md).
- Repository limits table: [the constitution](../../.specify/memory/constitution.md), section
  "Repository limits".
- CI reference-camera budgets: [CITY-PERF-R008](../../specs/performance/requirements.md).
- Per-pass GPU budgets: [CITY-PERF-R010.1](../../specs/performance/requirements.md).
- Kit triangles per category and LOD: [CITY-KIT-R004](../../specs/kit/requirements.md).
- Server memory and tick: [CITY-ONLINE-R001.1](../../specs/online/requirements.md).

A number in a spec with no profile means `laptop`.

### How to measure

| Tool | How | Row |
|---|---|---|
| Performance HUD | Press `F3`, or open the page with `?hud=perf` | [CITY-PERF-R007](../../specs/performance/requirements.md) |
| Pass breakdown | The `Passes` section of the same HUD | [CITY-PERF-R011.1](../../specs/performance/requirements.md) |
| Debug section | Press `F4`, or `?hud=debug`: tick rate, worker lag, event tail | [CITY-PERF-R011.6](../../specs/performance/requirements.md) |
| `getPerf()` | `CityHandle.getPerf()` returns the HUD values as data | [CITY-PERF-R007](../../specs/performance/requirements.md) |
| Frame capture | Press `F9`, or dispatch `captureFrame`: every draw call of one frame | [CITY-PERF-R011.2](../../specs/performance/requirements.md) |
| Play command | `node scripts/play.mjs perf` (see `city-playtest-debug`) | [CITY-PACKAGE-R009.4](../../specs/package/requirements.md) |
| Profile override | `?profile=phone` to test the phone budget on a desktop | [CITY-ARCH-R016](../../specs/arch/requirements.md) |

Some of these keys and tools are planned; check that the row has landed before relying on one.

```bash
pnpm exec vitest run tests/engine/budgets.test.ts tests/engine/perfBudget.test.ts
pnpm exec vitest run tests/engine/perf          # once the PERF rows land
pnpm run test:e2e -- perf                       # reference cameras and soak in a browser
```

### Find and fix a regression

1. **Reproduce at a fixed seed and camera.** Use the demo source, a fixed `seed`, and the same
   profile and tier each time. Random scenes hide regressions.
2. **Read the sample before and after.** Take `getPerf()` (or the HUD) on `main` and on your
   branch. Note draw calls, triangles, frame time p50 and p95, heap, geometries, textures.
3. **Name the kind of cost.**
   - More draw calls: something stopped instancing or batching
     ([CITY-PERF-R001](../../specs/performance/requirements.md),
     [CITY-PERF-R002](../../specs/performance/requirements.md)).
   - More triangles: a LOD is not switching, or a family is over budget
     ([CITY-PERF-R004](../../specs/performance/requirements.md)).
   - Frame time up with the same counts: per-frame CPU work or allocation
     ([CITY-ARCH-R017](../../specs/arch/requirements.md)).
   - Geometries or heap growing over time: a leak; something is not disposed
     ([CITY-PERF-R009](../../specs/performance/requirements.md)).
   - Tick rate down or worker lag up: the simulation is too slow; check `step`.
4. **Capture one frame** (`F9`) and read which pass and material class own the extra draw calls.
5. **Fix the code, not the budget.** Then rerun the same measurement and the budget tests.

## Rules that must not be broken

The efficiency rules of [the foundation](../../specs/arch/spec.md#efficiency-rules):

1. Nothing allocates per tick or per frame; pools and typed arrays replace short-lived objects
   ([CITY-ARCH-R017](../../specs/arch/requirements.md)).
2. Repeated things instance; static pieces batch per material.
3. Generated data crosses threads as transferred buffers.
4. Work that is not visible or not near a player is demoted to summaries
   ([CITY-ARCH-R006](../../specs/arch/requirements.md)).
5. A numeric kernel moves to WebAssembly only after a recorded benchmark
   ([CITY-ARCH-R018](../../specs/arch/requirements.md)).
6. Every budget is a test that fails the build, and names its profile
   ([CITY-PERF-R008](../../specs/performance/requirements.md)).

Also:

- Budgets are gates (constitution R-V). Raising a budget is a spec change with a reason, never a
  quiet edit in a test.
- No ratchets or skip lists that hide an over-budget case. Expose it and fix it.
- Debug tools load lazily, so a production mount pays nothing for them
  ([CITY-PERF-R011.4](../../specs/performance/requirements.md)).
- On `phone`, the tier controller never steps above the profile's tier.

## Examples

A regression after adding street lamps:

```text
main:    drawCalls 212  triangles 640k  frame p50 6.9 ms  geometries 1180
branch:  drawCalls 1406 triangles 655k  frame p50 11.8 ms geometries 2374
```

Draw calls and geometries jumped by about the lamp count; triangles barely moved. That pattern
means each lamp became its own mesh. The fix: place lamps through the instancing path
(`instanceRepeats`) so all lamps of one LOD in a chunk are one `InstancedMesh`. After the fix,
draw calls return near the `main` value and frame time drops. The budget test at the reference
cameras passes again. Compare your figures with the row, never with these illustrative ones.

## Common mistakes

- Measuring in a debug build with the devtools open and a random seed. Use a fixed seed and close
  heavy tooling.
- Testing only on a fast desktop. Use `?profile=phone`; the phone budget is the release target.
- "Fixing" a failing budget by changing the number in the test.
- Assuming the GPU is slow when the CPU is busy. Check frame time against draw calls first.
- Forgetting the soak. Leaks show only after many chunk loads and unloads
  ([CITY-PERF-R011.3](../../specs/performance/requirements.md)).

## Stop and ask when

- A row's feature cannot fit its budget with instancing, batching and LOD.
- Two rows give different budgets for the same thing and profile.
- A measurement differs between WebGPU and WebGL2 by more than the row allows.
- The fix needs a new worker, a new kernel or a lower tier on a profile.
