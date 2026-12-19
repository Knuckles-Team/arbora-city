// spec: CITY-WORLD-R126
// spec: CITY-WORLD-R127
import { reconcile } from './councils.js'
import type { City } from './region.js'
import type { Settlement } from './settlement.js'
import { cashReserve } from './settlement-economy.js'

type Direction = 'import' | 'export'
type Phase = 'idle'|'loaded'|'transit'|'delivered'
interface Market { id:string; food:number; credits:number; balance:number }
export interface Freight {
  phase: Exclude<Phase,'idle'>
  partner:string
  direction:Direction
  price:number
  sent:number
  days:number
  markets:Market[]
}
export const cargo = 12
function refuse():never { throw new Error('INVALID_FREIGHT_EVENT') }
export function freightStep(phase:Phase,event:'dispatch'|'travel'|'arrive'):Freight['phase'] {
  if(event==='dispatch' && (phase==='idle'||phase==='delivered')) return 'loaded'
  if(event==='travel' && (phase==='loaded'||phase==='transit')) return 'transit'
  if(event==='arrive' && phase==='transit') return 'delivered'
  return refuse()
}

export function initial(city:City):Market {
  const balance = {grain:6,trade:1,manufacturing:-3,research:-2}[city.industry]
  return {id:city.id,food:balance>0?110:36, credits:city.population, balance}
}
export function quote(home:Settlement,city:City,direction:Direction) {
  const market=(home.councils??home.freight?.markets)?.find(m=>m.id===city.id) ?? initial(city)
  const price=Math.max(1,Math.min(8,4+Math.floor((72-market.food)/35)-Math.sign(market.balance)+(direction==='import'?1:0)))
  const cost=Math.ceil(city.length/100), days=Math.max(2,Math.ceil(city.length/170))
  const payment=price*cargo
  const available=home.works.includes('road') && home.council==='manual' &&
    (!home.freight || home.freight.phase==='delivered') &&
    home.economy.treasury-cost-(direction==='import'?payment:0)>=cashReserve &&
    (direction==='import'?market.food>=cargo:home.economy.food>=cargo && market.credits>=payment)
  return {market,price,payment,cost,days,available}
}

export function dispatch(home:Settlement,cities:City[],id:string,direction:Direction):Settlement {
  const city=cities.find(c=>c.id===id)
  if(!city || (direction!=='import' && direction!=='export')) return refuse()
  const offer=quote(home,city,direction)
  if(!offer.available) return refuse()
  const phase=freightStep(home.freight?.phase??'idle','dispatch')
  const inbound=direction==='import'
  const markets=(home.freight?.markets??cities.map((c,i)=>{const {food,credits}=home.councils?.[i]??initial(c); return {...initial(c),food,credits}})).map(m=>m.id!==id?m:
    {...m,food:m.food-(inbound?cargo:0),credits:m.credits-(inbound?0:offer.payment)})
  return reconcile({...home,freight:{phase,direction,partner:id,price:offer.price,days:offer.days,sent:home.economy.day,markets},
    economy:{...home.economy,food:home.economy.food-(inbound?0:cargo),
      treasury:home.economy.treasury-offer.cost-(inbound?offer.payment:0)}})
}

// One settlement day. Debit both parties at loading, release escrow only on the arrival edge.
export function settleDay(home:Settlement):Settlement {
  const f=home.freight
  if(!f) return home
  const arriving=f.phase!=='delivered' && home.economy.day+1>=f.sent+f.days
  const phase=f.phase==='delivered'?f.phase:freightStep(f.phase,arriving?'arrive':'travel')
  const inbound=f.direction==='import'
  const payment=f.price*cargo
  const markets=f.markets.map(m=>{
    const receiver=arriving && m.id===f.partner
    return {...m,food:Math.min(240,Math.max(0,m.food+(home.councils?0:m.balance)))+(receiver&&!inbound?cargo:0),
      credits:m.credits+(receiver&&inbound?payment:0)}
  })
  return {...home,freight:{...f,phase,markets},economy:arriving?{...home.economy,
    treasury:home.economy.treasury+(inbound?0:payment),food:home.economy.food+(inbound?cargo:0)}:home.economy}
}

export function readFreight(raw:unknown,cities:City[],day:number):Freight {
  const f=raw as Freight
  const city=cities.find(c=>c.id===f?.partner)
  if(!city || !Number.isSafeInteger(f.sent) || f.sent<0 || f.sent>day ||
    !Number.isInteger(f.price) || f.price<1 || f.price>8 || !['import','export'].includes(f.direction) ||
    f.days!==Math.max(2,Math.ceil(city.length/170)) ||
    f.phase!==(day===f.sent?'loaded':day<f.sent+f.days?'transit':'delivered') ||
    !Array.isArray(f.markets) || f.markets.length!==cities.length) return refuse()
  for(const [i,c] of cities.entries()) {
    const m=f.markets[i]
    if(m?.id!==c.id || m.balance!==initial(c).balance || !Number.isSafeInteger(m.food) ||
      m.food<0 || m.food>252 || !Number.isSafeInteger(m.credits) || m.credits<0) return refuse()
  }
  return f
}
