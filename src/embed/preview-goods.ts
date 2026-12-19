// spec: CITY-WORLD-R128
import { loads,type Good,type Stores } from '../engine/planet/goods.js'
export function manifests(refresh:()=>void) {
  const menu=document.querySelector<HTMLSelectElement>('#commodity')!
  menu.replaceChildren(...Object.entries(loads).map(([name,n])=>new Option(name+'  ·  '+n+' units',name)))
  menu.onchange=refresh
  return {get selected(){return menu.value as Good},lock(good?:Good){
    menu.disabled=!!good
    if(good) menu.value=good
  }}
}
export function inventory(s:Stores) {return ' · '+s.timber+' timber · '+s.machinery+' machinery'}
