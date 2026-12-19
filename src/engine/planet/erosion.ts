// spec: CITY-PLANET-R017
import { drainGlobe } from './drainage.js'

export type Relief='baseline'|'weathering'|'evolved'
export function reliefStep(state:Relief,event:'run'|'finish'|'reset'):Relief {
  if(event==='run' && state!=='weathering') return 'weathering'
  if(event==='finish' && state==='weathering') return 'evolved'
  if(event==='reset' && state==='evolved') return 'baseline'
  throw Error('INVALID_EROSION_EVENT')
}

// Volumes in m³. Uniform rainfall and mean cell area at this survey resolution.
export function erode(map:ReturnType<typeof drainGlobe>,radius:number) {
  if(!(radius>0 && Number.isFinite(radius))) throw Error('INVALID_EROSION_EVENT')
  const {positions,order,down,flow,elevation}=map
  const area=4*Math.PI*radius*radius/positions.length
  const bed=elevation.slice(),load=new Float64Array(bed.length)
  let removed=0,deposited=0,exported=0
  for(let k=order.length-1;k>=0;k--){
    const i=order[k],j=down[i]
    if(j<0) {exported+=load[i];continue}
    const a=positions[i],b=positions[j]
    const run=radius*Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
    const drop=Math.max(0,elevation[i]-Math.max(0,elevation[j]))
    const power=Math.sqrt(flow[i])*drop/run
    const capacity=area*1800*power
    const cut=Math.min(drop*.32*area,Math.max(0,capacity-load[i])*.6)
    const fill=Math.max(0,load[i]-capacity)*.65
    removed+=cut
    deposited+=fill
    bed[i]+=(fill-cut)/area
    load[j]+=load[i]+cut-fill
  }
  let k=0
  const next=drainGlobe(()=>bed[k++],map.n)
  return {next,removed,deposited,exported}
}
