// spec: CITY-WORLD-R126
// spec: CITY-WORLD-R127
// spec: CITY-PLANET-R018
import { atmosphereDesk } from './aircolumn.js'
import { councilPanel } from './councils.js'
import { dispatch } from '../engine/planet/freight.js'
import { freightPanel } from './freight.js'
// spec: CITY-WORLD-R125
import { regionStep, type RegionView } from '../engine/planet/region.js'
// spec: CITY-RENDER-R018
import { forecast, weatherStep, type WeatherMode } from '../engine/planet/district-weather.js'
// spec: CITY-RENDER-R017
// spec: CITY-RENDER-R014
import { localEmission, skyTransition, type SkyScale } from './nebula-texture.js'
// spec: CITY-WORLD-R123
import { rollMap, type MapState } from './map-selection.js'
// spec: CITY-RENDER-R013
import { viewTransition, type View } from './district-scenery.js'
import * as THREE from 'three'
// spec: CITY-RENDER-R001.1
import { backendOf, createRenderer, selectBackend } from '../engine/render/backend.js'
import { detectSoftwareRenderer, probeWebgpuAdapter, selectProfile } from '../engine/arch/profiles.js'
import { createSettlement, getSettlementLayout, parseSettlement, recommendSettlement, validateSettlement, type BodyVector, type Settlement } from '../engine/planet/settlement.js'
// spec: CITY-WORLD-R122
import { objectives, order, prices, Refusal, transition, type Order } from '../engine/planet/first-settlement.js'
import { dayOf, GOVERNOR_DAY_REAL_S } from '../engine/core/clock.js'
import { readWorldRecord, worldSaveKey, writeWorldRecord } from '../engine/runtime/save.js'
import { settlementCapacity } from '../engine/planet/settlement-economy.js'
import { waterFeaturesFor } from '../engine/planet/surface-water.js'
import { createWorldNavigation } from '../engine/planet/navigation.js'
import { loadNativeElevation } from '../engine/planet/native-terrain.js'
import { NATIVE_RECIPE, type NativeElevation } from '../engine/planet/starter-world.js'
import { GALAXY_RADIUS_LY, LIGHT_YEAR_M, type AtlasStar } from '../engine/galaxy/catalog.js'
import { createGalaxyLayer } from './galaxy.js'
import { createSystem, SUN_RADIUS_M } from './system.js'
import { createNebulaSky } from './space.js'
import { prepareDistrict } from './settlement.js'
import { createWalk } from './walk.js'
import { followHost, readHost } from './host.js'

