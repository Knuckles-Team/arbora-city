---
name: city-engine-threejs
skill_type: skill
description: >-
  How the arbora-city engine uses three.js: one renderer with a WebGPU or WebGL2 backend, node
  materials only, the render worker and snapshot interpolation, instancing, batching, levels of
  detail and chunk streaming, and disposing GPU resources. Use when a row touches
  src/engine/render, src/engine/core/render3d, materials, the scene, the frame loop, LOD or chunks
  (specs/render, specs/performance, CITY-RUNTIME-R001). Do NOT use for game rules under src/game
  (use city-game-systems), for measuring budgets (use city-performance), or for making the 3D
  assets themselves (use arbora-city-kit).
license: MIT
tags: [arbora-city, threejs, webgpu, rendering]
metadata:
  version: '0.1.0'
---

# City engine on three.js

three.js is a JavaScript library that draws 3D scenes in the browser with the GPU. The city
engine uses it to draw the world, but the game state lives elsewhere: the simulation runs in its
own worker and sends snapshots, and the renderer only draws what the snapshots say. This skill
covers the drawing side and the rules that keep it fast.

## When to use

- A row under [specs/render](../../specs/render/requirements.md) or
  [specs/performance](../../specs/performance/requirements.md).
- A row about the render worker or interpolation
  ([CITY-RUNTIME-R001](../../specs/runtime/requirements.md)).
- Any edit to the frame loop, a material, a mesh builder or the scene graph.

## When NOT to use

- Game rules, commands and the tick: `city-game-systems`.
- Measuring frame time, draw calls and memory: `city-performance`.
- Building or reviewing kit GLB files: `arbora-city-kit`.

## Key ideas for a beginner

- **Renderer**: the object that turns a scene into pixels. Here there is exactly one, created
  once. Its backend is WebGPU where the browser has it, WebGL2 otherwise
  ([CITY-RENDER-R001.1](../../specs/render/requirements.md)).
- **Node material**: a three.js material described as a graph of nodes. The same material
  compiles to WGSL on WebGPU and to GLSL on WebGL2, so you never write shader text
  ([CITY-RENDER-R001.2](../../specs/render/requirements.md)).
- **Draw call**: one request to the GPU. Fewer draw calls means faster frames. Instancing and
  batching exist to cut them.
- **InstancedMesh**: one geometry drawn many times in one draw call, each copy with its own
  matrix ([CITY-PERF-R002](../../specs/performance/requirements.md)).
- **BatchedMesh**: many different static geometries that share one material, drawn in one call
  ([CITY-PERF-R001](../../specs/performance/requirements.md)).
- **LOD (level of detail)**: a simpler version of a model shown when it is far away
  ([CITY-PERF-R004](../../specs/performance/requirements.md),
  [CITY-RENDER-R008](../../specs/render/requirements.md)).
- **Chunk**: a square piece of the world that loads when the camera comes near and unloads
  when it leaves ([CITY-PERF-R003](../../specs/performance/requirements.md)).

## Files

| Path | Role | State |
|---|---|---|
| `src/embed/world.ts` | The page's scenes and frame loop | exists |
| `src/engine/core/render3d/` | Batching, LOD and shadow helpers | exists |
| `src/engine/scene3d/` | Older scene pipeline being merged | exists |
| `src/engine/render/backend.ts` | `selectBackend`, `createRenderer` | planned (RENDER-R001.1) |
| `src/engine/render/materials.ts` | `materialFor(materialClass)` | planned (RENDER-R001.2) |
| `src/engine/runtime/renderHost.ts`, `render.worker.ts` | Render worker and its state machine | planned (RUNTIME-R001.5) |
| `src/engine/runtime/interpolate.ts` | `interpolateInto(instances, now)` | planned (RUNTIME-R001.4) |
| `src/engine/runtime/snapshot.ts` | `readSnapshot`, the shared layout | built (RUNTIME-R001.2) |
| `src/engine/core/render3d/batching.ts`, `lod.ts` | Batching, LOD | planned (PERF-R001 to R004) |

"Planned" means a row names the file and no change has added it yet. Check with `ls` before you
assume a file exists.

## Usage

### How a frame is drawn

1. The simulation worker writes the newest state into a snapshot buffer
   ([CITY-RUNTIME-R001.2](../../specs/runtime/requirements.md)) and sends it by transfer or shared
   memory ([CITY-RUNTIME-R001.3](../../specs/runtime/requirements.md)).
2. The render side keeps the two newest snapshots. Each display frame it blends between them
   ([CITY-RUNTIME-R001.4](../../specs/runtime/requirements.md)), so motion is smooth even though
   the simulation ticks slower than the screen refreshes.
3. Moving things (cars, people) are instances. The blend writes their matrices with
   `setMatrixAt`; it never moves a separate mesh.
