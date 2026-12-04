/**
 * @file tiles.ts
 * @description Builds one Recast navmesh tile per chunk (CITY-TRAFFIC-R008.1). Runs in a generation
 * pool worker after `loadUpstream('recast')`.
 *
 * `generateTiledNavMesh` returns a whole `NavMesh` and derives its tile grid from the bounds of the
 * input, and 256 m is not a whole number of 0.3 m cells. A chunk needs the bytes of exactly one tile
 * at a fixed grid position, so this uses the low-level per-tile build, `generateTileNavMeshData`.
 */
import {
  ChunkIdsArray,
  NavMeshCreateParams,
  Recast,
  RecastBuildContext,
  RecastChunkyTriMesh,
  TriangleAreasArray,
  TrianglesArray,
  VerticesArray,
  allocCompactHeightfield,
  allocContourSet,
  allocHeightfield,
  allocPolyMesh,
  allocPolyMeshDetail,
  buildCompactHeightfield,
  buildContours,
  buildPolyMesh,
  buildPolyMeshDetail,
  buildRegionsMonotone,
  createHeightfield,
  createNavMeshData,
  erodeWalkableArea,
  filterLedgeSpans,
  filterLowHangingWalkableObstacles,
  filterWalkableLowHeightSpans,
  freeCompactHeightfield,
  freeContourSet,
  freeHeightfield,
  freePolyMesh,
  freePolyMeshDetail,
  markWalkableTriangles,
  rasterizeTriangles,
  type FloatArray,
  type IntArray,
  type RawModule,
  type Vector3Tuple,
} from 'recast-navigation'
import { buildTiledNavMeshRcConfig } from 'recast-navigation/generators'
import { sha256Hex } from '../sha256'
import { NAV_CONFIG, NavTileFailedError, navRecipeVersion, type NavBox, type NavConfig, type NavTile, type NavTileInput } from '../types'

/** Bytes 24..27 of a Detour tile header hold the polygon count (magic, version, x, y, layer, userId, polyCount). */
const HEADER_POLY_COUNT_OFFSET = 24

/**
 * The reason of a failed generator run. Recast's polygon mesh fails its build only when it exceeds
 * its own polygon limit (65534), so that failure counts as `polys` (CITY-TRAFFIC-R008.8).
 */
export const reasonOfGeneratorError = (error: string): 'build' | 'polys' => (/triangulate contours/i.test(error) ? 'polys' : 'build')

/** The height of the lid that blocks the floor under a building box, below the agent height. */
const LID_M = 0.5

const pushQuad = (out: number[], tris: number[], a: Vector3Tuple, b: Vector3Tuple, c: Vector3Tuple, d: Vector3Tuple): void => {
  const base = out.length / 3
  out.push(...a, ...b, ...c, ...d)
  tris.push(base, base + 1, base + 2, base, base + 2, base + 3)
}

/**
 * One blocking box as geometry: four walls, a roof and a lid just above the ground. The roof and
 * lid face down, so Recast marks them non-walkable, and the lid is lower than the agent height, so
 * the floor under the box is not walkable either.
 */
const pushBlocker = (out: number[], tris: number[], box: NavBox): void => {
  const [x0, y0, z0] = box.min
  const [x1, y1, z1] = box.max
  const lidY = Math.min(y1, y0 + LID_M)
  // Walls: normals are horizontal, so they are never walkable.
  pushQuad(out, tris, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0])
  pushQuad(out, tris, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0])
  pushQuad(out, tris, [x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1])
  pushQuad(out, tris, [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1])
  // Roof and lid: wound so the normal points down.
  pushQuad(out, tris, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])
  pushQuad(out, tris, [x0, lidY, z0], [x1, lidY, z0], [x1, lidY, z1], [x0, lidY, z1])
}

