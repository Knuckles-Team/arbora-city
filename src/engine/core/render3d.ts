/**
 * @file render3d.ts
 * @description 3D renderer for Arbora City (CITY-RENDER-R002.2/R011).
 * The `init3D` facade (T025) composes the render3d/ split: the scene core
 * (scene.ts — including the WebGL context-loss fallback, R015), the building
 * and construction layer (buildings.ts), the character rigs (characters.ts)
 * and picking & focus (picking.ts). It consumes the shared world state and
 * the event bus; it owns no facts of its own. The scene library ships only
 * in the city route chunk (OVERSTORY-CITY-R016).
 *
 * Avatar characters (R023) use a special marker mesh rendered on top of
 * the sim character layer.
 */
// spec: CITY-RENDER-R002.2, CITY-WORLD-R011, CITY-WORLD-R015, CITY-SOURCE-R007, CITY-WORLD-R025, CITY-ACCESS-R001.5, CITY-RUNTIME-R002.2, CITY-WORLD-R031, CITY-WORLD-R033
import * as THREE from 'three'
import { type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createKitLoader } from '../kit/load'
import { zoomBandFor } from '../scene3d/labels'
import type { RoadGraph } from '../scene3d/roads'
import { ensurePinned } from './assets'
import { allowedAssetPath, tagExempt } from './provenance'
import { FrameBudgetMonitor, initialLadderState, stepQualityLadder, type FrameBudgetView } from './frameBudget'
import { createGovernorState, governorStep } from './governor'
import { createStreamingQueue, updateStreaming } from '../arch/streaming'
import { passTimer } from './passTimer'
import type { TierName } from './render3d/tiers'
import type { world as simWorld } from './sim'
import { createCityScene } from './render3d/scene'
import { backendOf } from '../render/backend'
import { ownSceneMatrices, updateSceneMatrices } from './render3d/staticMatrices'
import { createBuildings } from './render3d/buildings'
import { SHADOW_CASTER_LAYER, SHADOW_PROXY_LAYER, syncCasterLayers } from './render3d/shadowProxy'
import { initCharacters } from './render3d/characters'
import { createAsyncLayerSlot } from './render3d/asyncLayer'
import { collectLabelCandidates, createLabelLayer } from './render3d/labelLayer'
import { createPicking } from './render3d/picking'
import { createFirstPersonCamera, type CameraMode } from './render3d/firstPerson'
import { createEnterableBuildingSystem } from './enterBuildings'
import { chunkLodInstances } from './chunks'
import { CHUNK_SIZE } from './terrain'
import { fadeLod } from '../render/lod/fade'
import { switchLOD } from '../render/lod/switch'
import type { CityRenderer, SelectionHit } from './types'

type World = typeof simWorld

/** No-op fallback for the context-loss callback when the page does not provide one. */
const noopContextLost = (): void => undefined

// spec: CITY-RENDER-R008.4 -- the frame half of the LOD wiring: the frame
// loop uses the one LOD switch. One frame calls switchLod once per visible
// object — every instance a loaded chunk registered (chunks.ts) — by its
// distance from the camera, and an object whose level changed fades into
// place, so a switch never pops (CITY-RENDER-R008). The defaults are the
// one LOD switch and fade; the parameters let a test count the calls.
const levelByInstance = new Map<string, number>()

export function switchVisibleLods(
  camera: { position: { x: number; y: number; z: number } },
  switchLod: (objectId: string, distance: number) => { activeLevel: number } = switchLOD,
  fade = fadeLod,
): void {
  for (const instance of chunkLodInstances.values()) {
    const dx = instance.x - camera.position.x
    const dy = instance.y - camera.position.y
    const dz = instance.z - camera.position.z
    const state = switchLod(instance.objectId, Math.sqrt(dx * dx + dy * dy + dz * dz))
    const prev = levelByInstance.get(instance.objectId)
    if (prev === undefined || state.activeLevel !== prev) {
      levelByInstance.set(instance.objectId, state.activeLevel)
      fade(instance.objectId)
    }
  }
}

