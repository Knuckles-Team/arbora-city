// spec: CITY-PLANET-R018
import type { Planet } from './starter-world.js'
import { mulberry32 } from '../core/prng.js'

export function randomFor(key:string) {
  let seed=2166136261
  for(const c of key) seed=Math.imul(seed^c.charCodeAt(0),16777619)
  return mulberry32(seed)
}

export function inspect(state:'closed'|'open',event:'open'|'switch'|'close') {
  if(state==='closed' && event==='open' || state==='open' && event==='switch') return 'open'
  if(state==='open' && event==='close') return 'closed'
  throw Error('INVALID_AIRCOLUMN_EVENT')
}

// Reference level is the ground on solids and the one-bar level on giants.
// SI inputs, game priors for bulk composition, albedo and greenhouse warming.
export function column(body:Planet){
  const star=randomFor(body.id.split('/planet/')[0]+'/star')
  const random=randomFor(body.id+'/air')
  const luminosity=.76+star()*.52
  const rotation=6+star()*36
  const activity=Math.min(1,(.35+star())*16/rotation)
  const au=body.orbitM/149597870700
  const flux=1361*luminosity/(au*au)
  const giant=body.kind==='giant', dry=body.kind==='rocky'
  const density=(giant?1300:dry?4200:5500)*(.9+random()*.2)
  const gravity=4*Math.PI/3*6.6743e-11*density*body.radiusM
  const albedo=(giant?.38:dry?.19:.28)+.08*random()
  const temp=(flux*(1-albedo)/(4*5.670374419e-8))**.25+(giant?45:dry?8:33)
  const molar=giant?.0023:dry?.044:.02897
  const pressure=giant?100000:101325*(dry?.12:1)*gravity/9.81*(.68+.6*random())
  const scale=8.314*temp/(molar*gravity)
  const shielding=Math.min(.96,(giant?.95:dry?.12:.64)*(.5+random()))
  const cloud=scale*(.16+.35*random())
  const ionBase=scale*7
  const ionTop=scale*(46+35*activity)
  const layers=[
    ['Troposphere',1.4],['Stratosphere',6],['Mesosphere',10],['Thermosphere',80+35*activity]
  ] as const
  const bands=layers.map(([name,end],i)=>({name,top:end*scale,base:i?layers[i-1][1]*scale:0}))
  const composition=giant?'H₂ · He':dry?'CO₂ · N₂':'N₂ · O₂ · Ar'
  return {body,au,flux,luminosity,rotation,activity,gravity,temp,pressure,scale,cloud,ionBase,ionTop,
    composition,bands,shielding,density:pressure*molar/(8.314*temp)}
}
export type Column=ReturnType<typeof column>
export function exposure(air:Column,direction:number,phase=air.body.phase){
  const alignment=Math.max(0,Math.cos(direction-phase))**16
  return air.activity*alignment*(1-air.shielding)/(air.au**2)
}