/** The tile's Recast configuration in cells, from the metric numbers of the nav configuration. */
const recastConfigOf = (config: NavConfig) => {
  const t = config.tile
  return {
    cs: t.cellSize,
    ch: t.cellHeight,
    tileSize: Math.round(t.tileSizeM / t.cellSize),
    borderSize: t.borderCells,
    walkableSlopeAngle: t.walkableSlopeDeg,
    walkableHeight: Math.ceil(t.walkableHeightM / t.cellHeight),
    walkableClimb: Math.floor(t.walkableClimbM / t.cellHeight),
    // Contour simplification may cut a corner by up to its error, so the erosion keeps the agent
    // radius plus that slack: the simplified polygons then stay `walkableRadiusM` clear of every box.
    walkableRadius: Math.ceil((t.walkableRadiusM + t.simplificationErrorCells * t.cellSize) / t.cellSize),
    maxEdgeLen: Math.round(t.maxEdgeLenM / t.cellSize),
    maxSimplificationError: t.simplificationErrorCells,
    minRegionArea: t.minRegionAreaCells,
    mergeRegionArea: t.mergeRegionAreaCells,
    maxVertsPerPoly: t.vertsPerPoly,
    detailSampleDist: t.detailSampleDistCells,
    detailSampleMaxError: t.detailErrorCells,
  }
}

/** The outcome of `generateTile`: the Detour tile bytes, or the step that failed. */
type TileResult = { success: true; data?: ReturnType<typeof createNavMeshData>['navMeshData'] } | { success: false; error: string }

/**
 * Build the Detour data of one tile from its rasterised input. This is the tiled generator of
 * `recast-navigation/generators` with one change: it partitions the walkable surface with the monotone
 * partition instead of the watershed. The watershed distance field and its region growing took half of a
 * 256 m tile build; the monotone partition makes the same polygons without them (CITY-PERF-R014.1).
 */
