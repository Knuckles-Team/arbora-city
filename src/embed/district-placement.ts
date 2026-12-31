// spec: CITY-WORLD-R142
/**
 * The district's placement list comes from the built kit catalog, never from a hardcoded set
 * of asset urls: named roles resolve by stable family id, the remaining parcel buildings,
 * street props and vehicles are seeded draws from the catalog's families, and every footprint
 * is read from the family's catalog bounds. A family added to the catalog enters the draw;
 * a family the catalog does not name refuses to load.
 */

export interface CatalogFamily {
  id: string
  file: string
  category: string
  bounds: [number, number, number][]
  triangles: number[]
  lodDistancesM: number[]
  bytes: number
  sha256: string
}

export interface KitCatalog {
  families: CatalogFamily[]
}

export interface DistrictSelection {
  /** Every family the district loads: the named roles plus the draws, deduplicated by id. */
  load: CatalogFamily[]
  /** The seeded house pool the generic parcel slots draw from. */
  houses: CatalogFamily[]
  /** The seeded prop pool the street and parcel prop slots draw from. */
  props: CatalogFamily[]
  /** The seeded vehicle pool the parked and traffic slots draw from. */
  vehicles: CatalogFamily[]
}

export type DistrictRole = 'house' | 'prop' | 'vehicle'

/** The roles the district names by stable family id; the biome picks which home it uses. */
export const NAMED_ROLES: readonly string[] = [
  'apartment-rowhouse', 'shop-mechanic', 'farm-barn', 'water-works',
  'house-suburban', 'house-detached', 'farm-house',
  'shrub', 'flower-cluster', 'conifer', 'broadleaf',
  'bench', 'streetlamp', 'planter', 'market-stall', 'bicycle-parked',
]

/** The prototype key a placement uses: the family id after its namespace dot. */
export function familySuffix(id: string): string {
  return id.slice(id.indexOf('.') + 1)
}

export function findFamily(catalog: KitCatalog, suffix: string): CatalogFamily | undefined {
  return catalog.families.find(family => familySuffix(family.id) === suffix)
}

/** The footprint the placement scales by: the kit's own metre-scale extents. */
export function footprintOf(family: CatalogFamily): { width: number; depth: number } {
  const [min, max] = family.bounds
  return { width: Math.max(.1, max[0] - min[0]), depth: Math.max(.1, max[2] - min[2]) }
}

function heightOf(family: CatalogFamily): number {
  const [min, max] = family.bounds
  return max[1] - min[1]
}

/** The heavy-detail threshold of the district bake, in lod0 triangles (CITY-WORLD-R142). */
export const HEAVY_DETAIL_TRIANGLES = 1000

/**
 * The LOD level the district bakes a family at: a family whose lod0 detail exceeds the
 * heavy-detail threshold bakes its middle detail, so the survey view stays inside the
 * CITY-RENDER-R013 render budget; a family the catalog gives no middle detail — or one that
 * is not heavy — keeps its full detail.
 */
export function bakeLodLevel(family: CatalogFamily): number {
  if ((family.triangles[0] ?? 0) <= HEAVY_DETAIL_TRIANGLES) return 0
  return family.triangles.length > 1 ? 1 : 0
}

/**
 * A role's pool from the catalog's metadata: houses are standing buildings (a real building
 * family in the small-building category, at least three metres tall), props are `prop.`
 * families, vehicles are `vehicle.` families. Fauna, marine craft and architectural parts
 * never enter a placement pool.
 */
function inRole(family: CatalogFamily, role: DistrictRole): boolean {
  if (role === 'house') return family.id.startsWith('building.') && family.category === 'building-small' && heightOf(family) >= 3
  if (role === 'prop') return family.id.startsWith('prop.')
  return family.id.startsWith('vehicle.')
}

/** One seeded draw from a role's pool, sorted by id so the same stream always draws the same family. */
export function drawFamily(catalog: KitCatalog, role: DistrictRole, stream: () => number): CatalogFamily | undefined {
  const pool = catalog.families.filter(family => inRole(family, role)).sort((a, b) => a.id.localeCompare(b.id))
  if (!pool.length) return undefined
  return pool[Math.min(pool.length - 1, Math.max(0, Math.floor(stream() * pool.length)))]
}

/**
 * The district's selection for one world: the named roles resolved through the catalog, then
 * seeded draws for the generic slots — eight houses, eight props and six vehicles, each drawn
 * without repeats and deduplicated against the load set.
 */
export function selectDistrictFamilies(catalog: KitCatalog, stream: () => number): DistrictSelection {
  const load: CatalogFamily[] = []
  function add(family: CatalogFamily | undefined): CatalogFamily | undefined {
    if (!family || load.some(loaded => loaded.id === family.id)) return undefined
    load.push(family)
    return family
  }
  for (const role of NAMED_ROLES) add(findFamily(catalog, role))
  function draw(role: DistrictRole, count: number): CatalogFamily[] {
    const drawn: CatalogFamily[] = []
    for (let i = 0; i < count; i++) {
      const family = add(drawFamily(catalog, role, stream))
      if (family && !drawn.includes(family)) drawn.push(family)
    }
    return drawn
  }
  return { load, houses: draw('house', 8), props: draw('prop', 8), vehicles: draw('vehicle', 6) }
}
