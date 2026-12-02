/**
 * @file roadNetwork.ts
 * @description Road network data structure for procedural city generation.
 *
 * Provides a graph-based road network with intersections and edges,
 * supporting terrain-aware road placement and bridge detection.
 *
 * Spec: CITY-WORLD (procedural city generation)
 */

export interface RoadEdge {
  destinationX: number
  destinationZ: number
  gradeType: 'flat' | 'bridge' | 'tunnel'
}

export interface RoadIntersection {
  x: number
  z: number
  height: number
  edges: RoadEdge[]
}

export interface RoadNetworkConfig {
  columnCount: number
  rowCount: number
  maxRoadAngle: number
  safeFromDecayDistance: number
  neighborhoodSize: number
}

export class RoadNetwork {
  private intersections = new Map<string, RoadIntersection>()
  private minBoundingX = Number.POSITIVE_INFINITY
  private maxBoundingX = Number.NEGATIVE_INFINITY
  private minBoundingZ = Number.POSITIVE_INFINITY
  private maxBoundingZ = Number.NEGATIVE_INFINITY

  readonly config: RoadNetworkConfig
  constructor(config: RoadNetworkConfig) { this.config = config }

  private key(x: number, z: number): string {
    return `${Math.round(x)},${Math.round(z)}`
  }

  private getOrCreate(x: number, z: number, height: number): RoadIntersection {
    const k = this.key(x, z)
    let inter = this.intersections.get(k)
    if (!inter) {
      inter = { x, z, height, edges: [] }
      this.intersections.set(k, inter)
      this.minBoundingX = Math.min(this.minBoundingX, x)
      this.maxBoundingX = Math.max(this.maxBoundingX, x)
      this.minBoundingZ = Math.min(this.minBoundingZ, z)
      this.maxBoundingZ = Math.max(this.maxBoundingZ, z)
    }
    return inter
  }

  addEdge(x1: number, z1: number, x2: number, z2: number, height1: number, gradeType: RoadEdge['gradeType'] = 'flat'): void {
    const i1 = this.getOrCreate(x1, z1, height1)
    const i2 = this.getOrCreate(x2, z2, height1)

    for (const edge of i1.edges) {
      if (edge.destinationX === x2 && edge.destinationZ === z2) {
        edge.gradeType = gradeType
        return
      }
    }

    i1.edges.push({ destinationX: x2, destinationZ: z2, gradeType })
    i2.edges.push({ destinationX: x1, destinationZ: z1, gradeType })
  }

  hasEdgeTo(x: number, z: number, destX: number, destZ: number): boolean {
    const inter = this.intersections.get(this.key(x, z))
    if (!inter) return false
    return inter.edges.some(e => e.destinationX === destX && e.destinationZ === destZ)
  }

  hasIntersection(x: number, z: number): boolean {
    return this.intersections.has(this.key(x, z))
  }

  getIntersections(): RoadIntersection[] {
    return Array.from(this.intersections.values())
  }

  getEdgeCount(): number {
    let count = 0
    for (const inter of this.intersections.values()) {
      count += inter.edges.length
    }
    return count / 2
  }

  getNeighbors(x: number, z: number): { x: number; z: number; gradeType: RoadEdge['gradeType'] }[] {
    const inter = this.intersections.get(this.key(x, z))
    if (!inter) return []
    return inter.edges.map(e => ({ x: e.destinationX, z: e.destinationZ, gradeType: e.gradeType }))
  }

  getBoundingBox(): { minX: number; maxX: number; minZ: number; maxZ: number } {
    return {
      minX: this.minBoundingX, maxX: this.maxBoundingX,
      minZ: this.minBoundingZ, maxZ: this.maxBoundingZ,
    }
  }
}