export async function init3D(
  container: HTMLElement,
  world: World,
  opts: {
    onSelect: (hit: SelectionHit | null) => void
    /** Called once when the WebGL context is lost; the page overlays the 2D schematic. */
    onContextLost?: () => void
    /** Called when a lost context is restored; the page resumes this renderer (R015). */
    onContextRestored?: () => void
    /** The mounted world's seed: every generator of the scene samples it. */
    seed: number
  },
): Promise<CityRenderer> {
  const { onSelect, onContextLost, onContextRestored, seed } = opts
  const loader = createKitLoader() // meshopt-capable (CITY-KIT-R010)

  // Pinned GLBs are served only from the startup-verified byte cache, so
  // each pinned file is fetched exactly once and its bytes are the verified
  // ones (CITY-KIT-R007). The path gate closes the set further
  // (CITY-KIT-R007): only the catalogued kit and the two exempt
  // non-kit pins may load — no external or hard-coded asset reaches the
  // scene. There is no unverified fallback: a kit pin the renderer asks for is
  // fetched and verified on demand, and an unverified pin is rejected at load and the character layer renders its labelled
  // placeholder for it — an asset that failed verification never reaches
  // the scene with unverified bytes.
  function loadPinnedGLB(url: string): Promise<GLTF> {
    if (!allowedAssetPath(url)) return Promise.reject(new Error(`asset outside the catalog and exempt pins: ${url}`))
    return ensurePinned(url).then(
      (cached) =>
        new Promise<GLTF>((resolve, reject) => {
          if (!cached) {
            reject(new Error(`pinned asset not verified: ${url}`))
            return
          }
          loader.parse(
            cached,
            '',
            (gltf) => {
              resolve(gltf)
            },
            (err) => {
              reject(err instanceof Error ? err : new Error('GLB parse failed'))
            },
          )
        }),
    )
  }

  // The scene core owns the shared pipeline (renderer state, environment,
  // sun, tiers, composer), the camera, controls, static city geometry and
  // the day/night ambience; on WebGL context loss it notifies the page so
  // the 2D schematic of the same city graph takes over, and on context
  // restore the page resumes this renderer (R015).
  const sceneCore = await createCityScene(container, world, {
    onContextLost: onContextLost ?? noopContextLost,
    onContextRestored,
    seed,
  })
  const { scene, renderer, camera, controls, pipeline } = sceneCore
  // spec: CITY-PERF-R016.1 -- the scene walks its matrices once per frame, not once per nested render call.
  ownSceneMatrices(scene)
  // The screen-space label layer (R012.7): a pointer-transparent canvas
  // overlay inside the container, driven per frame.
  const labelLayer = createLabelLayer(container)
  let viewport = { width: container.clientWidth || 800, height: container.clientHeight || 600 }

  // Marker cube first (used by placeholders + construction).
  let markerRoot: THREE.Object3D | null = null
  try {
    const mc = await loadPinnedGLB('city-assets/marker-cube.glb')
    mc.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = true
    })
    markerRoot = mc.scene
    tagExempt(markerRoot, 'construction-placeholder')
  } catch (err) {
    console.warn('[city] marker cube unavailable:', err)
  }

  // The shadow camera draws the casters only (layers 1 and 2), not the whole scene.
  const shadowLayers = pipeline.sun.shadow.camera?.layers
  if (shadowLayers) {
    shadowLayers.disable(0)
    shadowLayers.enable(SHADOW_PROXY_LAYER)
    shadowLayers.enable(SHADOW_CASTER_LAYER)
  }
  const buildings = createBuildings(scene, world, markerRoot, sceneCore.groundHeight)
  const characters = createAsyncLayerSlot(
    await initCharacters(scene, world, markerRoot, loadPinnedGLB, camera, sceneCore.groundHeight),
  )
  const picking = createPicking(scene, camera, renderer.domElement, world, controls, onSelect)
  // Avatar marker methods live on the characters layer.
  const avatarApi = {
    updateAvatars: characters.current.updateAvatars.bind(characters.current),
    disposeAvatars: characters.current.disposeAvatars.bind(characters.current),
  }

  // Landmarks + pre-existing buildings.
  buildings.syncBuildings()

  // ---- First-person / enterable system (CITY-INTERIORS-R004) -------------
  const fpCamera = createFirstPersonCamera()
  fpCamera.attach()
  const enterable = createEnterableBuildingSystem()
  // Wire the scene core's ground function and buildings into the FPS system.
  fpCamera.setGroundHeight(sceneCore.groundHeight)
  enterable.init(world.buildings)

  // Track the current camera mode (default: overview).
  let cameraMode: CameraMode = 'overview'

  // ---- Toggle between orbit controls and FPS camera --------------------
  function syncCameraMode(): void {
    const mode = world.cameraMode
    cameraMode = mode
    // Hide orbit controls when in FPS / enterable mode.
    controls.enabled = mode !== 'first-person'
    if (mode === 'first-person' || mode === 'enterable') {
      fpCamera.setMode(mode)
      // Set the starting position near the selected building, or at the
      // orbit camera position if no specific target.
      if (selectedHit) {
        const b = world.buildings[selectedHit.id]
        if (b.door) {
          fpCamera.setPosition(b.door.x, b.door.z)
        } else {
          fpCamera.setPosition(controls.target.x, controls.target.z)
        }
      } else {
        fpCamera.setPosition(controls.target.x, controls.target.z)
      }
      fpCamera.setBuildings(world.buildings)
    } else {
      fpCamera.setMode('overview')
    }
  }

  /** The currently selected hit (used by the FPS system for placement). */
  let selectedHit: SelectionHit | null = null
  // Re-sync camera mode whenever the world's cameraMode changes.
  // (The page calls this via the renderer's lifecycle; we also check
  // periodically in case the sim changed it independently.)
  let lastWorldCameraMode: typeof world.cameraMode = world.cameraMode

  /**
   * Rebind the layer references after the world was replaced (the replay
   * seek, R029): the rig layer rebinds to the fresh character records, and
   * the building layer syncs any state the replay left behind.
   */
  function resync(): void {
    if (disposed) return
    void characters
      .replace(() => initCharacters(scene, world, markerRoot, loadPinnedGLB, camera, sceneCore.groundHeight))
      .then(() => {
        avatarApi.updateAvatars = characters.current.updateAvatars.bind(characters.current)
        avatarApi.disposeAvatars = characters.current.disposeAvatars.bind(characters.current)
      })
    buildings.syncBuildings()
  }

  let disposed = false
  // Labels are a semantic overlay, not simulation state.  Projecting and
  // painting them every render frame created short-lived arrays and canvas
  // work continuously, which eventually showed up as GC hitches in a city
  // left open in demo mode.  Ten updates per second is visually immediate
  // for an overlay while leaving the render loop allocation-light.
  let labelElapsed = 0
  const LABEL_REFRESH_S = 0.1
  // The frame budget (R065): the monitor measures the frame interval —
  // generation, simulation and rendering together — and the adaptive
  // quality ladder preserves the 60 FPS floor over it.
  const budgetMonitor = new FrameBudgetMonitor()
  let ladder = initialLadderState(pipeline.tier)
  // spec: CITY-PERF-R019.2 -- the quality governor: the frame loop feeds it
  // the frame's GPU time; its fixed steps lower one thing each and never
  // touch the simulation, the split rule or the tier ladder beside it.
  const governor = createGovernorState()
  // spec: CITY-ARCH-R005 -- the streaming queue the frame loop drives: every
  // frame re-evaluates demand against this frame's camera, starts the next
  // tasks and ends the frame so the upload budget resets. No producer fills
  // the queue yet -- the generation queue of CITY-PERF-R012.2 and the brick
  // planner of CITY-PLANET-R020.8 feed it through their own rows -- so the
  // queue is live state the loop drives and nothing more. The discard radius
  // never tightens past the city's largest load radius (CITY-PERF-R003:
  // 4 chunks at high tier, 256 m each); the generation recipe has one
  // version for the life of the mount, and a recipe change remounts the
  // world with it.
  const streamingQueue = createStreamingQueue({
    camera: () => ({ x: camera.position.x, z: camera.position.z }),
    recipeVersion: () => 1,
    demandRadius: 4 * CHUNK_SIZE,
  })
  let activeOverride: TierName | null = null
  let lastFrameNow: number | null = null
  // The fidelity hold (R012.9): while set, every frame renders at the same
  // ambient time, so the golden viewpoints are identical on every run.
  let heldAmbientTime: number | null = null
  function holdAmbient(time: number | null): void {
    heldAmbientTime = time
  }
  // spec: CITY-CAPTURE-R003.6 -- the declared tone-mapping exposure the
  // fidelity seam scales (the pipeline sets its 0.78 base at creation, and
  // a tier rewrite lands only when the tier changes, so the base holds).
  const toneExposureBase = renderer.toneMappingExposure

  function render(dtReal: number): void {
    if (disposed || sceneCore.isLost()) return
    const frameStart = performance.now()
    if (lastFrameNow !== null) {
      // The interval since the previous frame is the budget's unit: the
      // whole frame, simulation work included (R065). A gap over 200 ms is
      // a hidden tab or a debugger pause, not a render-budget failure.
      const interval = frameStart - lastFrameNow
      if (interval < 200) budgetMonitor.record(interval)
    }
    lastFrameNow = frameStart

    // Check for world camera mode changes (CITY-INTERIORS-R004).
    if (world.cameraMode !== lastWorldCameraMode) {
      lastWorldCameraMode = world.cameraMode
      syncCameraMode()
    }

    // ---- Update FPS camera when in first-person / enterable mode ------
    if (cameraMode === 'first-person' || cameraMode === 'enterable') {
      fpCamera.update(dtReal, camera)
      // In enterable mode, also update the interior camera state.
      // The interior room stage uses its own position; the FPS camera
      // handles the exterior walk.
    } else {
      controls.update()
    }

    picking.tick(dtReal)
    const sceneClock = heldAmbientTime ?? world.clock
    // spec: CITY-PERF-R010.1 -- the environment section: sun, sky domes and fog crossfade.
    passTimer.begin('skyFog')
    sceneCore.updateEnvironment(sceneClock, dtReal)
    passTimer.end('skyFog')
    buildings.update(dtReal, sceneClock)
    characters.current.update(dtReal, sceneClock)
    // Avatar characters (R023): update position markers on top of the sim layer.
    avatarApi.updateAvatars(dtReal, sceneClock)
    buildings.syncBuildings()
    picking.update(sceneClock)
    const labelBand = zoomBandFor(camera.position.distanceTo(controls.target))
    labelElapsed += dtReal
    if (labelElapsed >= LABEL_REFRESH_S) {
      labelElapsed = 0
      // spec: CITY-PERF-R010.1 -- the label refresh is the frame's ui pass.
      passTimer.begin('ui')
      labelLayer.update(collectLabelCandidates(world, camera, viewport, labelBand), viewport, labelBand)
      passTimer.end('ui')
    }
    // The shared pipeline owns the frame: the composer renders, and the
    // measured frame time drives the tier (p95 drop, R012.1).
    // spec: CITY-RENDER-R008.4 -- the frame loop uses the one LOD switch:
    // every loaded instance switches once by its distance from the camera,
    // and a level that changed fades into place.
    switchVisibleLods(camera)
    syncCasterLayers(scene)
    updateSceneMatrices(scene)
    pipeline.renderFrame()
    const nowMs = performance.now()
    const frameMs = nowMs - frameStart
    pipeline.endFrame(frameMs)
    // spec: CITY-PERF-R019.2 -- the governor reads the GPU time of the last
    // 30 frames. A device without GPU timers uses the raw frame interval,
    // the measurement the loop already takes; the GPU timer wiring that
    // feeds a query reading is CITY-PERF-R010.5. The tier ladder keeps its
    // own p95 beside it and the two never step on each other.
    governorStep(governor, frameMs, nowMs)
    // The adaptive quality ladder steps on the measured budget (R065): a
    // sustained floor breach drops one tier, sustained target attainment
    // promotes one — and at the top the override is released back to the
    // measured selection. Both decisions need their own streak, so the
    // ladder never flaps.
    const { state, change } = stepQualityLadder(ladder, budgetMonitor.report())
    if (state !== ladder) ladder = state
    if (change === 'drop' || change === 'promote') {
      activeOverride = ladder.tier
      pipeline.setOverride(activeOverride)
    } else if (change === 'release') {
      activeOverride = null
      pipeline.setOverride(null)
    }
    // spec: CITY-ARCH-R005 -- the streaming step of the frame: demand is
    // re-evaluated against this frame's camera, the next tasks are taken and
    // the frame's upload budget ends. The tasks the frame gets have no
    // consumer until the generation queue of CITY-PERF-R012.2 lands its own
    // wiring; the step runs every frame regardless.
    updateStreaming(streamingQueue)
  }

  function dispose(): void {
    disposed = true
    avatarApi.disposeAvatars()
    characters.dispose()
    buildings.dispose()
    picking.dispose()
    labelLayer.dispose()
    fpCamera.dispose()
    enterable.dispose()
    sceneCore.dispose()
  }

  function onResize(w: number, h: number): void {
    viewport = { width: w, height: h }
    sceneCore.onResize(w, h)
  }

  /** The auditable frame-budget view (R065): measured figures plus the tier the ladder drives. */
  function budgetView(): FrameBudgetView {
    return { ...budgetMonitor.report(), tier: pipeline.tier, override: activeOverride }
  }

  return {
    render,
    dispose,
    focus: (x: number, z: number) => {
      picking.focus(x, z)
    },
    overview: () => {
      world.cameraMode = 'overview'
      sceneCore.exitInterior()
      enterable.exit()
      picking.overview()
    },
    getViewport: () => ({
      x: controls.target.x,
      z: controls.target.z,
      verticalSpan: 2 * camera.position.distanceTo(controls.target) * Math.tan((camera.fov * Math.PI) / 360),
    }),
    setViewport: ({ x, z, verticalSpan }) => {
      if (![x, z, verticalSpan].every(Number.isFinite) || verticalSpan <= 0) return
      const direction = camera.position.clone().sub(controls.target).normalize()
      const distance = THREE.MathUtils.clamp(
        verticalSpan / (2 * Math.tan((camera.fov * Math.PI) / 360)),
        controls.minDistance,
        controls.maxDistance,
      )
      controls.target.set(x, controls.target.y, z)
      camera.position.copy(controls.target).addScaledVector(direction, distance)
      controls.update()
    },
    diagnostics: () => {
      const report = budgetMonitor.report()
      return {
        tier: pipeline.tier,
        // spec: CITY-RENDER-R001.1 -- PerfSample.backend reports the backend the renderer really runs on.
        backend: backendOf(renderer),
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        // spec: CITY-RENDER-R001.5 -- the live program counter; the retired info.programs array always read 0 here.
        programs: renderer.info.memory.programs,
        // The debug view reports the monitor's measured figures (R028.1/R065):
        // average, floor and slow frames over the trailing window.
        avgFps: report.avgFps,
        floorFps: report.floorFps,
        slowFrames: report.slowFrames,
        ...characters.current.animationStats(),
      }
    },
    say: (charId: string, text: string) => {
      characters.current.say(charId, text)
    },
    onResize,
    setSelected: (hit: SelectionHit | null) => {
      picking.setSelected(hit)
      selectedHit = hit
    },
    enterInterior: (buildingId: string) => {
      // CITY-INTERIORS-R004: the enterable system handles building entry.
      // If a valid interior exists, transition the world camera mode.
      if (enterable.canEnter(buildingId)) {
        world.cameraMode = 'enterable'
        enterable.enter(buildingId, 0)
        // Also activate the existing room-stage interior.
        sceneCore.enterInterior(buildingId)
      }
    },
    exitInterior: () => {
      // First leave the interior room stage.
      sceneCore.exitInterior()
      // Then restore the world camera mode.
      if (enterable.inside()) {
        const exteriorState = enterable.exit()
        if (exteriorState) {
          world.cameraMode = 'first-person'
        }
      } else {
        world.cameraMode = 'overview'
      }
    },
    resync,
    // spec: CITY-ACCESS-R001.1 — the runtime's motion policy rides the weather call.
    setWeather: (view, policy) => {
      if (!disposed) sceneCore.setWeather(view, policy)
    },
    setRoads: (graph: RoadGraph) => {
      if (disposed) return
      sceneCore.roads.rebuild(graph)
    },
    // The fidelity harness surface (R012.9): the live scene graph, the
    // camera and controls, and the ambient-time hold for deterministic
    // frames. The page installs the documented seam on top (fidelity.ts).
    // R065/R066 extend it with the live frame-budget report and the
    // night-window resolution the browser harness samples.
    fidelity: {
      scene,
      camera,
      controls,
      canvas: renderer.domElement,
      holdAmbient,
      // spec: CITY-CAPTURE-R003.6 -- the dev-only exposure seam: 2^EV times
      // the pipeline's declared base, so the regression capture proves the
      // compare fails on a changed city.
      setExposure: (ev: number): void => {
        renderer.toneMappingExposure = toneExposureBase * 2 ** ev
      },
      budget: budgetView,
      nightWindows: () => buildings.nightWindows(heldAmbientTime ?? world.clock),
      firstPersonCamera: (): import('./render3d/firstPerson').FirstPersonCamera | null => fpCamera,
      diagnostics: () => {
        const report = budgetMonitor.report()
        return {
          tier: pipeline.tier,
          // spec: CITY-RENDER-R001.1 -- the fidelity view reports the same backend.
          backend: backendOf(renderer),
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          programs: 0,
          avgFps: report.avgFps,
          floorFps: report.floorFps,
          slowFrames: report.slowFrames,
          ...characters.current.animationStats(),
        }
      },
    },
  }
}
