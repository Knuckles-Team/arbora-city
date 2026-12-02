/**
 * @file circleGrowthRoadGenerator.ts
 * @description Procedural road network generation using circle growth algorithm.
 *
 * Adapted from city-tour (MIT) by Joel Strait.
 * Generates natural-looking road networks with radial growth from neighborhood centers.
 *
 * Spec: CITY-WORLD (procedural city generation)
 */
import { RoadNetwork } from '../core/roadNetwork'

export interface CircleGrowthConfig {
  maxRoadAngle?: number
  neighborhoodSize?: number
  safeFromDecayDistance?: number
  columnCount?: number
  rowCount?: number
}

export interface RoadGrowthOptions {
  centerX: number
  centerZ: number
  terrainHeight: (x: number, z: number) => number
  terrainWaterHeight: (x: number, z: number) => number
}

function isTerrainTooSteep(
  _x1: number, _z1: number, _x2: number, _z2: number,
  heightAt: (x: number, z: number) => number, maxAngle: number,
): boolean {
  const h1 = heightAt(_x1, _z1)
  const h2 = heightAt(_x2, _z2)
  const distance = Math.sqrt((_x2 - _x1) ** 2 + (_z2 - _z1) ** 2) || 1
  const angle = Math.atan2(Math.abs(h2 - h1), distance)
  return angle > (maxAngle * Math.PI) / 180
}

function branchProbability(distance: number, safeDistance: number, maxDistance: number): number {
  if (distance <= safeDistance) return 1.0
  const normalizedPercentage = (distance - safeDistance) / (maxDistance - safeDistance)
  return Math.pow(0.5, normalizedPercentage) * 2 - 0.5
}

function generateRadialRoads(
  network: RoadNetwork,
  cx: number, cz: number,
  heightAt: (x: number, z: number) => number,
  _waterHeightAt: (x: number, z: number) => number,
  maxRoadAngle: number, neighborhoodSize: number, safeDistance: number,
): void {
  const steps = neighborhoodSize * 2 + 1

  for (let dir = -1; dir <= 1; dir += 2) {
    let prevX = cx, prevZ = cz, prevHeight = heightAt(cx, cz)
    for (let i = 1; i <= steps; i++) {
      const x = cx + dir * i, z = cz
      if (Math.abs(x - cx) > neighborhoodSize) break
      if (isTerrainTooSteep(x, z, prevX, prevZ, heightAt, maxRoadAngle)) {
        prevX = x; prevZ = z; prevHeight = heightAt(x, z); continue
      }
      const height = heightAt(x, z)
      network.addEdge(prevX, prevZ, x, z, prevHeight, 'flat')
      if (i >= 2 && Math.random() < branchProbability(i, safeDistance, neighborhoodSize)) {
        for (let bDir = -1; bDir <= 1; bDir += 2) {
          const bx = x, bz = z + bDir
          if (Math.abs(bz - cz) > neighborhoodSize / 2) continue
          if (isTerrainTooSteep(bx, bz, x, z, heightAt, maxRoadAngle)) continue
          network.addEdge(x, z, bx, bz, heightAt(bx, bz), 'flat')
          break
        }
      }
      prevX = x; prevZ = z; prevHeight = height
    }
  }

  for (let dir = -1; dir <= 1; dir += 2) {
    let prevX = cx, prevZ = cz, prevHeight = heightAt(cx, cz)
    for (let i = 1; i <= steps; i++) {
      const x = cx, z = cz + dir * i
      if (Math.abs(z - cz) > neighborhoodSize) break
      if (isTerrainTooSteep(x, z, prevX, prevZ, heightAt, maxRoadAngle)) {
        prevX = x; prevZ = z; prevHeight = heightAt(x, z); continue
      }
      const height = heightAt(x, z)
      network.addEdge(prevX, prevZ, x, z, prevHeight, 'flat')
      if (i >= 2 && Math.random() < branchProbability(i, safeDistance, neighborhoodSize)) {
        for (let bDir = -1; bDir <= 1; bDir += 2) {
          const bx = x + bDir, bz = z
          if (Math.abs(bx - cx) > neighborhoodSize / 2) continue
          if (isTerrainTooSteep(bx, bz, x, z, heightAt, maxRoadAngle)) continue
          network.addEdge(x, z, bx, bz, heightAt(bx, bz), 'flat')
          break
        }
      }
      prevX = x; prevZ = z; prevHeight = height
    }
  }
}

interface PathNode {
  x: number; z: number; height: number
  g: number; h: number; f: number; parent: PathNode | null
}

function heuristic(x1: number, z1: number, x2: number, z2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (z2 - z1) ** 2)
}

