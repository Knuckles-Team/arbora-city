import * as THREE from 'three'
import { makeSettlementSite, type Settlement } from '../engine/planet/settlement.js'
import { createSettlementWalker, EYE_HEIGHT_M, type WalkPose } from '../engine/planet/settlement-walk.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

const keysByDirection: Record<string, string> = {
  w: 'forward', ArrowUp: 'forward', s: 'back', ArrowDown: 'back',
  a: 'left', ArrowLeft: 'left', d: 'right', ArrowRight: 'right',
}

type Site = ReturnType<typeof makeSettlementSite>
type Walker = ReturnType<typeof createSettlementWalker>

export function createPreviewWalk(canvas: HTMLCanvasElement, savePrefix: string, schedule: () => void) {
  const held = new Set<string>()
  const touch = new Map<number, string>()
  const offset = new THREE.Vector3()
  const eye = new THREE.Vector3()
  const aim = new THREE.Vector3()
  const up = new THREE.Vector3()
  const look = new THREE.Matrix4()
  const facing = new THREE.Quaternion()
  let context: { site: Site; walker: Walker; key: string } | undefined
  let active = false
  let blend = 0
  let movingOnPreviousFrame = false

  function save() {
    if (!context) return
    try {
      localStorage.setItem(context.key, JSON.stringify(context.walker.pose))
    } catch {
      // Walking is available even if the browser disallows saving progress.
    }
  }

  function start(world: ReturnType<typeof generateStarterSystem>, settlement: Settlement) {
    const key = `${savePrefix}walk:${settlement.id}`
    let saved: Partial<WalkPose> | undefined
    try {
      const encoded = localStorage.getItem(key)
      if (encoded) saved = JSON.parse(encoded)
    } catch {
      // A missing or damaged save uses the street spawn.
    }
    context = { site: makeSettlementSite(world, settlement.direction), walker: createSettlementWalker(settlement, saved), key }
    active = true
    canvas.focus({ preventScroll: true })
    schedule()
  }

  function leave() {
    if (!active) return
    save()
    active = false
    movingOnPreviousFrame = false
    held.clear()
    touch.clear()
    schedule()
  }

  function cancelScene() {
    leave()
    blend = 0
    context = undefined
    canvas.dataset.walking = 'false'
    canvas.dataset.walkLocation = ''
  }

  function update(camera: THREE.PerspectiveCamera, origin: THREE.Vector3, distance: number, seconds: number, immediate: boolean) {
    if (!context) return false
    const { walker, site } = context
    const directionPressed = (direction: string) => {
      for (const key of held) if (keysByDirection[key] === direction) return true
      for (const value of touch.values()) if (value === direction) return true
      return false
    }
    const forward = Number(directionPressed('forward')) - Number(directionPressed('back'))
    const side = Number(directionPressed('right')) - Number(directionPressed('left'))
    const moving = active && Boolean(forward || side)
    if (moving && movingOnPreviousFrame) walker.move(forward, side, seconds)
    movingOnPreviousFrame = moving
    const movement = (active ? 1 : 0) - blend
    blend += movement * (immediate ? 1 : -Math.expm1(-10 * Math.min(.05, seconds)))
    if (Math.abs(movement) < .00005) blend = active ? 1 : 0
    if (blend > 0) {
      const pose = walker.pose
      const surface = site.localSurfaceAt(pose.east, pose.south, walker.inside ? .18 : 0)
      const localEye = [surface[0], surface[1] + EYE_HEIGHT_M, surface[2]] as const
      eye.fromArray(site.frame.toBody(localEye))
      const lookEast = Math.sin(pose.yaw) * Math.cos(pose.pitch)
      const lookSouth = -Math.cos(pose.yaw) * Math.cos(pose.pitch)
      const lookUp = Math.sin(pose.pitch)
      aim.fromArray(site.frame.toBody([localEye[0] + lookEast, localEye[1] + lookUp, localEye[2] + lookSouth]))
      up.copy(eye).normalize()
      facing.setFromRotationMatrix(look.lookAt(eye, aim, up))
      offset.copy(eye).sub(origin).multiplyScalar(1 / distance)
      camera.position.lerp(offset, blend)
      camera.quaternion.slerp(facing, blend)
    }
    canvas.dataset.walking = String(active)
    canvas.dataset.walkLocation = active ? (walker.inside ? 'city-hall' : 'street') : ''
    return blend !== (active ? 1 : 0) || moving
  }

  function keydown(event: KeyboardEvent) {
    if (!active) return false
    if (event.key === 'Escape') {
      event.preventDefault()
      leave()
      return true
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
    if (!keysByDirection[key] || event.altKey || event.ctrlKey || event.metaKey) return false
    held.add(key)
    event.preventDefault()
    schedule()
    return true
  }

  function turn(dx: number, dy: number) {
    if (active && context) {
      context.walker.turn(dx * .005, -dy * .005)
      schedule()
    }
  }

  window.addEventListener('keyup', event => {
    held.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key)
  })
  window.addEventListener('blur', () => { held.clear(); touch.clear() })
  window.addEventListener('pagehide', save)
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-move]')) {
    button.addEventListener('pointerdown', event => {
      if (!active) return
      button.setPointerCapture(event.pointerId)
      touch.set(event.pointerId, button.dataset.move!)
      schedule()
    })
    const release = (event: PointerEvent) => { touch.delete(event.pointerId) }
    button.addEventListener('pointerup', release)
    button.addEventListener('pointercancel', release)
    button.addEventListener('lostpointercapture', release)
  }

  function refresh(record: Settlement) {
    if (context) context.walker = createSettlementWalker(record, context.walker.pose)
  }

  return { start, leave, cancelScene, update, keydown, turn, refresh, get active() { return active } }
}