const status = document.querySelector<HTMLParagraphElement>('#status')!
const canvas = document.querySelector('canvas')!
const zoomControl = document.querySelector<HTMLInputElement>('#zoom')!
const distanceLabel = document.querySelector('#distance')!
const formatKm = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const params = new URLSearchParams(location.search)
const rawSeed = params.get('seed')
const instance = params.get('instance') ?? ''
const saveInstance = /^[a-zA-Z0-9_-]{1,48}$/.test(instance) ? instance : ''
// Every world names its seed (CITY-PACKAGE-R004.2): a page opened without one continues the world it showed last, or
// draws a new one, and names it in the address. A malformed seed refuses.
const SEED_RECORD = worldSaveKey(saveInstance, 'seed')
const isSeed = (text: string | null): text is string => text !== null && /^\d{1,10}$/.test(text) && Number(text) <= 0xffffffff
if (rawSeed !== null && !isSeed(rawSeed)) {
  status.textContent = 'This world needs a seed: open the page with ?seed=<an integer from 0 to 4294967295>.'
  throw new Error('BAD_QUERY: seed is not an integer from 0 to 4294967295')
}
const lastSeed = readWorldRecord(SEED_RECORD)
const seed = Number(rawSeed ?? (isSeed(lastSeed) ? lastSeed : crypto.getRandomValues(new Uint32Array(1))[0]))
writeWorldRecord(SEED_RECORD, String(seed))
if (rawSeed === null) {
  const named = new URL(location.href)
  named.searchParams.set('seed', String(seed))
  history.replaceState(history.state, '', named)
}
// spec: CITY-PACKAGE-R001.5 -- the wait for a host runs beside the renderer start.
const hostArrival = readHost()
let nativeElevation: NativeElevation | undefined
if (params.get('terrain') === NATIVE_RECIPE) {
  status.textContent = 'Loading planetary terrain…'
  try {
    const response = await fetch(new URL('./planet-engine/terrain-v1.wasm', document.baseURI))
    if (!response.ok) throw new Error(`Planet module returned HTTP ${response.status}.`)
    nativeElevation = await loadNativeElevation(await response.arrayBuffer())
  } catch (error) {
    status.textContent = 'Rust terrain is unavailable. Build the planet module and reload.'
    zoomControl.disabled = true
    throw error
  }
}
// Device profile: multisampling and the nearby-water effects follow it (CITY-ARCH-R016, CITY-PLANET-R002.6).
const webgpuAdapter = await probeWebgpuAdapter()
const profile = selectProfile({ coarsePointer: matchMedia('(pointer: coarse)').matches, shorterSideCssPx: Math.min(screen.width, screen.height), maxTextureDimension2D: 8192, crossOriginIsolated: globalThis.crossOriginIsolated === true, webgpuAdapter, softwareRenderer: detectSoftwareRenderer(), search: location.search })
const water = waterFeaturesFor(profile.tier)
canvas.dataset.profile = profile.name
const galaxy = createGalaxyLayer(seed)
let selected = galaxy.catalog.stars[0]
let system = createSystem(seed, selected.index, nativeElevation, water)
canvas.dataset.terrainRecipe = nativeElevation ? NATIVE_RECIPE : 'starter-v1'
const initialDistance = system.radius * 2.65
const maximumDistance = GALAXY_RADIUS_LY * 3.8 * LIGHT_YEAR_M
const navigation = createWorldNavigation(initialDistance, 6, maximumDistance)
if (params.get('start') === 'galaxy') navigation.seek(1)
const scene = new THREE.Scene()
const sky = createNebulaSky(seed)
const skylight = new THREE.HemisphereLight(0xe4f3ff, 0x9b8791, 2.1)
scene.add(sky.group, galaxy.group, system.group, skylight)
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
let lighting: 'day' | 'night' = 'day'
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
let heading = -1.04
let pitch = 0.46
let atlasHeading = 0
let atlasPitch = 0.55
let focus: 'planet' | 'star' | 'approach' = 'planet'
let starBlend = 0
let skyScale: SkyScale = 'local'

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
  // spec: CITY-RENDER-R001.1 — one backend choice at startup: WebGPU where the browser has it, WebGL2 through the
  // same node materials where it does not. Every real device profile multisamples; the software-GL profile of the
  // CI browsers does not (CITY-ARCH-R016).
  const renderer = await createRenderer(canvas, await selectBackend(canvas, location.search), { antialias: profile.msaa, logarithmicDepthBuffer: true })
  const host = await hostArrival
  canvas.dataset.host = host ? 'present' : 'none'
  canvas.dataset.kitFamilies = String(await prepareDistrict(seed, host?.kitBaseUrl ?? './city-kit'))
  canvas.dataset.backend = backendOf(renderer)
  let view: View = 'controls'
  function changeView(event: 'toggle' | 'escape') {
    view = viewTransition(view, event)
    document.body.dataset.view = view
    if (view === 'photograph') canvas.focus({ preventScroll: true })
  }
  document.querySelector('#photo')!.addEventListener('click', () => changeView('toggle'))
  document.querySelector('#show-controls')!.addEventListener('click', () => changeView('toggle'))
  window.addEventListener('keydown', event => {
    if (event.target instanceof HTMLInputElement || event.repeat || event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape' && view === 'photograph') {
      event.stopImmediatePropagation()
      changeView('escape')
    } else if (event.key.toLowerCase() === 'h') changeView('toggle')
  }, true)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio, profile.name === 'software' ? .8 : 1.5))
  renderer.setClearColor(0x09141f)
  const flight = document.querySelector<HTMLFormElement>('#flight')!
  const seedField = document.querySelector<HTMLInputElement>('#world-seed')!
  seedField.value = String(seed)
  let mapState: MapState = 'ready'
  window.addEventListener('pageshow', () => { mapState = 'ready' })
  document.querySelector('#new-map')!.addEventListener('click', () => {
    if (mapState !== 'ready') return
    const choice = rollMap(mapState, seed, crypto.getRandomValues(new Uint32Array(1))[0])
    mapState = choice.state
    seedField.value = String(choice.seed)
    flight.requestSubmit()
  })
  flight.addEventListener('submit', event => {
    event.preventDefault()
    if (seedField.valueAsNumber !== seed) {
      const url = new URL(location.href)
      url.searchParams.set('seed', String(seedField.valueAsNumber))
      url.searchParams.set('start', 'survey')
      location.assign(url)
      return
    }
    focus = transition('focus', focus, 'reset')
    desiredDirection.fromArray(surveyDirection)
    navigation.focus(system.world.home.radiusM * 3.45)
    schedule()
  })
  if (params.get('start') === 'survey') navigation.focus(system.world.home.radiusM * 3.45)
  const mayor = document.querySelector<HTMLInputElement>('#mayor')!
  let climateMode: WeatherMode = 'auto'
  const weatherControl = document.querySelector<HTMLSelectElement>('#weather')!
  const forecastLabel = document.querySelector<HTMLElement>('#forecast')!
  const mist = new THREE.FogExp2(0xc0d2dd, 0)
  scene.fog = mist
  weatherControl.addEventListener('change', () => {
    climateMode = weatherStep(climateMode,weatherControl.value)
    refreshSurvey()
    schedule()
  })
  let climate = forecast(seed,0,'temperate','auto')
  const charter = document.querySelector<HTMLElement>('#charter')!
  const step = document.querySelector<HTMLButtonElement>('#governor-step')!
  const builders = document.querySelectorAll<HTMLButtonElement>('[data-build]')
  let governorTimer: number | undefined

  function syncClock() {
    window.clearInterval(governorTimer)
    if (settlement?.council === 'governor') governorTimer = window.setInterval(() => act('tick'), GOVERNOR_DAY_REAL_S * 1000)
  }

  const area = document.querySelector<HTMLSelectElement>('#region')!
  const regionInfo = document.querySelector<HTMLElement>('#regional-info')!
  let viewRegion: RegionView = 'isolated'
  function regionMenu() {
    const cities = system.district?.cities ?? []
    const previous = area.value
    area.replaceChildren(new Option('Home city','home'),new Option('Region overview','all'))
    for (const city of cities) area.add(new Option(city.name,city.id))
    area.hidden = !cities.length
    area.value = previous && [...area.options].some(o=>o.value===previous) ? previous : 'home'
    if (!cities.length) {
      viewRegion = 'isolated'
      regionInfo.textContent = settlement?.works.includes('road') ? 'No viable regional routes' : ''
      return
    }
    if (viewRegion === 'isolated') viewRegion = regionStep(viewRegion,'connect')
    const city = cities.find(c=>c.id===area.value)
    regionInfo.textContent = city ? city.industry+' · '+city.population+' residents · '+Math.round(city.length)+' m' : cities.length+' connected cities'
  }
  area.addEventListener('change',()=>{
    const district = system.district
    if (!district) return
    const city = district.cities.find(c=>c.id===area.value)
    if (!city && !['home','all'].includes(area.value)) throw new Error('INVALID_REGION_EVENT')
    viewRegion = regionStep(viewRegion,city ? 'inspect' : 'return')
    focus = transition('focus',focus,'reset')
    desiredDirection.fromArray(city ? district.site.directionAt(...city.center) : surveyDirection)
    navigation.focus(city ? 365 : area.value==='all' ? 1390 : 212)
    regionMenu()
    schedule()
  })
  const towns=councilPanel(()=>act('step'),saveSettlement)
  const dispatchDesk = document.querySelector<HTMLElement>('#freight')!
  const showFreight = freightPanel((id,side,good)=>{
    if (!settlement || !system.district) return
    const next = dispatch(settlement,system.district.cities,id,side,good)
    settlement = next
    refreshSurvey()
    if (!saveSettlement(next)) surveyMessage.textContent='Freight is available only in this session.'
    schedule()
  },()=>act('step'),()=>{
    area.value='all'
    area.dispatchEvent(new Event('change'))
  },schedule)
  function loadSurvey() {
    // Browser policies may disable storage for private play sessions; a refused read is no save.
    const raw = readWorldRecord(worldSaveKey(saveInstance, system.world.home.id))
    settlement = parseSettlement(system.world, raw)
    syncClock()
    surveyDirection = settlement?.direction ?? system.world.site.direction
    if (settlement) system.setSettlement(settlement)
    siteIssue = settlement ? null : validateSettlement(system.world, surveyDirection)
    targetDirection.fromArray(surveyDirection)
    desiredDirection.copy(targetDirection)
    refreshSurvey()
  }

  function saveSettlement(record: Settlement) {
    return writeWorldRecord(worldSaveKey(saveInstance, record.planetId), JSON.stringify(record))
  }

  function refreshSurvey() {
    regionMenu()
    towns(settlement,system.district?.cities??[])
    showFreight(settlement,system.district?.cities ?? [])
    if (settlement && system.district) system.district.shipment.update(settlement,system.district.cities)
    canvas.dataset.settlementId = settlement?.id ?? ''
    // the buildings of the settlement: the city hall and one id per lot, stable for one settlement
    canvas.dataset.buildingIds = settlement ? getSettlementLayout(settlement).parcels.map((parcel, index) => `${settlement!.id}/building/${parcel.civic ? 'city-hall' : index}`).join(',') : ''
    mayor.hidden = Boolean(settlement)
    foundButton.disabled = siteIssue !== null || Boolean(settlement)
    foundButton.hidden = Boolean(settlement)
    for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-survey]')) button.hidden = Boolean(settlement)
    surveyMessage.textContent = settlement ? 'Settlement founded' : siteIssue ?? 'Dry footprint ready'
    if (settlement) {
      const economy = settlement.economy
      const region = system.district?.region ?? 'temperate'
      climate = forecast(seed ^ selected.index, dayOf(settlement), region, climateMode)
      forecastLabel.textContent = region + ' · ' + climate.season + ' · ' + climate.weather
      canvas.dataset.season = climate.season
      canvas.dataset.weather = climate.weather
      const running = settlement.council === 'governor'
      governorToggle.setAttribute('aria-pressed', String(running))
      governorToggle.textContent = running ? 'Pause governor' : 'Run governor'
      step.disabled = running
      const remaining = objectives(settlement).filter(([done]) => !done).map(([, label]) => label)
      charter.textContent = `Mayor ${settlement.mayor} · ${settlement.charter === 'earned' ? 'First Settlement charter earned' : 'Charter goals · ' + remaining.join(' / ')}`
      for (const button of builders) {
        const project = button.dataset.build as keyof typeof prices
        try {
          order(settlement, project)
          button.disabled = false
          button.title = button.dataset.effect!
        } catch (error) {
          if (!(error instanceof Refusal)) throw error
          button.disabled = true
          button.title = error.message
        }
      }
      const capacity = settlementCapacity(economy.builds, settlement.works)
      canvas.dataset.settlementDay = String(economy.day)
      canvas.dataset.projects = String(economy.builds.length)
      const decision = economy.day === 0 && !economy.builds.length ? 'Ready' : economy.lastDecision === 'hold' ? 'Held reserve' : `Built ${economy.lastDecision}`
      governorMessage.textContent = `Day ${economy.day} · ${economy.population}/${capacity.housing} residents · ${capacity.jobs} jobs · ${economy.food} food (${capacity.foodPerDay - economy.population}/day) · ${economy.treasury} credits · ${decision}`
    } else {
      delete canvas.dataset.settlementDay
      delete canvas.dataset.projects
    }
  }

  // spec: CITY-PLANET-R016
  atmosphereDesk(()=>system.profiles,()=>{navigation.focus(system.world.home.radiusM*2.7);schedule()})
  const hydro = document.querySelector<HTMLButtonElement>('#drainage')!
  const runoff = document.querySelector<HTMLElement>('#runoff')!
  // spec: CITY-PLANET-R017
  const restoreBed=document.querySelector<HTMLButtonElement>('#restore-bed')!
  document.querySelector('#erode')!.addEventListener('click',()=>{
    system.drainage.relief.run()
    restoreBed.hidden=false
    navigation.focus(system.world.home.radiusM*2.55)
    schedule()
  })
  restoreBed.onclick=()=>{system.drainage.relief.reset();restoreBed.hidden=true;schedule()}
  hydro.addEventListener('click',()=>{
    const visible = system.drainage.toggle()
    hydro.setAttribute('aria-pressed',String(visible))
    if (visible) navigation.focus(system.world.home.radiusM*2.55)
    schedule()
  })
  function publishFocus() {
    restoreBed.hidden=!system.drainage.relief.active
    hydro.setAttribute('aria-pressed',String(system.drainage.active))
    canvas.dataset.systemId = system.world.id
    canvas.dataset.planetId = system.world.home.id
    canvas.dataset.planetRadius = String(system.world.home.radiusM)
    canvas.dataset.siteId = system.world.site.id
    document.querySelector('#planet-size')!.textContent = `Radius ${formatKm.format(system.world.home.radiusM / 1000)} km · ${system.world.planets.length} planets · Markers enlarged`
    selectedLabel.textContent = systemName(selected)
  }
  loadSurvey()
  publishFocus()

  let requested = false
  let lastTime = 0
  const pointers = new Map<number, { x: number; y: number }>()
  let gesture: 'idle' | 'tap' | 'drag' | 'pinch' = 'idle'
  const walk = createWalk(canvas, saveInstance, schedule)

  function schedule() {
    if (requested) return
    requested = true
    requestAnimationFrame(render)
  }

  function render(time: number) {
    requested = false
    const frameSeconds = lastTime ? (time - lastTime) / 1000 : 1 / 60
    const elapsed = Math.min(.12, frameSeconds)
    lastTime = time
    const moving = navigation.update(elapsed, reduceMotion.matches)
    const distance = navigation.distanceM
    const scale = 1 / distance

    const planetRadius = system.world.home.radiusM
    const atlasBlend = Math.max(starBlend, THREE.MathUtils.smoothstep(Math.log(distance / planetRadius), Math.log(6), Math.log(5_000)))
    const inGalaxy = distance > LIGHT_YEAR_M * 0.6
    const ease = reduceMotion.matches ? 1 : -Math.expm1(-11 * elapsed)
    const movingToSite = targetDirection.distanceToSquared(desiredDirection) > 1e-15
    if (focus === 'approach' && targetDirection.distanceToSquared(desiredDirection) * planetRadius ** 2 < 45 ** 2) {
      focus = transition('focus', focus, 'arrive')
      navigation.focus(212)
      schedule()
    }
    if (movingToSite) {
      moveRotation.setFromUnitVectors(targetDirection, desiredDirection)
      targetDirection.applyQuaternion(moveRotation.slerp(rotationIdentity, 1 - ease))
    } else {
      targetDirection.copy(desiredDirection)
    }
    galaxyFocus.lerp(galaxyTarget, ease)
    const starTarget = focus === 'star' ? 1 : 0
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
    const near = 1 - THREE.MathUtils.smoothstep(distance, 700, 5000)
    const angle = Math.min(1.46, pitch + near * .5)
    camera.position.copy(targetDirection).multiplyScalar(Math.cos(angle)).addScaledVector(horizontal, Math.sin(angle))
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
    skyScale = skyTransition(skyScale, distance)
    if (canvas.dataset.skyScale !== skyScale) canvas.dataset.skyScale = skyScale
    sky.local.value = skyScale === 'deep' ? 0 : localEmission(distance)
    sky.localUp.value.copy(targetDirection)
    sky.air.value = lighting === 'night' ? 0 : 1 - THREE.MathUtils.smoothstep(distance, system.profiles[1].scale*2, system.profiles[1].scale*22)
    sky.stars.material.opacity = skyLight * (.105 + .78 * sky.local.value)
    if (settlement?.charter === 'unvisited' && canvas.dataset.walkLocation === 'city-hall') act('enter')
    eye.copy(camera.position).multiplyScalar(distance).add(bodyOrigin)
    const projectionPixels = canvas.clientHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const localNoon = nativeElevation ? surveyDirection : system.world.site.direction
    const sign = lighting === 'night' ? -1 : 1
    lightDirection.set(sign * localNoon[0], nativeElevation ? sign * localNoon[1] : .09, sign * localNoon[2]).normalize()
    // Keep the afternoon key light fixed relative to the surface frame, independent of camera heading.
    horizontal.crossVectors(targetDirection, Math.abs(targetDirection.y) > .9999 ? east : north).normalize()
    sideways.crossVectors(horizontal, targetDirection)
    sunLight.position.copy(targetDirection).addScaledVector(horizontal, -.7).addScaledVector(sideways, .65).normalize()
    sunLight.position.lerp(lightDirection, 1 - near).normalize()
    skylight.position.copy(targetDirection)
    const night = lighting === 'night' ? near : 0
    skylight.intensity = 2.1 - near * .48 - night * 1.29
    skylight.color.setHex(night > .5 ? 0x658bdf : 0xe4f3ff)
    sunLight.intensity = 2.1 + near * 1.55 - night * 3.1
    sunLight.color.setHex(night > .5 ? 0x779de9 : 0xffe1ae)
    sky.sun.value.copy(sunLight.position)
    sky.dusk.value = night
    const waterAnimating = Boolean(nativeElevation) && !reduceMotion.matches && distance < 6000
    const refining = system.update(distance, systemOrigin, bodyOrigin, eye, projectionPixels, lightDirection,
      reduceMotion.matches ? 0 : time / 1000)
    const localWeather = settlement && system.district?.group.visible ? near : 0
    const conditions = climate.weather
    const cover = localWeather * (conditions === 'clear' ? 0 : conditions === 'rain' ? .93 : .76)
    system.terrain.snowCover.value = climate.snow * localWeather
    sky.overcast.value = cover
    sunLight.intensity *= 1 - cover * .68
    mist.color.setHex(night > .5 ? 0x142239 : conditions === 'rain' ? 0x718ea6 : 0xc4d6e3)
    // Retain the weather tint while keeping the route legible from the regional map.
    const hazeDistance = Math.min(distance, dispatchDesk.hidden ? 410 : 115)
    mist.density = cover * hazeDistance * (conditions === 'fog' ? .0048 : .0018)
    system.district?.atmosphere(climate, reduceMotion.matches ? 0 : time / 1000, localWeather > .9 && distance < 650, walk.active, eye)
    const waterInfo = system.drainage.group.visible ? system.drainage.summary : ''
    if (runoff.textContent !== waterInfo) runoff.textContent = waterInfo
    const canSurvey = system.terrain.group.visible && focus !== 'star' && !walk.active
    surveyControls.hidden = !canSurvey
    governorControls.hidden = !settlement || !canSurvey
    if (governorControls.hidden) dispatchDesk.hidden=true
    walkButton.hidden = !settlement || (!walk.active && (!canSurvey || distance > 2100))
    walkButton.textContent = walk.active ? 'Return to atlas' : 'Walk settlement'
    walkControls.hidden = !walk.active
    canvas.dataset.lighting = lighting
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
      : inGalaxy ? 'Galaxy' : focus === 'star' && distance < SUN_RADIUS_M * 18 ? 'Star'
      : distance > planetRadius * 24 ? 'System' : distance > 2400 ? 'Planet' : 'Ground site'
    flight.hidden = band !== 'System' && band !== 'Galaxy'
    starButton.hidden = band !== 'System' && band !== 'Star'
    if (canvas.dataset.scaleBand !== band || canvas.dataset.statusSystem !== system.world.id) {
      canvas.dataset.statusSystem = system.world.id
      const context = inGalaxy ? `${galaxy.catalog.type} galaxy` : systemName(selected)
      status.textContent = `Seed ${seed} · ${band} · ${context}`
      instructions.textContent = walk.active ? 'WASD or direction buttons to move · Drag to look'
        : inGalaxy ? 'Drag to pan · Click a star to focus · Scroll or pinch to zoom'
        : 'Scroll or pinch to zoom · Drag to orbit'
      canvas.dataset.scaleBand = band
    }
    distanceLabel.textContent = label(distance)
    renderer.render(scene, camera)
    canvas.dataset.triangles = String(renderer.info.render.triangles)
    canvas.dataset.drawCalls = String(renderer.info.render.drawCalls)
    if ((settlement && distance < 650 && !reduceMotion.matches) || moving || refining || walking || waterAnimating || movingToStar || movingToSite || (inGalaxy && movingAcrossGalaxy)) schedule()
  }

  function resize() {
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    schedule()
  }

  function zoom(delta: number) {
    walk.leave()
    focus = transition('focus', focus, 'zoom')
    navigation.zoom(delta, focus === 'star' ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  }

  function selectSystem(star: AtlasStar) {
    focus = transition('focus', focus, 'reset')
    if (star.index !== selected.index) {
      if (settlement?.council === 'governor') act('pause')
      walk.cancelScene()
      scene.remove(system.group)
      system.dispose()
      system = createSystem(seed, star.index, nativeElevation, water)
      scene.add(system.group)
      selected = star
      lighting = transition('lighting', lighting, 'reset')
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
    if (pointers.size === 0) gesture = transition('gesture', gesture, 'press')
    canvas.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.size === 2 && gesture !== 'pinch') gesture = transition('gesture', gesture, 'multi')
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
    } else if (gesture !== 'pinch') {
      const dx = current.x - last.x
      const dy = current.y - last.y
      if (gesture === 'tap' && Math.abs(dx) + Math.abs(dy) > 1) gesture = transition('gesture', gesture, 'move')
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
    if (pointers.size === 0 && gesture !== 'idle') gesture = transition('gesture', gesture, 'release')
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
    if (!walk.active && gesture === 'tap' && event.button === 0) {
      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top
      if (navigation.distanceM > LIGHT_YEAR_M * 0.6) {
        const star = galaxy.pick(x, y, camera, canvas)
        if (star) selectSystem(star)
      } else if (!settlement && focus !== 'star' && system.terrain.group.visible) {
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
    focus = transition('focus', focus, 'zoom')
    navigation.seek(1 - zoomControl.valueAsNumber / 1000, focus === 'star' ? SUN_RADIUS_M * 2.15 : undefined)
    schedule()
  })
  canvas.addEventListener('keydown', event => {
    if (walk.keydown(event)) return
    if (event.key !== '+' && event.key !== '=' && event.key !== '-') return
    event.preventDefault()
    zoom(event.key === '-' ? 1.25 : -1.25)
  })
  starButton.addEventListener('click', () => {
    focus = transition('focus', focus, 'inspect')
    navigation.focus(SUN_RADIUS_M * 3.25)
    schedule()
  })
  walkButton.addEventListener('click', () => {
    if (walk.active) walk.leave()
    else if (settlement) walk.start(system.world, settlement)
  })
  document.querySelector('#recenter')!.addEventListener('click', () => {
    walk.leave()
    if (focus === 'star') navigation.focus(system.radius * 2.65)
    focus = transition('focus', focus, 'reset')
    desiredDirection.fromArray(surveyDirection)
    galaxyTarget.fromArray(selected.positionLy)
    schedule()
  })
  foundButton.addEventListener('click', () => {
    if (settlement || siteIssue) return
    settlement = createSettlement(system.world, surveyDirection, mayor.value)
    system.setSettlement(settlement)
    refreshSurvey()
    if (!saveSettlement(settlement)) surveyMessage.textContent = 'Settlement founded in this session. Browser storage is unavailable.'
    focus = transition('focus', focus, 'found')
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
  function act(event: Order) {
    if (!settlement) return
    const before = settlement
    let next = order(before, event)
    if (next.charter === 'visited' && objectives(next).every(([done]) => done)) next = order(next, 'qualify')
    settlement = next
    if (before.council !== next.council) syncClock()
    if (before.works !== next.works || before.economy.builds !== next.economy.builds) {
      system.setSettlement(next, next.economy.builds.length > before.economy.builds.length && !reduceMotion.matches)
      walk.refresh(next)
    }
    refreshSurvey()
    if (!saveSettlement(next)) surveyMessage.textContent = 'Browser storage is unavailable.'
    schedule()
  }

  for (const button of builders) {
    const project = button.dataset.build as keyof typeof prices
    button.textContent += ` · ${prices[project]}`
    button.addEventListener('click', () => act(project))
  }
  step.addEventListener('click', () => act('step'))
  governorToggle.addEventListener('click', () => act(settlement?.council === 'governor' ? 'pause' : 'run'))
  function toggleLighting() {
    lighting = transition('lighting', lighting, 'toggle')
    lightingButton.setAttribute('aria-pressed', String(lighting === 'night'))
    schedule()
  }
  lightingButton.addEventListener('click', toggleLighting)
  followHost(host, appearance => {
    if ((appearance === 'night') !== (lighting === 'night')) toggleLighting()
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
  status.textContent = error instanceof Error && error.message.startsWith('District asset unavailable')
    ? 'The models of this world could not be loaded.' : 'This world requires WebGL2.'
  zoomControl.disabled = true
})
