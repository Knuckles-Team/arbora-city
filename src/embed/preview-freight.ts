// spec: CITY-WORLD-R126
import * as THREE from 'three'
import type { City } from '../engine/planet/region.js'
import type { Settlement, makeSettlementSite } from '../engine/planet/settlement.js'
// spec: CITY-WORLD-R128
import { manifests,inventory } from './preview-goods.js'
import { loads,starter,type Good } from '../engine/planet/goods.js'
import { quote } from '../engine/planet/freight.js'

export function freightMarker(site: ReturnType<typeof makeSettlementSite>) {
  const group=new THREE.Group()
  const gold=new THREE.MeshBasicMaterial({color:0xffbb37})
  const white=new THREE.MeshStandardMaterial({color:0xe5f6ff})
  const rubber=new THREE.MeshStandardMaterial({color:0x142f3d})
  const cube=new THREE.BoxGeometry()
  const marker=new THREE.ConeGeometry(14,34,6)
  const ring=new THREE.TorusGeometry(20,2.5,6,32)
  const truck=new THREE.Group()
  function part(x:number,y:number,w:number,h:number,d:number,material:THREE.Material) {
    const mesh=new THREE.Mesh(cube,material)
    mesh.position.set(x,y,0)
    mesh.scale.set(w,h,d)
    truck.add(mesh)
  }
  part(-1,2,6,2.6,2.7,white)
  part(3,1.7,2,2.1,2.7,gold)
  for (const x of [-3,0,3]) part(x,.5,1,1,2.9,rubber)
  const pointer=new THREE.Mesh(marker,gold)
  pointer.rotation.z=Math.PI
  pointer.position.y=27
  const halo=new THREE.Mesh(ring,gold)
  halo.rotation.x=Math.PI/2
  halo.position.y=1
  truck.add(halo,pointer)
  const line=new THREE.InstancedMesh(cube,gold,96)
  line.frustumCulled=false
  group.add(truck,line)
  group.visible=false
  function update(home:Settlement, cities:City[]) {
    const f=home.freight
    const city=cities.find(c=>c.id===f?.partner)
    group.visible=false
    if(!city || !f || f.phase==='delivered') return
    group.visible=true
    const progress=(home.economy.day-f.sent)/f.days
    const cursor=(f.direction==='import'?1-progress:progress)*city.length
    let distance=0, index=0
    for(let i=1;i<city.route.length;i++) {
      const [x,z]=city.route[i-1], [u,v]=city.route[i]
      const d=Math.hypot(u-x,v-z), angle=-Math.atan2(v-z,u-x)
      const n=Math.ceil(d/9)
      for(let k=0;k<n;k++) {
        const t=(k+.5)/n
        const p=site.localSurfaceAt(x+(u-x)*t,z+(v-z)*t,.65)
        line.setMatrixAt(index++,new THREE.Matrix4().makeRotationY(angle).scale(new THREE.Vector3(.82*d/n,.15,2.4)).setPosition(...p))
      }
      if(cursor>=distance && cursor<=distance+d+.00001) {
        const t=(cursor-distance)/d
        truck.position.set(...site.localSurfaceAt(x+(u-x)*t,z+(v-z)*t,.25))
        truck.rotation.y=angle+(f.direction==='import'?Math.PI:0)
      }
      distance+=d
    }
    line.count=index
    line.instanceMatrix.needsUpdate=true
  }
  return {group,update,dispose(){
    line.dispose(); gold.dispose(); white.dispose(); rubber.dispose(); cube.dispose(); marker.dispose(); ring.dispose()
  }}
}

export function freightPanel(send:(id:string,side:'import'|'export',good:Good)=>void, advance:()=>void, overview:()=>void, redraw:()=>void) {
  const panel=document.querySelector<HTMLElement>('#freight')!
  const open=document.querySelector<HTMLButtonElement>('#freight-open')!
  const menu=document.querySelector<HTMLSelectElement>('#partner')!
  const buy=document.querySelector<HTMLButtonElement>('#import-food')!
  const sell=document.querySelector<HTMLButtonElement>('#export-food')!
  const day=document.querySelector<HTMLButtonElement>('#freight-day')!
  const report=document.querySelector<HTMLElement>('#freight-report')!
  const note=document.querySelector<HTMLElement>('#stock')!
  const terms=document.querySelector<HTMLElement>('#terms')!
  const bar=document.querySelector<HTMLProgressElement>('#progress')!
  let home:Settlement|undefined
  let cities:City[]=[]
  const manifest=manifests(refresh)
  function refresh() {
    if(!home) return
    const city=cities.find(c=>c.id===menu.value)
    if(!city) return
    const f=home.freight
    manifest.lock(f && f.phase!=='delivered'?f.good:undefined)
    const good=manifest.selected,cargo=loads[good]
    const inbound=quote(home,city,'import',good), outbound=quote(home,city,'export',good)
    const m=inbound.market
    const active=f && f.phase!=='delivered'
    const economy=home.economy
    note.textContent=city.industry+' · '+m.food+' food · '+inventory(m.stores).slice(3)
    terms.textContent=Math.round(city.length)+' m · '+inbound.days+' days · '+inbound.cost+' credits haulage'
    buy.textContent='Import '+cargo+' · −'+(inbound.payment+inbound.cost)
    sell.textContent='Export '+cargo+' · +'+(outbound.payment-outbound.cost)
    buy.disabled=!inbound.available
    sell.disabled=!outbound.available
    menu.disabled=Boolean(active)
    buy.parentElement!.hidden=Boolean(active)
    day.disabled=home.council==='governor'
    bar.hidden=!active
    bar.value=f?Math.min(1,(economy.day-f.sent)/f.days):0
    const partner=cities.find(c=>c.id===f?.partner)
    const label=f?.phase==='delivered'?'Delivered':f?.phase==='loaded'?'Loaded':'In transit'
    const reason = home.council==='governor' ? 'Pause the governor to dispatch.' :
      !inbound.available && !outbound.available ? 'Check stock and keep 60 credits in reserve.' : 'Prices include haulage. One truck is available.'
    report.textContent=f && partner ? label+' · '+loads[f.good]+' '+f.good+' '+(f.direction==='import'?'from ':'to ')+partner.name+
      ' · '+f.price+' credits each · '+(active?'due ':'')+'day '+(f.sent+f.days) : reason
    document.querySelector('#ledger')!.textContent='Day '+economy.day+' · '+economy.food+' food · '+economy.treasury+' credits'+inventory(home.stores??starter)
  }
  open.onclick=()=>{panel.hidden=false; overview(); refresh()}
  document.querySelector('#close-freight')!.addEventListener('click',()=>{panel.hidden=true; redraw()})
  menu.onchange=refresh
  buy.onclick=()=>send(menu.value,'import',manifest.selected)
  sell.onclick=()=>send(menu.value,'export',manifest.selected)
  day.onclick=advance
  return (record:Settlement|undefined,network:City[])=>{
    home=record
    cities=network
    open.hidden=!cities.length
    if(!home || open.hidden) { panel.hidden=true; return }
    const current=home.freight && home.freight.phase!=='delivered'?home.freight.partner:menu.value
    menu.replaceChildren(...cities.map(c=>new Option(c.name,c.id)))
    if(cities.some(c=>c.id===current)) menu.value=current
    refresh()
  }
}
