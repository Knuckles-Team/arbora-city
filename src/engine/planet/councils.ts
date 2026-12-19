// spec: CITY-WORLD-R127
import type { Settlement } from './settlement.js'
import type { City } from './region.js'
import { initial } from './freight.js'

export const mandates=['automatic','conservation','development'] as const
export interface Council extends ReturnType<typeof initial> {
  mandate:typeof mandates[number]
  decision:'relief'|'reserves'|'growth'
  population:number
  capacity:number
}

export function connect(home:Settlement,cities:City[]) {
  if(home.councils || !cities.length || !home.works.includes('road')) return
  home.councils=cities.map((c,i)=>({...home.freight?.markets[i]??initial(c),
    population:c.population,capacity:c.population+10,mandate:'automatic',decision:'reserves'}))
}

export function govern(town:Council):Council {
  const {population,capacity,credits,mandate}=town
  const food=Math.max(0,Math.min(240,town.food+town.balance-Math.floor(population/500)))
  const decision=food<32?'relief':credits<30 || mandate==='conservation' ||
    (mandate==='automatic' && food<60)?'reserves':'growth'
  const income=2+Math.floor(population/150)
  const investment=decision==='growth' && population+3>=capacity
  const relief=decision==='relief'?Math.min(6,Math.floor(credits/2)):0
  return {...town,decision,capacity:capacity+(investment?12:0),
    population:Math.max(1,Math.min(capacity,population+(food===0?-2:decision==='growth'?3:0))),
    credits:credits+income-2*relief-(investment?24:0),
    food:food+relief-(decision==='growth'?2:0)}
}

export function reconcile(home:Settlement,advance=false):Settlement {
  if(!home.councils) return home
  const councils=home.councils.map((town,i)=>{
    const account={...town,...home.freight?.markets[i]}
    return advance?govern(account):account
  })
  if(!home.freight) return {...home,councils}
  const markets=councils.map(({id,food,credits,balance})=>({id,food,credits,balance}))
  return {...home,councils,freight:{...home.freight,markets}}
}

export function restoreCouncils(home:Settlement,cities:City[],raw:Council[]) {
  if(!Array.isArray(raw)||raw.length!==cities.length) throw Error('INVALID_COUNCILS')
  home.councils=cities.map((city,i)=>{
    const t=raw[i], m=home.freight?.markets[i]
    if(t?.id!==city.id || t.balance!==initial(city).balance || !mandates.includes(t.mandate) ||
      !['relief','reserves','growth'].includes(t.decision) ||
      ![t.food,t.credits,t.capacity,t.population].every(n=>Number.isSafeInteger(n)&&n>=0) ||
      t.food>252 || !t.population || t.population>t.capacity ||
      (m && (m.food!==t.food || m.credits!==t.credits))) throw Error('INVALID_COUNCILS')
    return t
  })
}