const generateTile = (
  positions: FloatArray,
  indices: IntArray,
  rc: RawModule.rcConfig,
  chunky: RecastChunkyTriMesh,
  tile: { x: number; y: number; bmin: Vector3Tuple; bmax: Vector3Tuple },
  offMeshConnections: ReadonlyArray<{ startPosition: { x: number; y: number; z: number }; endPosition: { x: number; y: number; z: number }; radius: number; bidirectional: boolean; userId: number }>,
): TileResult => {
  const context = new RecastBuildContext()
  const heightfield = allocHeightfield()
  const compact = allocCompactHeightfield()
  const contours = allocContourSet()
  const polyMesh = allocPolyMesh()
  const detail = allocPolyMeshDetail()
  let heightfieldFreed = false
  try {
    // The tile plus its border: the geometry needed so neighbouring tiles join and obstacles near the border erode.
    const pad = rc.borderSize * rc.cs
    const lo: Vector3Tuple = [tile.bmin[0] - pad, tile.bmin[1], tile.bmin[2] - pad]
    const hi: Vector3Tuple = [tile.bmax[0] + pad, tile.bmax[1], tile.bmax[2] + pad]
    rc.set_bmin(0, lo[0])
    rc.set_bmin(1, lo[1])
    rc.set_bmin(2, lo[2])
    rc.set_bmax(0, hi[0])
    rc.set_bmax(1, hi[1])
    rc.set_bmax(2, hi[2])
    if (!createHeightfield(context, heightfield, rc.width, rc.height, lo, hi, rc.cs, rc.ch)) return { success: false, error: 'Could not create heightfield' }
    const maxChunks = 512
    const chunkIds = new ChunkIdsArray()
    chunkIds.resize(maxChunks)
    const overlapping = chunky.getChunksOverlappingRect([lo[0], lo[2]], [hi[0], hi[2]], chunkIds, maxChunks)
    if (overlapping === 0) {
      chunkIds.destroy()
      return { success: true }
    }
    let rasterised = true
    for (let i = 0; i < overlapping && rasterised; i++) {
      const nodeId = chunkIds.get(i)
      const count = chunky.nodes(nodeId).n
      const nodeTriangles = chunky.getNodeTris(nodeId)
      const areas = new TriangleAreasArray()
      areas.resize(count)
      markWalkableTriangles(context, rc.walkableSlopeAngle, positions, indices.size, nodeTriangles, count, areas)
      rasterised = rasterizeTriangles(context, positions, indices.size, nodeTriangles, areas, count, heightfield, rc.walkableClimb)
      nodeTriangles.destroy()
      areas.destroy()
    }
    chunkIds.destroy()
    if (!rasterised) return { success: false, error: 'Could not rasterize triangles' }
    filterLowHangingWalkableObstacles(context, rc.walkableClimb, heightfield)
    filterLedgeSpans(context, rc.walkableHeight, rc.walkableClimb, heightfield)
    filterWalkableLowHeightSpans(context, rc.walkableHeight, heightfield)
    if (!buildCompactHeightfield(context, rc.walkableHeight, rc.walkableClimb, heightfield, compact)) return { success: false, error: 'Could not build compact heightfield' }
    freeHeightfield(heightfield)
    heightfieldFreed = true
    if (!erodeWalkableArea(context, rc.walkableRadius, compact)) return { success: false, error: 'Could not erode walkable area' }
    if (!buildRegionsMonotone(context, compact, rc.borderSize, rc.minRegionArea, rc.mergeRegionArea)) return { success: false, error: 'Failed to build regions' }
    if (!buildContours(context, compact, rc.maxSimplificationError, rc.maxEdgeLen, contours, Recast.RC_CONTOUR_TESS_WALL_EDGES)) return { success: false, error: 'Failed to create contours' }
    if (!buildPolyMesh(context, contours, rc.maxVertsPerPoly, polyMesh)) return { success: false, error: 'Failed to triangulate contours' }
    if (!buildPolyMeshDetail(context, polyMesh, compact, rc.detailSampleDist, rc.detailSampleMaxError, detail)) return { success: false, error: 'Failed to build detail mesh' }
    // Ground becomes the `walk` area (0) and walkable polygons get the walk flag.
    for (let i = 0; i < polyMesh.npolys(); i++) {
      if (polyMesh.areas(i) === Recast.RC_WALKABLE_AREA) polyMesh.setAreas(i, 0)
      if (polyMesh.areas(i) === 0) polyMesh.setFlags(i, 1)
    }
    const params = new NavMeshCreateParams()
    params.setPolyMeshCreateParams(polyMesh)
    params.setPolyMeshDetailCreateParams(detail)
    params.setWalkableHeight(rc.walkableHeight * rc.ch)
    params.setWalkableRadius(rc.walkableRadius * rc.cs)
    params.setWalkableClimb(rc.walkableClimb * rc.ch)
    params.setCellSize(rc.cs)
    params.setCellHeight(rc.ch)
    params.setBuildBvTree(true)
    if (offMeshConnections.length > 0) params.setOffMeshConnections(offMeshConnections as never)
    params.setTileX(tile.x)
    params.setTileY(tile.y)
    const created = createNavMeshData(params)
    params.destroy()
    if (!created.success) return { success: false, error: 'Failed to create Detour navmesh data' }
    return { success: true, data: created.navMeshData }
  } finally {
    if (!heightfieldFreed) freeHeightfield(heightfield)
    freeCompactHeightfield(compact)
    freeContourSet(contours)
    freePolyMesh(polyMesh)
    freePolyMeshDetail(detail)
    context.destroy()
  }
}

/** The input digest that keys the tile cache with the chunk id and the recipe version. */
const inputDigest = (input: NavTileInput): string => {
  const meta = new TextEncoder().encode(JSON.stringify([input.chunkId, input.tx, input.tz, input.blockers, input.doors, input.crossings ?? []]))
  return sha256Hex(
    meta,
    new Uint8Array(input.positions.buffer, input.positions.byteOffset, input.positions.byteLength),
    new Uint8Array(input.indices.buffer, input.indices.byteOffset, input.indices.byteLength),
  )
}

/** A bounded cache of built tiles: the last `capacity` by chunk id, recipe version and input digest. */
export class NavTileCache {
  private readonly entries = new Map<string, NavTile>()
  readonly capacity: number
  constructor(capacity = 32) {
    this.capacity = capacity
  }
  get size(): number {
    return this.entries.size
  }
  get(key: string): NavTile | undefined {
    const hit = this.entries.get(key)
    if (hit) {
      this.entries.delete(key)
      this.entries.set(key, hit)
    }
    return hit
  }
  set(key: string, tile: NavTile): void {
    this.entries.delete(key)
    this.entries.set(key, tile)
    while (this.entries.size > this.capacity) this.entries.delete(this.entries.keys().next().value as string)
  }
  clear(): void {
    this.entries.clear()
  }
}