4. Chunks near the camera are loaded, their LOD is updated, and the renderer draws the scene.
5. On browsers that support it, all of this runs in a render worker on an offscreen canvas;
   otherwise on the main thread ([CITY-RUNTIME-R001.5](../../specs/runtime/requirements.md)).

### Commands

```bash
pnpm run typecheck
pnpm run lint                      # includes the nodeMaterialsOnly rule once it lands
pnpm exec vitest run tests/engine/render
pnpm run test:e2e -- <suite>       # browser rows; renders with a real GPU context
```

### Disposing GPU resources

three.js does not free GPU memory on its own. When you remove something, free it yourself:

```ts
// spec: CITY-PERF-R003 (a chunk beyond the radius disposes everything it created)
function disposeChunk(chunk: LoadedChunk): void {
  for (const mesh of chunk.meshes) {
    mesh.removeFromParent()
    mesh.geometry.dispose()
    if (mesh instanceof THREE.InstancedMesh || mesh instanceof THREE.BatchedMesh) mesh.dispose()
  }
  // Shared materials from materialFor() are NOT disposed here: other chunks use them.
}
```

The leak check compares `renderer.info.memory` with what should be loaded
([CITY-PERF-R009](../../specs/performance/requirements.md)). A geometry you forget to dispose
raises the `perf.leak` event.

## Rules that must not be broken

- One renderer, chosen once at startup; the backend never changes afterwards
  ([CITY-RENDER-R001.1](../../specs/render/requirements.md)).
- Node materials only. Never `ShaderMaterial`, `RawShaderMaterial` or `onBeforeCompile`, and never
  hand-written GLSL or WGSL ([CITY-RENDER-R001.2](../../specs/render/requirements.md),
  [CITY-ARCH-R011](../../specs/arch/requirements.md)). Some older files still break this; do not
  copy them.
- One material per material class, built from the style file. No colour literals outside it
  ([CITY-KIT-R001](../../specs/kit/requirements.md)).
- No allocation in the frame loop: no `new THREE.Vector3()`, no array literal, no closure, no
  string building per frame. Use module-level scratch objects
  ([CITY-ARCH-R017](../../specs/arch/requirements.md)).
- Repeated pieces instance; static pieces batch per material set
  ([CITY-PERF-R001](../../specs/performance/requirements.md),
  [CITY-PERF-R002](../../specs/performance/requirements.md)).
- The renderer never advances the simulation. Only the simulation worker calls `step`
  ([CITY-RUNTIME-R001.6](../../specs/runtime/requirements.md)).
- No screen-space ambient occlusion pass: ambient occlusion is baked into the kit
  ([CITY-KIT-R006](../../specs/kit/requirements.md)).
- No network code in `src/engine/` ([CITY-PACKAGE-R001.3](../../specs/package/requirements.md)).
- Every budget number names its device profile ([CITY-ARCH-R016](../../specs/arch/requirements.md)).

## Examples

Moving 500 cars every frame without allocating:

```ts
// spec: CITY-RUNTIME-R001.4
const scratchMatrix = new THREE.Matrix4()      // created once, at module load
const scratchPos = new THREE.Vector3()
const scratchQuat = new THREE.Quaternion()
const scratchScale = new THREE.Vector3(1, 1, 1)

export function drawCars(cars: THREE.InstancedMesh, view: SnapshotView, slots: Uint32Array, count: number): void {
  for (let i = 0; i < count; i++) {
    const s = slots[i] * 3
    scratchPos.set(view.pos[s], view.pos[s + 1], view.pos[s + 2])
    const q = slots[i] * 4
    scratchQuat.set(view.rot[q], view.rot[q + 1], view.rot[q + 2], view.rot[q + 3])
    scratchMatrix.compose(scratchPos, scratchQuat, scratchScale)
    cars.setMatrixAt(i, scratchMatrix)
  }
  cars.count = count
  cars.instanceMatrix.needsUpdate = true
}
```

One `InstancedMesh`, one draw call per LOD, and nothing new is created inside the loop. The real
blend between two snapshots belongs to `interpolate.ts`; this shows only the instance update.

## Common mistakes

- Creating a `Vector3` or `Matrix4` inside a per-frame function. It works, then the garbage
  collector stalls the game.
- Giving each building its own `Mesh`. Thousands of draw calls follow; use batching.
- Disposing a shared material when one chunk unloads. Other chunks still draw with it.
- Forgetting `instanceMatrix.needsUpdate = true`. The cars freeze in place.
- Reading `Math.random()` in the renderer to place things. Placement comes from the seeded world
  generation so every client sees the same city.
- Testing only on WebGPU. The `phone` profile runs WebGL2; check both backends.

## Stop and ask when

- A row asks for an effect that seems to need raw shader code.
- A change would add a second renderer, a second canvas or a backend switch at runtime.
- A budget fails and the fix would change the number rather than the code.
- The row names a file under `src/engine/render/` or `src/engine/runtime/` that does not exist and
  no `Depends:` row creates it.
