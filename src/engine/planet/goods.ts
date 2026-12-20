// spec: CITY-WORLD-R128
import type { Settlement } from './settlement.js'
export const loads={food:12,timber:8,machinery:4}
export type Good=keyof typeof loads
export interface Stores {timber:number;machinery:number}
export const starter={timber:16,machinery:0}
export function depot(balance:number):Stores {
  return {timber:balance>0?52:18,machinery:balance===-3?35:8}
}
export function readStores(stores:Stores) {
  if(!stores || ![stores.timber,stores.machinery].every(x=>Number.isSafeInteger(x)&&x>=0 && x<=1000000))
    throw Error('INVALID_GOODS_EVENT')
  return {timber:stores.timber,machinery:stores.machinery}
}
export function transfer(s:Stores,good:Good,sign:number) {
  if(good==='food') return s
  return readStores({...s,[good]:s[good]+sign*loads[good]})
}
export function produce(s:Stores,harvest:number,shops:number,demand:number) {
  const supply=s.timber+harvest
  const built=Math.min(shops,Math.floor(supply/3),Math.max(0,128-s.machinery))
  return {timber:Math.min(256,supply-3*built),machinery:Math.max(0,s.machinery+built-demand)}
}
export function industry(home:Settlement):Settlement {
  const builds=home.economy.builds
  const stores=produce(home.stores??starter,builds.filter(b=>b==='farm').length*2,
    builds.filter(b=>b==='workshop').length,0)
  return {...home,stores}
}
