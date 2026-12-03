import * as THREE from 'three'
import { createWorldNavigation } from '../engine/planet/navigation.js'
import { createSphericalTerrain } from '../engine/planet/spherical-terrain.js'
import { createSurfaceFrame, generateStarterSystem } from '../engine/planet/starter-world.js'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const canvas = document.querySelector('canvas')!
const zoomControl = document.querySelector<HTMLInputElement>('#zoom')!
const distanceLabel = document.querySelector('#distance')!
const formatKm = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const rawSeed = new URLSearchParams(location.search).get('seed')
const seed = rawSeed !== null && /^\d{1,10}$/.test(rawSeed) && Number(rawSeed) <= 0xffffffff
  ? Number(rawSeed)
  : 42
const world = generateStarterSystem(seed)
const home = world.home
const planetRadius = home.radiusM
const systemRadius = world.planets.at(-1)!.orbitM
const initialDistance = systemRadius * 2.65
const navigation = createWorldNavigation(initialDistance, 6, initialDistance * 1.8)
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(48, 1, 0.0001, 5000)
const terrain = createSphericalTerrain(planetRadius, world.terrainPhase)
const surfaceOrigin = new THREE.Vector3(...world.site.anchorM)
const targetDirection = new THREE.Vector3(...world.site.direction)
const bodyOrigin = new THREE.Vector3()
const eye = new THREE.Vector3()
const systemOrigin = new THREE.Vector3()
const horizontal = new THREE.Vector3()
const sideways = new THREE.Vector3()
const north = new THREE.Vector3(0, 1, 0)
const position = new THREE.Vector3()
let heading = 0.3
let pitch = 0.46

scene.add(terrain.group, new THREE.HemisphereLight(0xe1efff, 0x516e65, 1.85))
const sunLight = new THREE.DirectionalLight(0xffe5bd, 2.1)
sunLight.position.copy(targetDirection).add(new THREE.Vector3(0.7, 1, -0.2))
scene.add(sunLight)

const sphere = new THREE.SphereGeometry(1, 24, 16)
function dot(colour: number) {
  return new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: colour }))
}

const orbitGroup = new THREE.Group()
const solar = dot(0xffc571)
const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x426479, transparent: true })
const planetMarkers = world.planets.map(planet => {
  const path = Array.from({ length: 256 }, (_, index) => {
    const radians = index * Math.PI / 128
    return new THREE.Vector3(Math.cos(radians), 0, Math.sin(radians))
  })
  const orbit = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(path), orbitMaterial)
  const marker = dot(planet === home ? 0x9ce6da : planet.kind === 'giant' ? 0xbdafce : 0xa1a3a5)
  orbitGroup.add(orbit, marker)
  return {
    planet, orbit, marker,
    centre: new THREE.Vector3(planet.orbitM * Math.cos(planet.phase), 0, planet.orbitM * Math.sin(planet.phase)),
  }
})
const homeCentre = planetMarkers.find(entry => entry.planet === home)!.centre
orbitGroup.add(solar)
scene.add(orbitGroup)

const survey = new THREE.Group()
const grid = new THREE.GridHelper(80, 8, 0xcbf5dd, 0x96c1a1)
grid.position.y = 0.15
const post = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xf0bb75 }))
post.position.y = 1.9
survey.add(grid, post)
const frame = createSurfaceFrame(world.site.anchorM)
const axis = (vector: [number, number, number]) =>
  new THREE.Vector3(...frame.toBody(vector)).sub(surfaceOrigin).normalize()
survey.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis([1, 0, 0]), axis([0, 1, 0]), axis([0, 0, 1])))
scene.add(survey)

function label(distanceM: number) {
  if (distanceM >= 149_597_870_700) return `${(distanceM / 149_597_870_700).toFixed(2)} AU`
  if (distanceM >= 1000) return `${formatKm.format(distanceM / 1000)} km`
  return `${distanceM.toFixed(1)} m`
}