/** The pool worker's cache. */
export const navTileCache = new NavTileCache(32)

/**
 * Build the tile of one chunk. Tile `(tx, tz)` covers `tileSizeM` metres from `(tx, tz) * tileSizeM`.
 * @throws NavTileFailedError with reason `build` or `polys`
 * @spec CITY-TRAFFIC-R008.1
 */
// spec: CITY-TRAFFIC-R008.1
export function buildNavTile(input: NavTileInput, config: NavConfig = NAV_CONFIG, cache: NavTileCache | null = navTileCache): NavTile {
  const cells = config.tile.tileSizeM / config.tile.cellSize
  if (Math.abs(cells - Math.round(cells)) > 1e-9) throw new NavTileFailedError('build', 'tile size is not a whole number of cells')
  const key = `${input.chunkId}@${navRecipeVersion(config)}@${inputDigest(input)}`
  const cached = cache?.get(key)
  if (cached) return cached

  const positions: number[] = Array.from(input.positions)
  const triangles: number[] = Array.from(input.indices)
  for (const box of input.blockers) pushBlocker(positions, triangles, box)

  const size = config.tile.tileSizeM
  let yMin = Infinity
  let yMax = -Infinity
  for (let i = 1; i < positions.length; i += 3) {
    yMin = Math.min(yMin, positions[i])
    yMax = Math.max(yMax, positions[i])
  }
  if (!Number.isFinite(yMin)) throw new NavTileFailedError('build', 'no geometry')
  const bmin: Vector3Tuple = [input.tx * size, yMin - 1, input.tz * size]
  const bmax: Vector3Tuple = [bmin[0] + size, yMax + config.tile.walkableHeightM + 1, bmin[2] + size]

  const { config: rcConfig, tileSize: tileCells } = buildTiledNavMeshRcConfig({ recastConfig: recastConfigOf(config) as never, navMeshBounds: [bmin, bmax] })
  // The border is the configured number of cells, not the generator's default of radius + 3.
  rcConfig.borderSize = config.tile.borderCells
  rcConfig.width = rcConfig.height = tileCells + config.tile.borderCells * 2
  const vertices = new VerticesArray()
  const tris = new TrianglesArray()
  const chunky = new RecastChunkyTriMesh()
  try {
    vertices.copy(positions)
    tris.copy(triangles)
    if (!chunky.init(vertices as FloatArray, tris as IntArray, triangles.length / 3, 256)) throw new NavTileFailedError('build', 'chunky tri mesh')
    const offMesh = input.doors.map((door) => ({
      startPosition: { x: door.sidewalk[0], y: door.sidewalk[1], z: door.sidewalk[2] },
      endPosition: { x: door.door[0], y: door.door[1], z: door.door[2] },
      radius: config.tile.walkableRadiusM * 2,
      bidirectional: true,
      userId: door.id,
    }))
    const result = generateTile(vertices as FloatArray, tris as IntArray, rcConfig as RawModule.rcConfig, chunky, { x: input.tx, y: input.tz, bmin, bmax }, offMesh)
    if (!result.success) throw new NavTileFailedError(reasonOfGeneratorError(result.error), result.error)
    if (!result.data) throw new NavTileFailedError('build', 'tile has no walkable surface')
    const data = result.data.toTypedArray()
    result.data.destroy()
    const polyCount = new DataView(data.buffer, data.byteOffset, data.byteLength).getInt32(HEADER_POLY_COUNT_OFFSET, true)
    if (polyCount > config.world.maxPolysPerTile) throw new NavTileFailedError('polys', `${polyCount}`)
    const tile: NavTile = { chunkId: input.chunkId, tx: input.tx, tz: input.tz, data, polyCount, sha256: sha256Hex(data), crossings: input.crossings }
    cache?.set(key, tile)
    return tile
  } catch (error) {
    if (error instanceof NavTileFailedError) throw error
    throw new NavTileFailedError('build', error instanceof Error ? error.message : String(error))
  } finally {
    chunky.destroy()
    vertices.destroy()
    tris.destroy()
  }
}
