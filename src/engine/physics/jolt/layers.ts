/**
 * @file layers.ts
 * @description Maps our 16-bit layers onto an engine `ObjectLayerPairFilterTable`
 * and two broad-phase layers, static and moving (CITY-AVATAR-R022).
 */
import { DEFAULT_MASKS, LAYERS, type LayerName } from '../layers'
import type { JoltModule } from './factory'

/** Engine object layer of each of our layers: the index in `LAYER_ORDER`. */
export const LAYER_ORDER: readonly LayerName[] = ['terrain', 'building', 'road', 'prop', 'avatar', 'vehicle', 'trigger']
const STATIC_LAYERS = new Set<LayerName>(['terrain', 'building', 'road'])

/** The engine object layer of one of our single-bit layers. */
export const objectLayerOf = (layerBit: number): number => {
  const index = LAYER_ORDER.findIndex((name) => LAYERS[name] === layerBit)
  return index < 0 ? LAYER_ORDER.indexOf('prop') : index
}

/** Broad-phase layer 0 holds static bodies and 1 holds moving ones. */
export const broadPhaseOf = (objectLayer: number): number => (STATIC_LAYERS.has(LAYER_ORDER[objectLayer] as LayerName) ? 0 : 1)

// spec: CITY-AVATAR-R022
/** Build the three engine filter tables the physics system needs. */
export const makeLayerTables = (jolt: JoltModule) => {
  const count = LAYER_ORDER.length
  const pairs = new jolt.ObjectLayerPairFilterTable(count)
  for (let a = 0; a < count; a++) {
    for (let b = a; b < count; b++) {
      const na = LAYER_ORDER[a] as LayerName
      const nb = LAYER_ORDER[b] as LayerName
      // Sensors detect through the pair table too; triggers pair with the avatar and the vehicles.
      const triggerPair = (na === 'trigger' && (nb === 'avatar' || nb === 'vehicle')) || (nb === 'trigger' && (na === 'avatar' || na === 'vehicle'))
      const solid = (DEFAULT_MASKS[na] & LAYERS[nb]) !== 0 && (DEFAULT_MASKS[nb] & LAYERS[na]) !== 0
      const bothStatic = STATIC_LAYERS.has(na) && STATIC_LAYERS.has(nb)
      if ((solid || triggerPair) && !bothStatic) pairs.EnableCollision(a, b)
    }
  }
  const broad = new jolt.BroadPhaseLayerInterfaceTable(count, 2)
  for (let l = 0; l < count; l++) broad.MapObjectToBroadPhaseLayer(l, new jolt.BroadPhaseLayer(broadPhaseOf(l)))
  const vsBroad = new jolt.ObjectVsBroadPhaseLayerFilterTable(broad, 2, pairs, count)
  return { pairs, broad, vsBroad }
}