function run() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true })
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.setClearColor(0x09141f)
  canvas.dataset.planetId = home.id
  canvas.dataset.siteId = world.site.id

  let requested = false
  let lastTime = 0
  const pointers = new Map<number, { x: number; y: number }>()
  let pinching = false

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

    // The projection always looks at one geographic target, with one relative scale per frame.
    bodyOrigin.copy(targetDirection).multiplyScalar(planetRadius + Math.max(0, terrain.height(targetDirection)))
    systemOrigin.copy(homeCentre).add(bodyOrigin)
    horizontal.crossVectors(Math.abs(targetDirection.y) > 0.9999 ? position.set(0, 0, 1) : north, targetDirection).normalize()
    sideways.crossVectors(targetDirection, horizontal)
    horizontal.multiplyScalar(Math.cos(heading)).addScaledVector(sideways, Math.sin(heading))
    camera.position.copy(targetDirection).multiplyScalar(Math.cos(pitch)).addScaledVector(horizontal, Math.sin(pitch))
    camera.up.copy(targetDirection)
    camera.lookAt(0, 0, 0)
    camera.far = Math.min(1e12, Math.max(8, systemRadius * 2.1 * scale))
    camera.updateProjectionMatrix()
    eye.copy(camera.position).multiplyScalar(distance).add(bodyOrigin)
    const projectionPixels = canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const refining = terrain.update(eye, bodyOrigin, scale, projectionPixels)

    orbitGroup.position.copy(systemOrigin).negate().multiplyScalar(scale)
    orbitMaterial.opacity = THREE.MathUtils.smoothstep(distance, planetRadius * 18, planetRadius * 90)
    orbitGroup.visible = orbitMaterial.opacity > 0.025
    solar.scale.setScalar(Math.max(696_340_000 * scale, 0.011))
    for (const { planet, orbit, marker, centre } of planetMarkers) {
      orbit.scale.setScalar(planet.orbitM * scale)
      marker.position.copy(centre).multiplyScalar(scale)
      const physicalSize = planet.radiusM * scale
      // Stop enlarging the home marker as its actual terrain becomes resolvable.
      marker.visible = planet !== home || physicalSize < 0.009
      marker.scale.setScalar(Math.max(physicalSize, planet === home ? 0.007 : 0.005))
    }

    survey.position.copy(surfaceOrigin).sub(bodyOrigin).multiplyScalar(scale)
    survey.scale.setScalar(scale)
    survey.visible = surfaceOrigin.distanceTo(eye) < 2400

    zoomControl.value = String(Math.round((1 - navigation.fraction) * 1000))
    canvas.dataset.cameraDistance = String(distance)
    const band = distance > planetRadius * 24 ? 'System' : distance > 2400 ? 'Planet' : 'Ground site'
    if (canvas.dataset.scaleBand !== band) {
      status.textContent = `Seed ${seed} · ${band}`
      canvas.dataset.scaleBand = band
    }
    distanceLabel.textContent = label(distance)
    renderer.render(scene, camera)
    canvas.dataset.drawCalls = String(renderer.info.render.calls)
    if (moving || refining) schedule()
  }

  function resize() {
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    schedule()
  }

  function zoom(delta: number) {
    navigation.zoom(delta)
    schedule()
  }

  canvas.addEventListener('wheel', event => {
    event.preventDefault()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1
    zoom(THREE.MathUtils.clamp(event.deltaY * unit * 0.008, -3.5, 3.5))
  }, { passive: false })

  canvas.addEventListener('pointerdown', event => {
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
      if (event.shiftKey || event.buttons === 2) {
        const dragScale = Math.min(0.003, navigation.distanceM / (planetRadius * 520))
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
  canvas.addEventListener('pointerup', endPointer)
  canvas.addEventListener('pointercancel', endPointer)
  canvas.addEventListener('lostpointercapture', endPointer)
  canvas.addEventListener('contextmenu', event => event.preventDefault())

  zoomControl.addEventListener('input', () => {
    navigation.seek(1 - zoomControl.valueAsNumber / 1000)
    schedule()
  })
  canvas.addEventListener('keydown', event => {
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return
    event.preventDefault()
    zoom(event.key === '-' ? 1.25 : -1.25)
  })
  document.querySelector('#recenter')!.addEventListener('click', () => {
    targetDirection.set(...world.site.direction)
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
