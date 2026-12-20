// spec: CITY-RENDER-R015
export const climates = {
  maritime: { roof: 0x347d86, wall: 0xffefd5, paving: 0xd7c5a2, home: 'house-suburban', pine: .13 },
  alpine: { roof: 0x435972, wall: 0xc5926b, paving: 0xa5a19d, home: 'farm-house', pine: .94 },
  dry: { roof: 0xad4e29, wall: 0xfcd79b, paving: 0xd6b780, home: 'house-detached', pine: .06 },
  temperate: { roof: 0xb65339, wall: 0xf1dcc1, paving: 0xb7ad99, home: 'house-detached', pine: .46 },
} as const
export type Region = keyof typeof climates

export function regionalStyle(state: 'survey' | Region, latitudeY: number, height: number, coast: boolean, moisture: number): Region {
  if (state !== 'survey') throw new Error('INVALID_BIOME_EVENT')
  if (Math.abs(latitudeY) > .77 || height > 1450) return 'alpine'
  if (coast) return 'maritime'
  return moisture < .41 && Math.abs(latitudeY) < .62 ? 'dry' : 'temperate'
}
