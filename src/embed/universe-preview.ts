import * as THREE from 'three'
import { createWorldNavigation } from '../engine/planet/navigation.js'
import { GALAXY_RADIUS_LY, LIGHT_YEAR_M, type AtlasStar } from '../engine/galaxy/catalog.js'
import { createGalaxyLayer } from './preview-galaxy.js'
import { createPreviewSystem, SUN_RADIUS_M } from './preview-system.js'
import { createNebulaSky } from './preview-space.js'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const canvas = document.querySelector('canvas')!
const zoomControl = document.querySelector<HTMLInputElement>('#zoom')!
const distanceLabel = document.querySelector('#distance')!
const formatKm = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const rawSeed = new URLSearchParams(location.search).get('seed')
const seed = rawSeed !== null && /^\d{1,10}$/.test(rawSeed) && Number(rawSeed) <= 0xffffffff
  ? Number(rawSeed)
  : 42
const galaxy = createGalaxyLayer(seed)
let selected = galaxy.catalog.stars[0]
let system = createPreviewSystem(seed, selected.index)
const initialDistance = system.radius * 2.65
const maximumDistance = GALAXY_RADIUS_LY * 3.8 * LIGHT_YEAR_M
const navigation = createWorldNavigation(initialDistance, 6, maximumDistance)
if (new URLSearchParams(location.search).get('start') === 'galaxy') navigation.seek(1)
const scene = new THREE.Scene()
const sky = createNebulaSky(seed)
scene.add(sky.group, galaxy.group, system.group, new THREE.HemisphereLight(0xe8f1ff, 0x829089, 2.1))
const camera = new THREE.PerspectiveCamera(48, 1, 0.0001, 5000)
const systemPicker = document.querySelector<HTMLSelectElement>('#system-picker')!
const selectedLabel = document.querySelector<HTMLElement>('#galactic-system')!
const atlasControls = document.querySelector<HTMLElement>('#atlas-controls')!
const instructions = document.querySelector<HTMLElement>('#instructions')!
const starButton = document.querySelector<HTMLButtonElement>('#focus-star')!
const targetDirection = new THREE.Vector3(...system.world.site.direction)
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

function run() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true })
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.setClearColor(0x09141f)
  function publishFocus() {
    canvas.dataset.systemId = system.world.id
    canvas.dataset.planetId = system.world.home.id
    canvas.dataset.siteId = system.world.site.id
    selectedLabel.textContent = systemName(selected)
  }
  publishFocus()

  let requested = false
  let lastTime = 0
  const pointers = new Map<number, { x: number; y: number }>()
  let pinching = false
  let dragged = false

  function schedule() {
    if (requested) return
    requested = true
    requestAnimationFrame(render)
  }

  function render(time: number) {
    requested = false
    const elapsed = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 1 / 60
    lastTime = time
    const moving = navigation.update(elapsed, reduceMotion.matches)
    const distance = navigation.distanceM
    const scale = 1 / distance

    const planetRadius = system.world.home.radiusM
    const atlasBlend = Math.max(starBlend, THREE.MathUtils.smoothstep(Math.log(distance / planetRadius), Math.log(6), Math.log(5_000)))
    const inGalaxy = distance > LIGHT_YEAR_M * 0.6
    const ease = reduceMotion.matches ? 1 : -Math.expm1(-11 * elapsed)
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
    const refining = system.update(distance, systemOrigin, bodyOrigin, eye, projectionPixels)
    const panWeight = THREE.MathUtils.smoothstep(Math.log(distance / LIGHT_YEAR_M), Math.log(3), Math.log(600))
    galaxyOrigin.fromArray(selected.positionLy).lerp(galaxyFocus, panWeight)
    galaxy.position(galaxyOrigin, systemOrigin, distance, renderer.getPixelRatio())
    const labelOpacity = THREE.MathUtils.smoothstep(distance / LIGHT_YEAR_M, 8, 22)
    atlasControls.hidden = labelOpacity < 0.2
    galaxy.placeLabels(camera, canvas, selected, labelOpacity)

    zoomControl.value = String(Math.round((1 - navigation.fraction) * 1000))
    canvas.dataset.cameraDistance = String(distance)
    const band = inGalaxy ? 'Galaxy' : focusStar && distance < SUN_RADIUS_M * 18 ? 'Star'
      : distance > planetRadius * 24 ? 'System' : distance > 2400 ? 'Planet' : 'Ground site'
    starButton.hidden = band !== 'System' && band !== 'Star'
    if (canvas.dataset.scaleBand !== band) {
      const context = inGalaxy ? `${galaxy.catalog.type} galaxy` : systemName(selected)
      status.textContent = `Seed ${seed} · ${band} · ${context}`
      instructions.textContent = inGalaxy ? 'Drag to pan · Click a star to focus · Scroll or pinch to zoom'
        : 'Scroll or pinch to zoom · Drag to orbit'
      canvas.dataset.scaleBand = band
    }
    distanceLabel.textContent = label(distance)
    renderer.render(scene, camera)
    canvas.dataset.drawCalls = String(renderer.info.render.calls)
    if (moving || refining || movingToStar || (inGalaxy && movingAcrossGalaxy)) schedule()
  }

  function resize() {
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    schedule()
  }

  function zoom(delta: number) {
    navigation.zoom(delta, focusStar ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  }

  function selectSystem(star: AtlasStar) {
    focusStar = false
    if (star.index !== selected.index) {
      scene.remove(system.group)
      system.dispose()
      system = createPreviewSystem(seed, star.index)
      scene.add(system.group)
      selected = star
      targetDirection.set(...system.world.site.direction)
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
  canvas.addEventListener('pointerup', event => {
    if (!pinching && !dragged && navigation.distanceM > LIGHT_YEAR_M * 0.6) {
      const bounds = canvas.getBoundingClientRect()
      const star = galaxy.pick(event.clientX - bounds.left, event.clientY - bounds.top, camera, canvas)
      if (star) selectSystem(star)
    }
    endPointer(event)
  })
  canvas.addEventListener('pointercancel', endPointer)
  canvas.addEventListener('lostpointercapture', endPointer)
  canvas.addEventListener('contextmenu', event => event.preventDefault())

  zoomControl.addEventListener('input', () => {
    navigation.seek(1 - zoomControl.valueAsNumber / 1000, focusStar ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  })
  canvas.addEventListener('keydown', event => {
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return
    event.preventDefault()
    zoom(event.key === '-' ? 1.25 : -1.25)
  })
  starButton.addEventListener('click', () => {
    focusStar = true
    navigation.focus(SUN_RADIUS_M * 3.25)
    schedule()
  })
  document.querySelector('#recenter')!.addEventListener('click', () => {
    if (focusStar) navigation.focus(system.radius * 2.65)
    focusStar = false
    targetDirection.set(...system.world.site.direction)
    galaxyTarget.fromArray(selected.positionLy)
    schedule()
  })
  window.addEventListener('resize', resize)
  resize()
}

try {
  run()
} catch (error) {
  console.error(error)
  status.textContent = 'The world preview requires WebGL2.'
  zoomControl.disabled = true
}
