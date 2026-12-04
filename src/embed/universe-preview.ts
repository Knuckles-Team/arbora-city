import * as THREE from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { detectSoftwareRenderer, selectProfile } from '../engine/arch/profiles.js'
import { createSettlement, getSettlementLayout, parseSettlement, recommendSettlement, validateSettlement, type BodyVector, type Settlement } from '../engine/planet/settlement.js'
import { tickSettlementEconomy } from '../engine/planet/settlement-economy.js'
import { waterFeaturesFor } from '../engine/planet/surface-water.js'
import { createWorldNavigation } from '../engine/planet/navigation.js'
import { loadNativeElevation } from '../engine/planet/native-terrain.js'
import { NATIVE_RECIPE, type NativeElevation } from '../engine/planet/starter-world.js'
import { GALAXY_RADIUS_LY, LIGHT_YEAR_M, type AtlasStar } from '../engine/galaxy/catalog.js'
import { createGalaxyLayer } from './preview-galaxy.js'
import { createPreviewSystem, SUN_RADIUS_M } from './preview-system.js'
import { createNebulaSky } from './preview-space.js'
import { createPreviewWalk } from './preview-walk.js'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const canvas = document.querySelector('canvas')!
const zoomControl = document.querySelector<HTMLInputElement>('#zoom')!
const distanceLabel = document.querySelector('#distance')!
const formatKm = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const params = new URLSearchParams(location.search)
const rawSeed = params.get('seed')
const instance = params.get('instance') ?? ''
const savePrefix = /^[a-zA-Z0-9_-]{1,48}$/.test(instance) ? `arbora-world:${instance}:` : 'arbora-world:'
const seed = rawSeed !== null && /^\d{1,10}$/.test(rawSeed) && Number(rawSeed) <= 0xffffffff
  ? Number(rawSeed)
  : 42
