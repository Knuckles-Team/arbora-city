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
 *
 * When `playCinematic` is true, the renderer first plays the galaxy-to-surface
 * zoom (CITY-PLANET-R008) before the city scene takes over.
 */
// spec: CITY-RENDER-R002.2, CITY-WORLD-R011, CITY-WORLD-R015, CITY-SOURCE-R007, CITY-WORLD-R025, CITY-ACCESS-R001.5, CITY-RUNTIME-R002.2, CITY-WORLD-R031, CITY-WORLD-R033, CITY-PLANET-R008
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { zoomBandFor } from '../scene3d/labels'
import type { RoadGraph } from '../scene3d/roads'
import { ensurePinned } from './assets'
import { allowedAssetPath, tagExempt } from './provenance'
import { FrameBudgetMonitor, initialLadderState, stepQualityLadder, type FrameBudgetView } from './frameBudget'
import type { TierName } from '../scene3d/tiers'
import type { world as simWorld } from './sim'
import { createCityScene } from './render3d/scene'
import { createBuildings } from './render3d/buildings'
import { initCharacters } from './render3d/characters'
import { createAsyncLayerSlot } from './render3d/asyncLayer'
import { collectLabelCandidates, createLabelLayer } from './render3d/labelLayer'
import { createPicking } from './render3d/picking'
import { createFirstPersonCamera, type CameraMode } from './render3d/firstPerson'
import { createEnterableBuildingSystem } from './enterBuildings'
import type { CityRenderer, SelectionHit } from './types'
import { createCinematicLayer } from './render3d/cinematic'
import { initSphereScene, setupOrbitalCamera } from './render3d/sphere-scene'
import { getWorldSeed } from './worldgen'

type World = typeof simWorld

/** No-op fallback for the context-loss callback when the page does not provide one. */
const noopContextLost = (): void => undefined

