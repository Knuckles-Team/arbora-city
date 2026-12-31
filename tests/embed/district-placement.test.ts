// spec: CITY-WORLD-R142
import { expect, it } from 'vitest'
import {
  bakeLodLevel, drawFamily, familySuffix, findFamily, footprintOf, selectDistrictFamilies,
  type CatalogFamily, type KitCatalog,
} from '../../src/embed/district-placement.js'

function family(id: string, category: string, width: number, depth: number, height: number): CatalogFamily {
  return {
    id, category, file: `${id.split('.')[0]}/${id}.glb`,
    bounds: [[-width / 2, 0, -depth / 2], [width / 2, height, depth / 2]],
    triangles: [100, 50, 25], lodDistancesM: [0, 120, 300], bytes: 1000, sha256: 'digest',
  }
}

function catalog(): KitCatalog {
  return {
    families: [
      family('building.house-detached', 'building-small', 6.4, 6.1, 6.3),
      family('building.shop-bakery', 'building-small', 4.2, 5.4, 4.6),
      family('building.apartment-rowhouse', 'building-small', 4.1, 5, 11.1),
      family('building.shop-mechanic', 'building-small', 8.2, 4.2, 5.2),
      family('building.farm-barn', 'building-small', 18.2, 12, 9.2),
      family('building.water-works', 'building-small', 18.6, 12.6, 7),
      family('building.restaurant-row', 'building-small', 16.6, 13.9, 6.4),
      family('building.grocery', 'building-small', 8.1, 7, 7.7),
      family('building.townhouse', 'building-small', 7.2, 8.4, 9.3),
      family('building.chapel', 'building-small', 9.1, 12.2, 10.4),
      family('building.tiny-shed', 'building-small', 3, 3, 1.2),
      family('arch.awning', 'building-small', 4, 1.7, 1),
      family('building.city-hall', 'building-large', 30, 20, 18),
      family('prop.planter', 'prop', 1.2, .7, 1.1),
      family('prop.streetlamp', 'prop', 1.5, .3, 4.2),
      family('prop.bench', 'prop', 1.6, .4, 1.1),
      family('prop.mailbox', 'prop', .6, .5, 1.3),
      family('prop.bollard', 'prop', .4, .4, 1),
      family('prop.drain-cover', 'prop', .9, .9, .1),
      family('fauna.dog', 'prop', .8, .5, .7),
      family('vehicle.sedan', 'vehicle', 1.9, 4.5, 1.3),
      family('vehicle.van', 'vehicle', 2.1, 5.2, 1.8),
      family('marine.yacht', 'vehicle', 8, 3, 4),
      family('landscape.conifer', 'nature', 2, 2, 3.9),
      family('landscape.broadleaf', 'nature', 3, 2.1, 4.4),
      family('landscape.shrub', 'nature', 1.2, .7, .8),
      family('landscape.flower-cluster', 'nature', 1.2, .7, .8),
    ],
  }
}

function seeded(start: number) {
  let value = start
  return () => (value = (Math.imul(value, 1664525) + 1013904223) % 0x1_0000_0000) / 0x1_0000_0000
}

it('district_placement_draws_families_from_the_catalog', () => {
  const kit = catalog()

  // Named roles resolve through the catalog by stable family id; an unknown suffix refuses.
  expect(familySuffix('building.house-detached')).toBe('house-detached')
  expect(findFamily(kit, 'shop-mechanic')?.id).toBe('building.shop-mechanic')
  expect(findFamily(kit, 'house-suburban')).toBeUndefined()

  // Every placement reads its footprint from the family's catalog bounds.
  expect(footprintOf(findFamily(kit, 'house-detached')!)).toEqual({ width: 6.4, depth: 6.1 })
  expect(footprintOf(findFamily(kit, 'planter')!)).toEqual({ width: 1.2, depth: .7 })

  // The heavy-detail rule: a family over the threshold bakes its middle detail, a family
  // without a middle detail — or one that is not heavy — keeps its full detail.
  expect(bakeLodLevel(findFamily(kit, 'house-detached')!)).toBe(0)
  const heavy: CatalogFamily = { ...findFamily(kit, 'apartment-rowhouse')!, triangles: [2700, 754, 290] }
  expect(bakeLodLevel(heavy)).toBe(1)
  expect(bakeLodLevel({ ...heavy, triangles: [2700] })).toBe(0)

  // Role pools are catalog metadata: houses are standing buildings, props are props, vehicles are vehicles.
  for (let i = 0; i < 64; i++) {
    const house = drawFamily(kit, 'house', seeded(i))!
    expect(house.id.startsWith('building.')).toBe(true)
    expect(house.category).toBe('building-small')
    expect(['arch.awning', 'building.tiny-shed', 'building.city-hall']).not.toContain(house.id)
    const prop = drawFamily(kit, 'prop', seeded(i * 7 + 1))!
    expect(prop.id.startsWith('prop.')).toBe(true)
    expect(prop.id).not.toBe('fauna.dog')
    const vehicle = drawFamily(kit, 'vehicle', seeded(i * 13 + 2))!
    expect(vehicle.id.startsWith('vehicle.')).toBe(true)
    expect(vehicle.id).not.toBe('marine.yacht')
  }

  // One world draws one stable selection: the named roles resolve, the draws come from the
  // catalog, the load set is deduped, and a family the catalog does not name never loads.
  const selection = selectDistrictFamilies(kit, seeded(20261120))
  expect(selection).toEqual(selectDistrictFamilies(kit, seeded(20261120)))
  for (const f of selection.load) expect(kit.families).toContainEqual(f)
  expect(new Set(selection.load.map(f => f.id)).size).toBe(selection.load.length)
  for (const named of ['apartment-rowhouse', 'shop-mechanic', 'farm-barn', 'water-works', 'house-detached', 'bench', 'streetlamp', 'shrub', 'flower-cluster', 'conifer', 'broadleaf']) {
    expect(selection.load.some(f => familySuffix(f.id) === named)).toBe(true)
  }
  expect(selection.load.some(f => familySuffix(f.id) === 'house-suburban')).toBe(false)
  expect(selection.load.some(f => familySuffix(f.id) === 'fauna.dog')).toBe(false)
  expect(selection.load.some(f => familySuffix(f.id) === 'marine.yacht')).toBe(false)
  expect(selection.houses.length).toBeGreaterThan(0)
  expect(selection.props.length).toBeGreaterThan(0)
  expect(selection.vehicles.length).toBeGreaterThan(0)
  for (const f of [...selection.houses, ...selection.props, ...selection.vehicles]) {
    expect(selection.load).toContainEqual(f)
  }

  // A family added to the catalog enters the draw: the pools grow and the sorted ends move.
  const grown = catalog()
  grown.families.push(
    family('building.factory', 'building-small', 12, 9, 9),
    family('prop.birdbath', 'prop', .9, .9, 1.4),
    family('vehicle.pickup', 'vehicle', 2, 5, 1.9),
  )
  expect(drawFamily(grown, 'house', () => 0)!.id).toBe('building.apartment-rowhouse')
  expect(drawFamily(grown, 'house', () => .2)!.id).toBe('building.factory')
  expect(drawFamily(grown, 'house', () => .999)!.id).toBe('building.water-works')
  expect(drawFamily(grown, 'prop', () => .2)!.id).toBe('prop.birdbath')
  expect(drawFamily(grown, 'vehicle', () => .2)!.id).toBe('vehicle.pickup')
  const grownSelection = selectDistrictFamilies(grown, seeded(7))
  for (const f of grownSelection.load) expect(grown.families).toContainEqual(f)
})