let nativeElevation: NativeElevation | undefined
if (params.get('terrain') === NATIVE_RECIPE) {
  status.textContent = 'Loading planetary terrain…'
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}planet-engine/terrain-v1.wasm`)
    if (!response.ok) throw new Error(`Planet module returned HTTP ${response.status}.`)
    nativeElevation = await loadNativeElevation(await response.arrayBuffer())
  } catch (error) {
    status.textContent = 'Rust terrain is unavailable. Build the planet module and reload.'
    zoomControl.disabled = true
    throw error
  }
}
// Device profile: multisampling and the nearby-water effects follow it (CITY-ARCH-R016, CITY-PLANET-R002.6).
const profile = selectProfile({ coarsePointer: matchMedia('(pointer: coarse)').matches, shorterSideCssPx: Math.min(screen.width, screen.height), maxTextureDimension2D: 8192, softwareRenderer: detectSoftwareRenderer(), search: location.search })
const water = waterFeaturesFor(profile.tier)
canvas.dataset.profile = profile.name
const galaxy = createGalaxyLayer(seed)
let selected = galaxy.catalog.stars[0]
let system = createPreviewSystem(seed, selected.index, nativeElevation, water)
canvas.dataset.terrainRecipe = nativeElevation ? NATIVE_RECIPE : 'starter-v1'
const initialDistance = system.radius * 2.65
const maximumDistance = GALAXY_RADIUS_LY * 3.8 * LIGHT_YEAR_M
const navigation = createWorldNavigation(initialDistance, 6, maximumDistance)
if (params.get('start') === 'galaxy') navigation.seek(1)
const scene = new THREE.Scene()
const sky = createNebulaSky(seed)
scene.add(sky.group, galaxy.group, system.group, new THREE.HemisphereLight(0xe8f1ff, 0x829089, 2.1))
const camera = new THREE.PerspectiveCamera(48, 1, 0.0001, 5000)
const systemPicker = document.querySelector<HTMLSelectElement>('#system-picker')!
const selectedLabel = document.querySelector<HTMLElement>('#galactic-system')!
const atlasControls = document.querySelector<HTMLElement>('#atlas-controls')!
const instructions = document.querySelector<HTMLElement>('#instructions')!
const starButton = document.querySelector<HTMLButtonElement>('#focus-star')!
const surveyControls = document.querySelector<HTMLElement>('#survey-controls')!
const foundButton = document.querySelector<HTMLButtonElement>('#found-settlement')!
const lightingButton = document.querySelector<HTMLButtonElement>('#night-lighting')!
const settlementLabel = document.querySelector<HTMLElement>('#settlement-label')!
const surveyMessage = document.querySelector<HTMLElement>('#survey-message')!
const governorControls = document.querySelector<HTMLElement>('#governor-controls')!
const governorMessage = document.querySelector<HTMLElement>('#governor-message')!
const governorToggle = document.querySelector<HTMLButtonElement>('#governor-run')!
const walkButton = document.querySelector<HTMLButtonElement>('#walk-settlement')!
const walkControls = document.querySelector<HTMLElement>('#walk-controls')!
const targetDirection = new THREE.Vector3(...system.world.site.direction)
const desiredDirection = targetDirection.clone()
const moveRotation = new THREE.Quaternion()
const rotationIdentity = new THREE.Quaternion()
const lightDirection = new THREE.Vector3()
const settlementPosition = new THREE.Vector3()
const raycaster = new THREE.Raycaster()
let surveyDirection: BodyVector = system.world.site.direction
let settlement: Settlement | undefined
let siteIssue: string | null = null
let showNight = false
const bodyOrigin = new THREE.Vector3()
const eye = new THREE.Vector3()
const systemOrigin = new THREE.Vector3()
const horizontal = new THREE.Vector3()
const sideways = new THREE.Vector3()
const north = new THREE.Vector3(0, 1, 0)
const east = new THREE.Vector3(0, 0, 1)
const renderUp = new THREE.Vector3()
const atlasEye = new THREE.Vector3()
const galaxyTarget = new THREE.Vector3(...selected.positionLy)
const galaxyFocus = galaxyTarget.clone()
const galaxyOrigin = new THREE.Vector3()
let heading = 0.3
let pitch = 0.46
let atlasHeading = 0
let atlasPitch = 0.55
let focusStar = false
let starBlend = 0
const focusTint = new THREE.Color()

const sunLight = new THREE.DirectionalLight(0xffe5bd, 2.1)
sunLight.position.copy(targetDirection).add(new THREE.Vector3(0.7, 1, -0.2))
scene.add(sunLight)

function systemName(star: AtlasStar) {
  return star.index === 0 ? 'Home system' : `System ${star.index + 1}`
}

function addOption(star: AtlasStar) {
  if ([...systemPicker.options].some(option => option.value === String(star.index))) return
  systemPicker.add(new Option(systemName(star), String(star.index)))
}

addOption(selected)
addOption(galaxy.catalog.stars[1])

function label(distanceM: number) {
  if (distanceM >= LIGHT_YEAR_M) return `${formatKm.format(distanceM / LIGHT_YEAR_M)} ly`
  if (distanceM >= 149_597_870_700) return `${(distanceM / 149_597_870_700).toFixed(2)} AU`
  if (distanceM >= 1000) return `${formatKm.format(distanceM / 1000)} km`
  return `${distanceM.toFixed(1)} m`
}

async function run() {
  // WebGPU where the browser has it, WebGL2 through the same node materials where it does not. Every real device
  // profile multisamples; the software-GL profile of the CI browsers does not (CITY-ARCH-R016).
  const renderer = new WebGPURenderer({ canvas, antialias: profile.msaa, logarithmicDepthBuffer: true })
  await renderer.init()
  canvas.dataset.backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2'
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.setClearColor(0x09141f)
  function loadSurvey() {
    let raw: string | null = null
    try {
      raw = localStorage.getItem(`${savePrefix}${system.world.home.id}`)
    } catch {
      // Browser policies may disable storage for private play sessions.
    }
    settlement = parseSettlement(system.world, raw)
    surveyDirection = settlement?.direction ?? system.world.site.direction
    if (settlement) system.setSettlement(settlement)
    siteIssue = settlement ? null : validateSettlement(system.world, surveyDirection)
    targetDirection.fromArray(surveyDirection)
    desiredDirection.copy(targetDirection)
    refreshSurvey()
  }

  function saveSettlement(record: Settlement) {
    try {
      localStorage.setItem(`${savePrefix}${record.planetId}`, JSON.stringify(record))
      return true
    } catch {
      return false
    }
  }

  function refreshSurvey() {
    canvas.dataset.settlementId = settlement?.id ?? ''
    // the buildings of the settlement: the city hall and one id per lot, stable for one settlement
    canvas.dataset.buildingIds = settlement ? getSettlementLayout(settlement).parcels.map((parcel, index) => `${settlement!.id}/building/${parcel.civic ? 'city-hall' : index}`).join(',') : ''
    foundButton.disabled = siteIssue !== null || Boolean(settlement)
    foundButton.hidden = Boolean(settlement)
    for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-survey]')) button.hidden = Boolean(settlement)
    surveyMessage.textContent = settlement ? 'Settlement founded' : siteIssue ?? 'Dry footprint ready'
    if (settlement) {
      const economy = settlement.economy
      canvas.dataset.settlementDay = String(economy.day)
      canvas.dataset.projects = String(economy.builds.length)
      const decision = economy.day === 0 ? 'Ready' : economy.lastDecision === 'hold' ? 'Held reserve' : `Built ${economy.lastDecision}`
      governorMessage.textContent = `Day ${economy.day} · ${economy.population} residents · ${economy.food} food · ${economy.treasury} credits · ${decision}`
    } else {
      delete canvas.dataset.settlementDay
      delete canvas.dataset.projects
    }
  }

  function publishFocus() {
    canvas.dataset.systemId = system.world.id
    canvas.dataset.planetId = system.world.home.id
    canvas.dataset.planetRadius = String(system.world.home.radiusM)
    canvas.dataset.siteId = system.world.site.id
    selectedLabel.textContent = systemName(selected)
  }
  loadSurvey()
  publishFocus()

  let requested = false
  let lastTime = 0
  const pointers = new Map<number, { x: number; y: number }>()
  let pinching = false
  let dragged = false
  let settlingApproach = false
  const walk = createPreviewWalk(canvas, savePrefix, schedule)

  function schedule() {
    if (requested) return
    requested = true
    requestAnimationFrame(render)
  }

  function render(time: number) {
    requested = false
    const frameSeconds = lastTime ? (time - lastTime) / 1000 : 1 / 60
    const elapsed = Math.min(.05, frameSeconds)
    lastTime = time
    const moving = navigation.update(elapsed, reduceMotion.matches)
    const distance = navigation.distanceM
    const scale = 1 / distance

    const planetRadius = system.world.home.radiusM
    const atlasBlend = Math.max(starBlend, THREE.MathUtils.smoothstep(Math.log(distance / planetRadius), Math.log(6), Math.log(5_000)))
    const inGalaxy = distance > LIGHT_YEAR_M * 0.6
    const ease = reduceMotion.matches ? 1 : -Math.expm1(-11 * elapsed)
    const movingToSite = targetDirection.distanceToSquared(desiredDirection) > 1e-15
    if (settlingApproach && targetDirection.distanceToSquared(desiredDirection) * planetRadius ** 2 < 45 ** 2) {
      settlingApproach = false
      navigation.focus(310)
      schedule()
    }
    if (movingToSite) {
      moveRotation.setFromUnitVectors(targetDirection, desiredDirection)
      targetDirection.applyQuaternion(moveRotation.slerp(rotationIdentity, 1 - ease))
    } else {
      targetDirection.copy(desiredDirection)
    }
    galaxyFocus.lerp(galaxyTarget, ease)
    const starTarget = focusStar ? 1 : 0
    starBlend = THREE.MathUtils.lerp(starBlend, starTarget, ease)
    const movingToStar = Math.abs(starTarget - starBlend) > 0.00001
    if (!movingToStar) starBlend = starTarget
    const movingAcrossGalaxy = galaxyFocus.distanceToSquared(galaxyTarget) > 0.0001
    if (!movingAcrossGalaxy) galaxyFocus.copy(galaxyTarget)
    const currentStar = galaxy.catalog.stars[selected.index]
    if (!inGalaxy) {
      galaxyFocus.fromArray(currentStar.positionLy)
      galaxyTarget.copy(galaxyFocus)
    }

    // Render in camera-relative units while keeping the geographic and atlas addresses separate.
    bodyOrigin.copy(targetDirection).multiplyScalar(planetRadius + Math.max(0, system.terrain.height(targetDirection)))
    systemOrigin.copy(system.homeCentre).add(bodyOrigin).multiplyScalar(1 - starBlend)
    bodyOrigin.copy(systemOrigin).sub(system.homeCentre)
    horizontal.crossVectors(Math.abs(targetDirection.y) > 0.9999 ? east : north, targetDirection).normalize()
    sideways.crossVectors(targetDirection, horizontal)
    horizontal.multiplyScalar(Math.cos(heading)).addScaledVector(sideways, Math.sin(heading))
    camera.position.copy(targetDirection).multiplyScalar(Math.cos(pitch)).addScaledVector(horizontal, Math.sin(pitch))
    atlasEye.set(Math.sin(atlasHeading) * Math.sin(atlasPitch), Math.cos(atlasPitch), Math.cos(atlasHeading) * Math.sin(atlasPitch))
    camera.position.lerp(atlasEye, atlasBlend).normalize()
    renderUp.copy(targetDirection).lerp(north, atlasBlend).normalize()
    camera.up.copy(renderUp)
    camera.lookAt(0, 0, 0)
    const walking = walk.update(camera, bodyOrigin, distance, frameSeconds, reduceMotion.matches)
    camera.far = Math.min(1e12, Math.max(8, system.radius * 2.1 * scale, GALAXY_RADIUS_LY * LIGHT_YEAR_M * 2.6 * scale))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sky.group.position.copy(camera.position)
    const skyLight = THREE.MathUtils.smoothstep(Math.log(distance), 6.5, 16.7)
    focusTint.setRGB(0.72 + 0.28 * selected.warmth, 0.8, 1 - 0.22 * selected.warmth)
    sky.material.color.copy(focusTint).multiplyScalar(skyLight * (inGalaxy ? 0.25 : 0.95))
    sky.stars.material.opacity = 0.8 * skyLight * (inGalaxy ? 0.28 : 1)
    eye.copy(camera.position).multiplyScalar(distance).add(bodyOrigin)
    const projectionPixels = canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const localNoon = nativeElevation ? surveyDirection : system.world.site.direction
    const sign = showNight ? -1 : 1
    lightDirection.set(sign * localNoon[0], nativeElevation ? sign * localNoon[1] : .09, sign * localNoon[2]).normalize()
    sunLight.position.copy(lightDirection)
    const waterAnimating = Boolean(nativeElevation) && !reduceMotion.matches && distance < 6000
    const refining = system.update(distance, systemOrigin, bodyOrigin, eye, projectionPixels, lightDirection,
      reduceMotion.matches ? 0 : time / 1000)
    const canSurvey = system.terrain.group.visible && !focusStar && !walk.active
    surveyControls.hidden = !canSurvey
    governorControls.hidden = !settlement || !canSurvey
    walkButton.hidden = !settlement || (!walk.active && (!canSurvey || distance > 2100))
    walkButton.textContent = walk.active ? 'Return to atlas' : 'Walk settlement'
    walkControls.hidden = !walk.active
    canvas.dataset.lighting = showNight ? 'night' : 'day'
    settlementLabel.hidden = true
    if (settlement && canSurvey && distance > 11500) {
      const direction = settlement.direction
      settlementPosition.fromArray(direction)
      const facing = eye.dot(settlementPosition) > planetRadius
      settlementPosition.multiplyScalar(planetRadius + Math.max(0, system.terrain.height(settlementPosition)) + 12)
      settlementPosition.sub(bodyOrigin).multiplyScalar(scale).project(camera)
      if (facing && Math.abs(settlementPosition.x) < .95 && Math.abs(settlementPosition.y) < .95 &&
        Math.abs(settlementPosition.z) <= 1) {
        settlementLabel.hidden = false
        const x = (settlementPosition.x + 1) * canvas.clientWidth / 2
        const y = (1 - settlementPosition.y) * canvas.clientHeight / 2
        settlementLabel.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }
    }
    const panWeight = THREE.MathUtils.smoothstep(Math.log(distance / LIGHT_YEAR_M), Math.log(3), Math.log(600))
    galaxyOrigin.fromArray(selected.positionLy).lerp(galaxyFocus, panWeight)
    galaxy.position(galaxyOrigin, systemOrigin, distance, renderer.getPixelRatio())
    const labelOpacity = THREE.MathUtils.smoothstep(distance / LIGHT_YEAR_M, 8, 22)
    atlasControls.hidden = labelOpacity < 0.2
    galaxy.placeLabels(camera, canvas, selected, labelOpacity)

    zoomControl.value = String(Math.round((1 - navigation.fraction) * 1000))
    canvas.dataset.cameraDistance = String(distance)
    // the camera's focus on the body: the unit direction it looks down at
    canvas.dataset.focus = targetDirection.toArray().map(value => String(value)).join(',')
    const band = walk.active ? (canvas.dataset.walkLocation === 'city-hall' ? 'City hall' : 'Walking')
      : inGalaxy ? 'Galaxy' : focusStar && distance < SUN_RADIUS_M * 18 ? 'Star'
      : distance > planetRadius * 24 ? 'System' : distance > 2400 ? 'Planet' : 'Ground site'
    starButton.hidden = band !== 'System' && band !== 'Star'
    if (canvas.dataset.scaleBand !== band) {
      const context = inGalaxy ? `${galaxy.catalog.type} galaxy` : systemName(selected)
      status.textContent = `Seed ${seed} · ${band} · ${context}`
      instructions.textContent = walk.active ? 'WASD or direction buttons to move · Drag to look'
        : inGalaxy ? 'Drag to pan · Click a star to focus · Scroll or pinch to zoom'
        : 'Scroll or pinch to zoom · Drag to orbit'
      canvas.dataset.scaleBand = band
    }
    distanceLabel.textContent = label(distance)
    renderer.render(scene, camera)
    canvas.dataset.drawCalls = String(renderer.info.render.calls)
    if (moving || refining || walking || waterAnimating || movingToStar || movingToSite || (inGalaxy && movingAcrossGalaxy)) schedule()
  }

  function resize() {
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    schedule()
  }

  function zoom(delta: number) {
    walk.leave()
    settlingApproach = false
    navigation.zoom(delta, focusStar ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  }

  function selectSystem(star: AtlasStar) {
    focusStar = false
    if (star.index !== selected.index) {
      walk.cancelScene()
      scene.remove(system.group)
      system.dispose()
      system = createPreviewSystem(seed, star.index, nativeElevation, water)
      scene.add(system.group)
      selected = star
      showNight = false
      lightingButton.setAttribute('aria-pressed', 'false')
      loadSurvey()
      publishFocus()
    }
    galaxyTarget.fromArray(star.positionLy)
    addOption(star)
    systemPicker.value = String(star.index)
    schedule()
  }

  systemPicker.addEventListener('change', () => {
    const star = galaxy.catalog.stars[Number(systemPicker.value)]
    if (star) selectSystem(star)
  })

  canvas.addEventListener('wheel', event => {
    event.preventDefault()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1
    zoom(THREE.MathUtils.clamp(event.deltaY * unit * 0.008, -3.5, 3.5))
  }, { passive: false })

  canvas.addEventListener('pointerdown', event => {
    if (pointers.size === 0) dragged = false
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size > 1) pinching = true
  })
  canvas.addEventListener('pointermove', event => {
    const last = pointers.get(event.pointerId)
    if (!last) return
    const current = { x: event.clientX, y: event.clientY }
    if (walk.active) {
      walk.turn(current.x - last.x, current.y - last.y)
      pointers.set(event.pointerId, current)
      return
    }
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1]
    if (other) {
      const before = Math.hypot(last.x - other.x, last.y - other.y)
      const after = Math.hypot(current.x - other.x, current.y - other.y)
      if (before > 0 && after > 0) zoom(-4 * Math.log(after / before))
    } else if (!pinching) {
      const dx = current.x - last.x
      const dy = current.y - last.y
      if (Math.abs(dx) + Math.abs(dy) > 1) dragged = true
      if (navigation.distanceM > LIGHT_YEAR_M * 0.6) {
        const speed = navigation.distanceM / LIGHT_YEAR_M / Math.max(1, canvas.clientHeight)
        galaxyTarget.x -= dx * speed
        galaxyTarget.z -= dy * speed * 1.3
        galaxyTarget.clampLength(0, GALAXY_RADIUS_LY * 1.2)
        galaxyFocus.copy(galaxyTarget)
      } else if (navigation.distanceM > system.world.home.radiusM * 5_000) {
        atlasHeading -= dx * 0.006
        atlasPitch = THREE.MathUtils.clamp(atlasPitch + dy * 0.005, 0.1, 1.46)
      } else if (event.shiftKey || event.buttons === 2) {
        const dragScale = Math.min(0.003, navigation.distanceM / (system.world.home.radiusM * 520))
        targetDirection.addScaledVector(horizontal, dy * dragScale).addScaledVector(sideways, dx * dragScale).normalize()
        desiredDirection.copy(targetDirection)
      } else {
        heading -= dx * 0.006
        pitch = THREE.MathUtils.clamp(pitch + dy * 0.005, 0.03, 1.46)
      }
      schedule()
    }
    pointers.set(event.pointerId, current)
  })
  const endPointer = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    if (pointers.size === 0) pinching = false
  }
  function selectSurvey(direction: BodyVector) {
    if (settlement) return
    surveyDirection = direction
    siteIssue = validateSettlement(system.world, direction)
    system.setSurvey(direction)
    desiredDirection.fromArray(direction)
    refreshSurvey()
    schedule()
  }

  canvas.addEventListener('pointerup', event => {
    if (!walk.active && !pinching && !dragged && event.button === 0) {
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top
      if (navigation.distanceM > LIGHT_YEAR_M * 0.6) {
        const star = galaxy.pick(x, y, camera, canvas)
        if (star) selectSystem(star)
      } else if (!settlement && !focusStar && system.terrain.group.visible) {
        const pointer = new THREE.Vector2(2 * x / bounds.width - 1, 1 - 2 * y / bounds.height)
        raycaster.setFromCamera(pointer, camera)
        const hit = raycaster.intersectObjects(system.terrain.group.children.filter(mesh => mesh.visible), false)[0]
        if (hit) {
          const normal = hit.point.multiplyScalar(navigation.distanceM).add(bodyOrigin).normalize()
          selectSurvey([normal.x, normal.y, normal.z])
          canvas.dataset.pickedSite = 'true'
        }
      }
    }
    endPointer(event)
  })
  canvas.addEventListener('pointercancel', endPointer)
  canvas.addEventListener('lostpointercapture', endPointer)
  canvas.addEventListener('contextmenu', event => event.preventDefault())

  zoomControl.addEventListener('input', () => {
    walk.leave()
    settlingApproach = false
    navigation.seek(1 - zoomControl.valueAsNumber / 1000, focusStar ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  })
  canvas.addEventListener('keydown', event => {
    if (walk.keydown(event)) return
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return
    event.preventDefault()
    zoom(event.key === '-' ? 1.25 : -1.25)
  })
  starButton.addEventListener('click', () => {
    focusStar = true
    navigation.focus(SUN_RADIUS_M * 3.25)
    schedule()
  })
  walkButton.addEventListener('click', () => {
    if (walk.active) walk.leave()
    else if (settlement) walk.start(system.world, settlement)
  })
  document.querySelector('#recenter')!.addEventListener('click', () => {
    walk.leave()
    if (focusStar) navigation.focus(system.radius * 2.65)
    focusStar = false
    desiredDirection.fromArray(surveyDirection)
    galaxyTarget.fromArray(selected.positionLy)
    schedule()
  })
  foundButton.addEventListener('click', () => {
    if (settlement || siteIssue) return
    settlement = createSettlement(system.world, surveyDirection)
    system.setSettlement(settlement)
    refreshSurvey()
    if (!saveSettlement(settlement)) surveyMessage.textContent = 'Settlement founded in this session. Browser storage is unavailable.'
    settlingApproach = true
    schedule()
  })
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-survey]')) {
    button.addEventListener('click', () => {
      if (settlement) return
      const preference = button.dataset.survey === 'coastal' ? 'coastal' : 'inland'
      const recommendation = recommendSettlement(system.world, preference)
      if (recommendation) selectSurvey(recommendation)
    })
  }
  let governorTimer: number | undefined
  const visited = new Map<string, Settlement>()

  function advanceColony(record: Settlement) {
    const economy = tickSettlementEconomy(record.economy, 'neural')
    const next = { ...record, economy }
    visited.set(next.id, next)
    const saved = saveSettlement(next)
    if (next.id === settlement?.id) {
      settlement = next
      if (economy.builds !== record.economy.builds) {
        system.setSettlement(next)
        walk.refresh(next)
      }
      refreshSurvey()
      if (!saved) surveyMessage.textContent = 'Browser storage is unavailable.'
      schedule()
    }
  }

  document.querySelector('#governor-step')!.addEventListener('click', () => {
    if (settlement) advanceColony(settlement)
  })
  governorToggle.addEventListener('click', () => {
    if (governorTimer !== undefined) {
      window.clearInterval(governorTimer)
      governorTimer = undefined
    } else {
      if (settlement) visited.set(settlement.id, settlement)
      governorTimer = window.setInterval(() => {
        if (settlement) visited.set(settlement.id, settlement)
        for (const record of visited.values()) advanceColony(record)
      }, 1600)
    }
    governorToggle.setAttribute('aria-pressed', String(governorTimer !== undefined))
    governorToggle.textContent = governorTimer === undefined ? 'Run governor' : 'Pause governor'
  })
  lightingButton.addEventListener('click', () => {
    showNight = !showNight
    lightingButton.setAttribute('aria-pressed', String(showNight))
    schedule()
  })
  window.addEventListener('resize', resize)
  canvas.dataset.nebulaResolution = '512x256'
  sky.refine((width, height) => {
    canvas.dataset.nebulaResolution = `${width}x${height}`
    schedule()
  })
  resize()
}

run().catch((error: unknown) => {
  console.error(error)
  status.textContent = 'The world preview requires WebGL2.'
  zoomControl.disabled = true
})