export async function init3D(
  container: HTMLElement,
  world: World,
  opts: {
    onSelect: (hit: SelectionHit | null) => void
    /** Called once when the WebGL context is lost; the page overlays the 2D schematic. */
    onContextLost?: () => void
    /** Called when a lost context is restored; the page resumes this renderer (R015). */
    onContextRestored?: () => void
    /** When true, play the galaxy-to-surface cinematic before the city scene. */
    playCinematic?: boolean
    /** World seed for the cinematic (used only when playCinematic is true). */
    cinematicSeed?: number
    /** Called when the cinematic completes and city UI should be restored. */
    onCinematicShow?: () => void
  },
): Promise<CityRenderer> {
  const { onSelect, onContextLost, onContextRestored, playCinematic = false, cinematicSeed, onCinematicShow } = opts
  const loader = new GLTFLoader()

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
  const sceneCore = createCityScene(container, world, {
    onContextLost: onContextLost ?? noopContextLost,
    onContextRestored,
  })
  const { scene, renderer, camera, controls, pipeline } = sceneCore
  // The screen-space label layer (R012.7): a pointer-transparent canvas
  // overlay inside the container, driven per frame.
  const labelLayer = createLabelLayer(container)
  let viewport = { width: container.clientWidth || 800, height: container.clientHeight || 600 }

  // ---- Cinematic layer (CITY-PLANET-R008) -------------------------------
  // When enabled, this layer plays the galaxy-to-surface zoom before the city
  // scene takes over. It renders on top of the city canvas using the shared
  // renderer context.
  let cinematicLayer: ReturnType<typeof createCinematicLayer> | null = null
  if (playCinematic && cinematicSeed !== undefined) {
    cinematicLayer = createCinematicLayer(renderer, cinematicSeed, () => {
      // Cinematic complete — dispose and let the city take over
      cinematicLayer?.dispose()
      cinematicLayer = null

      // Restore city UI (CITY-PLANET-R008)
      onCinematicShow?.()
    }, (state) => {
      // Progress updates can be used by the UI overlay
      if (import.meta.env.DEV) {
        console.debug('[city] cinematic:', state.stageName, `${Math.round(state.progress * 100)}%`)
      }
    })
  }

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

  const buildings = createBuildings(scene, world, markerRoot, sceneCore.groundHeight, { worldSeed: cinematicSeed ?? 42 })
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

  // ---- Sphere planet integration (CITY-PLANET-R009) ---------------------
  // Replace the flat terrain with a sphere-cap mesh and project all buildings
  // onto the spherical surface. LOD and atmosphere are updated every frame.
  let sphereSceneApi: ReturnType<typeof initSphereScene> | null = null
  try {
    sphereSceneApi = initSphereScene(scene, {
      radius: 5000,
      seed: getWorldSeed(),
    })
    // Setup orbital camera for planet view
    setupOrbitalCamera(camera, controls, 5000)
  } catch (err) {
    console.error('[city] sphere integration FAILED:', err)
  }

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
  let activeOverride: TierName | null = null
  let lastFrameNow: number | null = null
  // The fidelity hold (R012.9): while set, every frame renders at the same
  // ambient time, so the golden viewpoints are identical on every run.
  let heldAmbientTime: number | null = null
  function holdAmbient(time: number | null): void {
    heldAmbientTime = time
  }

  function render(dtReal: number): void {
    // ---- Cinematic layer update (CITY-PLANET-R008) ----------------------
    // The cinematic layer renders the galaxy-to-surface zoom on top of the
    // city canvas using the shared renderer context. Once complete (or skipped),
    // it is disposed and control returns to the city renderer normally.
    let cinematicCityBlend = 0 // 0 = no city, 1 = full city

    if (cinematicLayer && !cinematicLayer.isComplete()) {
      cinematicLayer.update(dtReal)
      // Capture duration/elapsed BEFORE the cinematic may have set layer to null
      const layer = cinematicLayer
      if (layer) {
        const totalDuration = layer.getTotalDuration() ?? 17
        const elapsed = layer.getElapsed() ?? 0
        if (elapsed > totalDuration - 3) {
          cinematicCityBlend = Math.min(1, (elapsed - (totalDuration - 3)) / 3)
        }
      }
    }

    if (cinematicLayer && !cinematicLayer.isComplete()) {
      // Full cinematic mode: city scene is not rendered at all (or only blended)
      if (disposed) return
      const frameStart = performance.now()
      // Budget tracking
      if (lastFrameNow !== null) {
        const interval = frameStart - lastFrameNow
        if (interval < 200) budgetMonitor.record(interval)
      }
      lastFrameNow = frameStart
      // Clear and render only the cinematic scene (not the city pipeline)
      renderer.autoClear = true
      cinematicLayer.renderOn(renderer)
      pipeline.endFrame(performance.now() - frameStart)
      const { state, change } = stepQualityLadder(ladder, budgetMonitor.report())
      if (state !== ladder) ladder = state
      if (change === 'drop' || change === 'promote') {
        activeOverride = ladder.tier
        pipeline.setOverride(activeOverride)
      } else if (change === 'release') {
        activeOverride = null
        pipeline.setOverride(null)
      }
      return
    }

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

    // ---- Seamless blend between cinematic and city (last 3 seconds) -------
    // During the transition, render both the cinematic layer and the city,
    // cross-fading between them so the zoom feels continuous.
    if (cinematicCityBlend > 0 && cinematicLayer && !cinematicLayer.isComplete()) {
      // Render cinematic first
      renderer.autoClear = true
      cinematicLayer.renderOn(renderer)
      // Then render city on top with the blend factor
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(scene, camera)
      pipeline.endFrame(performance.now() - frameStart)
      const { state, change } = stepQualityLadder(ladder, budgetMonitor.report())
      if (state !== ladder) ladder = state
      if (change === 'drop' || change === 'promote') {
        activeOverride = ladder.tier
        pipeline.setOverride(activeOverride)
      } else if (change === 'release') {
        activeOverride = null
        pipeline.setOverride(null)
      }
      return
    }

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
    sceneCore.updateEnvironment(sceneClock, dtReal)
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
      labelLayer.update(collectLabelCandidates(world, camera, viewport, labelBand), viewport, labelBand)
    }
    // Sphere scene LOD and atmosphere updates (CITY-PLANET-R009)
    // CameraDistFromSurface = camera distance from sphere top (city center)
    if (sphereSceneApi) {
      const distFromSurface = Math.max(0, camera.position.length())
      sphereSceneApi.applyLOD(distFromSurface)
      sphereSceneApi.updateAtmosphere(distFromSurface)
    }

    // The shared pipeline owns the frame: the composer renders, and the
    // measured frame time drives the tier (p95 drop, R012.1).
    pipeline.renderFrame()
    pipeline.endFrame(performance.now() - frameStart)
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
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        programs: renderer.info.programs?.length ?? 0,
        // The debug view reports the monitor's measured figures (R028.1/R065):
        // average, floor and slow frames over the trailing window.
        avgFps: report.avgFps,
        floorFps: report.floorFps,
        slowFrames: report.slowFrames,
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
      budget: budgetView,
      nightWindows: () => buildings.nightWindows(heldAmbientTime ?? world.clock),
      firstPersonCamera: (): import('./render3d/firstPerson').FirstPersonCamera | null => fpCamera,
      diagnostics: () => {
        const report = budgetMonitor.report()
        return {
          tier: pipeline.tier,
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.memory.geometries,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
          programs: 0,
          avgFps: report.avgFps,
          floorFps: report.floorFps,
          slowFrames: report.slowFrames,
        }
      },
    },
    // Cinematic controls (CITY-PLANET-R008): skip the galaxy-to-surface zoom.
    skipCinematic: () => {
      cinematicLayer?.requestSkip()
    },
  }
}
