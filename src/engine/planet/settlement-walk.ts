// spec: CITY-RENDER-R016
import { catchment, shoreStep } from './district-shore.js'
import { getSettlementLayout, type Settlement, type SettlementParcel } from './settlement.js'

export const EYE_HEIGHT_M = 1.75
const walkSpeed = 6
const radiusM = .28
const boundaryM = 118
const wallThicknessM = .24
const doorwayHalfWidthM = 1.3

export interface WalkPose {
  east: number
  south: number
  yaw: number
  pitch: number
}

export interface Wall {
  east: number
  south: number
  width: number
  depth: number
}

export function civicEntrance(parcel: SettlementParcel) {
  const [east, south] = parcel.anchor
  const facing = south < 0 ? 1 : -1
  const outerEdge = south + facing * parcel.depth / 2
  return { east, south: outerEdge, facing, width: doorwayHalfWidthM * 2 }
}

/** The renderer and the walking collider use these same wall dimensions. */
export function civicWalls(parcel: SettlementParcel): Wall[] {
  const [east, south] = parcel.anchor
  const door = civicEntrance(parcel)
  const sideLength = (parcel.width - door.width) / 2
  const sideOffset = door.width / 2 + sideLength / 2
  return [
    { east, south: south - door.facing * parcel.depth / 2, width: parcel.width, depth: wallThicknessM },
    { east: east - parcel.width / 2, south, width: wallThicknessM, depth: parcel.depth },
    { east: east + parcel.width / 2, south, width: wallThicknessM, depth: parcel.depth },
    { east: east - sideOffset, south: door.south, width: sideLength, depth: wallThicknessM },
    { east: east + sideOffset, south: door.south, width: sideLength, depth: wallThicknessM },
  ]
}

export function civicFurniture(parcel: SettlementParcel) {
  const [east, south] = parcel.anchor
  return [
    { east: east + 5.4, south: south - civicEntrance(parcel).facing * 3, width: 4.2, depth: 1.1, height: 1.02 },
    { east: east - 6.6, south, width: 2.9, depth: 1.2, height: .64 },
  ]
}

function overlaps(east: number, south: number, shape: Wall, pad: number) {
  return Math.abs(east - shape.east) < shape.width / 2 + pad &&
    Math.abs(south - shape.south) < shape.depth / 2 + pad
}

export function createSettlementWalker(record: Settlement, saved?: Partial<WalkPose>) {
  const { parcels, streets } = getSettlementLayout(record)
  const hall = parcels.find(parcel => parcel.civic)!
  const entrance = civicEntrance(hall)
  const crossing = streets.find(([a, b]) => (a[0] < entrance.east && b[0] >= entrance.east) ||
    (b[0] < entrance.east && a[0] >= entrance.east))
  // A street position in front of the entrance. Use the actual georeferenced road.
  const southOnStreet = crossing
    ? crossing[0][1] + (entrance.east - crossing[0][0]) *
      (crossing[1][1] - crossing[0][1]) / (crossing[1][0] - crossing[0][0])
    : entrance.south + entrance.facing * 11
  const pose: WalkPose = {
    east: entrance.east, south: southOnStreet,
    yaw: entrance.facing === 1 ? 0 : Math.PI, pitch: 0,
  }
  const colliders: Wall[] = [...civicWalls(hall), ...civicFurniture(hall)]
  for (const parcel of parcels) {
    if (parcel.civic) continue
    colliders.push({
      east: parcel.anchor[0], south: parcel.anchor[1], width: parcel.width, depth: parcel.depth,
    })
  }

  const hallFootprint = { east: hall.anchor[0], south: hall.anchor[1], width: hall.width, depth: hall.depth }
  const water = record.version === 3 ? catchment(streets, record.exit ?? 0) : undefined
  let crossingState: 'bank' | 'bridge' = 'bank'
  const blocked = (east: number, south: number) =>
    water?.blocked(east, south) || Math.abs(east) > boundaryM || Math.abs(south) > boundaryM ||
    colliders.some(shape => overlaps(east, south, shape, radiusM))
  if (saved && typeof saved.east === 'number' && Number.isFinite(saved.east) &&
      typeof saved.south === 'number' && Number.isFinite(saved.south) &&
      typeof saved.yaw === 'number' && Number.isFinite(saved.yaw) &&
      typeof saved.pitch === 'number' && Number.isFinite(saved.pitch) && !blocked(saved.east, saved.south)) {
    pose.east = saved.east
    pose.south = saved.south
    pose.yaw = saved.yaw % (Math.PI * 2)
    pose.pitch = Math.max(-1.4, Math.min(1.4, saved.pitch))
  }

  function move(forward: number, side: number, seconds: number) {
    const length = Math.max(1, Math.hypot(forward, side))
    const displacement = walkSpeed * Math.max(0, Math.min(.25, seconds)) / length
    const dx = (side * Math.cos(pose.yaw) + forward * Math.sin(pose.yaw)) * displacement
    const dz = (side * Math.sin(pose.yaw) - forward * Math.cos(pose.yaw)) * displacement
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .15))
    for (let step = 0; step < steps; step++) {
      if (!blocked(pose.east + dx / steps, pose.south)) pose.east += dx / steps
      if (!blocked(pose.east, pose.south + dz / steps)) pose.south += dz / steps
      const bridge = water?.surface(pose.east, pose.south) === 'bridge'
      if (bridge !== (crossingState === 'bridge')) crossingState = shoreStep(crossingState, bridge ? 'enter' : 'leave')
    }
  }

  function turn(yaw: number, pitch: number) {
    pose.yaw = (pose.yaw + yaw) % (Math.PI * 2)
    pose.pitch = Math.max(-1.4, Math.min(1.4, pose.pitch + pitch))
  }

  return {
    pose,
    entrance,
    hall,
    get crossingState() { return crossingState },
    get inside() { return overlaps(pose.east, pose.south, hallFootprint, -wallThicknessM / 2) },
    move,
    turn,
  }
}
