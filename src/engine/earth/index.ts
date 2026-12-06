// spec: CITY-EARTH-R002
/**
 * @file index.ts
 * @description The earth module's public face (CITY-EARTH-R002): the pure
 * globe math and the envelope-to-globe-data mapping. The module graph holds
 * no clock, no network and no DOM.
 */
export {
  guardBox,
  projectEquirectangular,
  projectOrthographic,
  groupLayers,
  orderFresh,
  globeItems,
  globeView,
  degrade,
  centerBox,
  type GlobePoint,
  type GlobeMarker,
  type LegendRow,
  type GlobeView,
  type RenderState,
} from './globe'
