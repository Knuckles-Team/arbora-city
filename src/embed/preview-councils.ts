// spec: CITY-WORLD-R127
import { mandates, connect } from '../engine/planet/councils.js'
import type { Settlement } from '../engine/planet/settlement.js'
import type { City } from '../engine/planet/region.js'

export function councilPanel(step:()=>void,save:(s:Settlement)=>boolean) {
  const panel=document.querySelector<HTMLElement>('#councils')!
  const open=document.querySelector<HTMLButtonElement>('#towns')!
  const day=document.querySelector<HTMLButtonElement>('#town-day')!
  open.onclick=()=>{panel.hidden=false}
  panel.querySelector('button')!.onclick=()=>{panel.hidden=true}
  day.onclick=step
  return (home:Settlement|undefined,cities:City[])=>{
    open.hidden=!home || !cities.length
    if(!home || open.hidden) { panel.hidden=true; return }
    connect(home,cities)
    day.disabled=home.council!=='manual'
    day.textContent='Day '+home.economy.day+'  ·  Advance day'
    panel.querySelector('section')!.replaceChildren(...(home.councils??[]).map((t,i)=>{
      const row=document.createElement('article')
      const menu=document.createElement('select')
      menu.setAttribute('aria-label',cities[i].name+' mandate')
      menu.append(...mandates.map(m=>new Option(m,m)))
      menu.value=t.mandate
      menu.onchange=()=>{t.mandate=mandates[menu.selectedIndex]; save(home)}
      const title=document.createElement('b')
      title.textContent=cities[i].name+'  ·  '+t.decision
      row.append(menu,title,document.createElement('br'),t.population+'/'+t.capacity+' residents · '+t.food+' food · '+t.credits+' cr')
      return row
    }))
  }
}
