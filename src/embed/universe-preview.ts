import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createSurfaceFrame, generateStarterSystem, terrainHeight } from '../engine/planet/starter-world.js'

type View = 'system' | 'planet' | 'site'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const canvas = document.querySelector('canvas')!
const buttons = [...document.querySelectorAll<HTMLButtonElement>('button[data-view]')]
const rawSeed = new URLSearchParams(location.search).get('seed')
const seed = rawSeed !== null && /^\d{1,10}$/.test(rawSeed) && Number(rawSeed) <= 0xffffffff
  ? Number(rawSeed)
  : 42
const world = generateStarterSystem(seed)
const frame = createSurfaceFrame(world.site.anchorM)
const body = world.home
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 10_000)
const controls = new OrbitControls(camera, canvas)
const viewObjects = new THREE.Group()
scene.add(viewObjects, new THREE.HemisphereLight(0xd6ebff, 0x566863, 2))
const sunlight = new THREE.DirectionalLight(0xffe5bc, 3)
sunlight.position.set(2, 3, 1)
scene.add(sunlight)

function sphere(radius: number, colour: number, lit = true) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 20),
    lit ? new THREE.MeshStandardMaterial({ color: colour }) : new THREE.MeshBasicMaterial({ color: colour }),
  )
}

function systemView() {
  const scale = world.planets.at(-1)!.orbitM / 90
  viewObjects.add(sphere(3.4, 0xffca75, false))
  for (const planet of world.planets) {
    const orbit = planet.orbitM / scale
    const path = Array.from({ length: 128 }, (_, index) => {
      const angle = index * Math.PI / 64
      return new THREE.Vector3(orbit * Math.cos(angle), 0, orbit * Math.sin(angle))
    })
    viewObjects.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(path),
      new THREE.LineBasicMaterial({ color: 0x415967 }),
    ))
    const model = sphere(planet.kind === 'giant' ? 2 : 1.25, planet === body ? 0x77ded3 : 0xa89dad)
    model.position.set(orbit * Math.cos(planet.phase), 0, orbit * Math.sin(planet.phase))
    viewObjects.add(model)
  }
  camera.position.set(15, 123, 95)
  return 'System · schematic body sizes'
}

function planetView() {
  const globe = new THREE.SphereGeometry(25, 128, 64)
  const vertices = globe.getAttribute('position')
  const colors: number[] = []
  const land = new THREE.Color(0x4f8969)
  const water = new THREE.Color(0x246892)
  for (let index = 0; index < vertices.count; index++) {
    const direction = [vertices.getX(index) / 25, vertices.getY(index) / 25, vertices.getZ(index) / 25] as const
    const color = terrainHeight(direction, world.terrainPhase) > 0 ? land : water
    colors.push(color.r, color.g, color.b)
  }
  globe.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  viewObjects.add(new THREE.Mesh(globe, new THREE.MeshStandardMaterial({ vertexColors: true })))
  const marker = sphere(0.47, 0xffda97, false)
  const direction = new THREE.Vector3(...world.site.direction)
  marker.position.copy(direction).multiplyScalar(25.25)
  viewObjects.add(marker)
  camera.position.copy(direction.multiplyScalar(67)).add(new THREE.Vector3(0, 12, 0))
  return 'Planet · gold marker shows the ground site'
}

function siteView() {
  const widthM = 800
  const ground = new THREE.PlaneGeometry(widthM, widthM, 48, 48)
  ground.rotateX(-Math.PI / 2)
  const vertices = ground.getAttribute('position')
  const colors: number[] = []
  const land = new THREE.Color(0x56856c)
  const water = new THREE.Color(0x246c82)
  for (let index = 0; index < vertices.count; index++) {
    const point = frame.toBody([vertices.getX(index), 0, vertices.getZ(index)])
    const distance = Math.hypot(...point)
    const direction = [point[0] / distance, point[1] / distance, point[2] / distance] as const
    const heightM = terrainHeight(direction, world.terrainPhase)
    const radius = body.radiusM + Math.max(0, heightM)
    const local = frame.toLocal([direction[0] * radius, direction[1] * radius, direction[2] * radius])
    vertices.setXYZ(index, ...local)
    const color = heightM > 0 ? land : water
    colors.push(color.r, color.g, color.b)
  }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  ground.computeVertexNormals()
  viewObjects.add(new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ vertexColors: true })))
  const surveyMarker = new THREE.Mesh(
    new THREE.BoxGeometry(1, 2, 1),
    new THREE.MeshStandardMaterial({ color: 0xf3b86d }),
  )
  surveyMarker.position.y = 1
  viewObjects.add(surveyMarker)
  const grid = new THREE.GridHelper(80, 8, 0xbee9d3, 0x81b7a6)
  grid.position.y = 0.1
  viewObjects.add(grid)
  camera.position.set(28, 16, 34)
  return 'Ground site · metre scale · 10 m grid'
}

function disposeView() {
  viewObjects.traverse(object => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
      object.geometry.dispose()
      object.material.dispose()
    }
  })
  viewObjects.clear()
}

function run() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.setClearColor(0x09141f)
  const render = () => renderer.render(scene, camera)
  const resize = () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    render()
  }

  const views = { system: systemView, planet: planetView, site: siteView }
  function select(view: View) {
    disposeView()
    controls.target.set(0, 0, 0)
    controls.minDistance = view === 'site' ? 4 : view === 'planet' ? 28 : 20
    controls.maxDistance = view === 'site' ? 390 : 280
    const label = views[view]()
    controls.update()
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.view === view))
    canvas.dataset.planetId = body.id
    status.textContent = `Seed ${seed} · ${label}`
    render()
  }
  resize()
  window.addEventListener('resize', resize)
  controls.addEventListener('change', render)
  for (const button of buttons) button.addEventListener('click', () => select(button.dataset.view as View))
  select('system')
}

try {
  run()
} catch (error) {
  console.error(error)
  status.textContent = 'The world preview requires WebGL2.'
  for (const button of buttons) button.disabled = true
}