function aStarPathfind(
  network: RoadNetwork, startX: number, startZ: number,
  goalX: number, goalZ: number,
  heightAt: (x: number, z: number) => number,
  _waterHeightAt: (x: number, z: number) => number,
  _maxRoadAngle: number,
): PathNode[] | null {
  let actualStartX = startX, actualStartZ = startZ
  if (!network.hasIntersection(startX, startZ)) {
    let minDist = Infinity
    for (const inter of network.getIntersections()) {
      const d = Math.sqrt((inter.x - startX) ** 2 + (inter.z - startZ) ** 2)
      if (d < minDist) { minDist = d; actualStartX = inter.x; actualStartZ = inter.z }
    }
  }
  if (!network.hasIntersection(actualStartX, actualStartZ)) return null

  const openSet: PathNode[] = [{
    x: actualStartX, z: actualStartZ, height: heightAt(actualStartX, actualStartZ),
    g: 0, h: heuristic(actualStartX, actualStartZ, goalX, goalZ), f: 0, parent: null,
  }]
  openSet[0].f = openSet[0].g + openSet[0].h
  const closedSet = new Set<string>()
  const gScore = new Map<string, number>()
  gScore.set(`${actualStartX},${actualStartZ}`, 0)

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f)
    const current = openSet.shift()!
    if (current.x === goalX && current.z === goalZ) {
      const path: PathNode[] = []
      let node: PathNode | null = current
      while (node) { path.unshift(node); node = node.parent }
      return path
    }
    closedSet.add(`${current.x},${current.z}`)
    const neighbors = network.getNeighbors(current.x, current.z)
    for (const n of neighbors) {
      if (closedSet.has(`${n.x},${n.z}`)) continue
      const dist = Math.sqrt((n.x - current.x) ** 2 + (n.z - current.z) ** 2)
      const tentativeG = current.g + dist
      const key = `${n.x},${n.z}`
      if (tentativeG < (gScore.get(key) ?? Infinity)) {
        gScore.set(key, tentativeG)
        const existing = openSet.find(o => o.x === n.x && o.z === n.z)
        if (existing) {
          existing.g = tentativeG
          existing.h = heuristic(n.x, n.z, goalX, goalZ)
          existing.f = tentativeG + existing.h
        } else {
          openSet.push({
            x: n.x, z: n.z, height: heightAt(n.x, n.z),
            g: tentativeG, h: heuristic(n.x, n.z, goalX, goalZ),
            f: 0, parent: null,
          })
          openSet[openSet.length - 1].f = tentativeG + openSet[openSet.length - 1].h
        }
      }
    }
  }
  return null
}

export function generateCircleGrowthRoads(
  config: CircleGrowthConfig = {},
  options: RoadGrowthOptions,
): RoadNetwork {
  const {
    maxRoadAngle = 30, neighborhoodSize = 16, safeFromDecayDistance = 2,
    columnCount = 32, rowCount = 32,
  } = config

  const network = new RoadNetwork({
    columnCount, rowCount, maxRoadAngle, safeFromDecayDistance, neighborhoodSize,
  })

  generateRadialRoads(
    network, options.centerX, options.centerZ,
    options.terrainHeight, options.terrainWaterHeight,
    maxRoadAngle, neighborhoodSize, safeFromDecayDistance,
  )

  return network
}

export function generateCityRoadNetwork(
  neighborhoods: { centerX: number; centerZ: number }[],
  config: CircleGrowthConfig,
  terrainHeight: (x: number, z: number) => number,
  _terrainWaterHeight: (x: number, z: number) => number,
): RoadNetwork {
  if (neighborhoods.length === 0) {
    return new RoadNetwork({ columnCount: 32, rowCount: 32, maxRoadAngle: 30, safeFromDecayDistance: 2, neighborhoodSize: 16 })
  }

  const { maxRoadAngle = 30, neighborhoodSize = 16, safeFromDecayDistance = 2 } = config

  const network = new RoadNetwork({
    columnCount: 64, rowCount: 64, maxRoadAngle, safeFromDecayDistance, neighborhoodSize,
  })

  for (const { centerX, centerZ } of neighborhoods) {
    const localNetwork = generateCircleGrowthRoads(config, {
      centerX, centerZ, terrainHeight, terrainWaterHeight: _terrainWaterHeight,
    })
    for (const inter of localNetwork.getIntersections()) {
      for (const edge of inter.edges) {
        if (!network.hasEdgeTo(inter.x, inter.z, edge.destinationX, edge.destinationZ)) {
          network.addEdge(inter.x, inter.z, edge.destinationX, edge.destinationZ, inter.height, edge.gradeType)
        }
      }
    }
  }

  if (neighborhoods.length > 1) {
    const firstCenter = neighborhoods[0]
    for (let i = 1; i < neighborhoods.length; i++) {
      const target = neighborhoods[i]
      const path = aStarPathfind(
        network, target.centerX, target.centerZ,
        firstCenter.centerX, firstCenter.centerZ,
        terrainHeight, _terrainWaterHeight, maxRoadAngle,
      )
      if (path) {
        for (let j = 0; j < path.length - 1; j++) {
          const a = path[j], b = path[j + 1]
          if (!network.hasEdgeTo(a.x, a.z, b.x, b.z)) {
            network.addEdge(a.x, a.z, b.x, b.z, a.height, 'flat')
          }
        }
      }
    }
  }

  return network
}
