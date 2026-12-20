// spec: CITY-WORLD-R125
import { mulberry32 } from '../core/prng.js'
import type { GroundPoint } from './settlement.js'

export type RegionView = 'isolated' | 'regional' | 'city'
export function regionStep(view: RegionView, event: 'connect' | 'inspect' | 'return'): RegionView {
  if (view === 'isolated' && event === 'connect') return 'regional'
  if (view !== 'isolated' && event === 'inspect') return 'city'
  if (view !== 'isolated' && event === 'return') return 'regional'
  throw new Error('INVALID_REGION_EVENT')
}

export interface City {
  id: string
  name: string
  industry: 'grain' | 'trade' | 'manufacturing' | 'research'
  center: GroundPoint
  population: number
  length: number
  route: GroundPoint[]
  blocks: {x: number; z: number; height: number; park: boolean}[]
}

export function buildRegion(address: string, streets: readonly (readonly [GroundPoint,GroundPoint])[],
  height: (x: number,z: number) => number) {
  let seed = 7
  for (const c of address) seed = Math.imul(31,seed) + c.charCodeAt(0) | 0
  const result: City[] = []
  const names = ['Alder','Pine','Cedar','Briar','Silver','Oak','Hazel','Ember']
  const industries = ['grain','trade','manufacturing','research'] as const
  const outlets = streets.flat()
  for (let i=0;i<4;i++) {
    const rng = mulberry32(seed + i*751)
    const sign = i%2 ? 1 : -1
    const coord = (d: number, lateral: number): GroundPoint => i<2 ? [d*sign,lateral] : [lateral,d*sign]
    const score = (p: GroundPoint) => sign*p[i<2 ? 0 : 1] - Math.abs(p[i<2 ? 1 : 0])
    const gate = outlets.reduce((a,b)=>score(a)>score(b) ? a : b)
    for (let attempt=0;attempt<6;attempt++) {
      const reach = 390 + rng()*110, offset = (rng()-.5)*215
      const center = coord(reach,offset)
      const route = [gate,coord(185,(rng()-.5)*60),coord(reach-155,offset),center]
      let length = 0, viable = true
      for (let j=1;j<route.length;j++) {
        const [x,z] = route[j-1], [u,v] = route[j]
        const run = Math.hypot(u-x,v-z)
        length += run
        const steps = Math.ceil(run/10)
        let prev = height(x,z)
        for (let k=1;k<=steps;k++) {
          const h = height(x+(u-x)*k/steps,z+(v-z)*k/steps)
          if (h <= 0 || Math.abs(h-prev) > .08*run/steps) viable = false
          prev = h
        }
      }
      if (!viable) continue
      const blocks: City['blocks'] = []
      const industry = industries[result.length]
      let population = 0
      for (let u=-6;u<6;u++) for (let v=-6;v<6;v++) {
        const r = Math.hypot(u+.5,v+.5)
        if (r > 5.7 + rng()*1.6) continue
        const x = center[0]+(u+.5)*20, z = center[1]+(v+.5)*20
        if (height(x,z)<=0) continue
        const park = rng()<.13
        const floors = 2+Math.floor((industry==='grain'?6:24)*rng()*(1-r/8)**2)
        blocks.push({x,z,park,height: floors*3.1})
        if (!park) population += floors*4
      }
      if (blocks.length < 65) continue
      const name = names[(seed+i)&7]+['wick','ford','ton','vale'][i]
      result.push({id: address+'/city/'+i,name,center,industry,blocks,population,length,route})
      break
    }
  }
  return result
}
