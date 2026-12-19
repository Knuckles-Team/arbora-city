// spec: CITY-PLANET-R018
import * as THREE from 'three'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { normalView,positionViewDirection,smoothstep } from 'three/tsl'
import { inspect,type Column } from '../engine/planet/aircolumn.js'

export function shells(air:Column) {
  const group=new THREE.Group()
  const geometry=new THREE.SphereGeometry(1,128,80)
  const colours=[0x83ddff,0x477aff,0x5943ee,0x7044bf,0x43ffbd]
  const shells=[...air.bands.map(b=>b.top),air.ionBase*1.4].map((height,i)=>{
    const material=new MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
    const angle=normalView.dot(positionViewDirection).clamp(0,1)
    material.color.setHex(colours[i])
    const intensity=[.54,.32,.2,.075,.12*air.activity][i]
    material.opacityNode=smoothstep(0,.035,angle).mul(angle.oneMinus().pow(i===4?32:12)).mul(intensity)
    const layer=new THREE.Mesh(geometry,material)
    layer.scale.setScalar(1+height/air.body.radiusM)
    group.add(layer)
    return layer
  })
  return {group,dispose(){geometry.dispose();shells.forEach(m=>m.material.dispose())}}
}

export function atmosphereDesk(profiles:()=>Column[],focus:()=>void) {
  const panel=document.querySelector<HTMLElement>('#aircolumn')!
  const menu=panel.querySelector('select')!
  const graph=panel.querySelector('canvas')!
  const ctx=graph.getContext('2d')!
  let state:'open'|'closed'='closed'
  function draw(){
    const a=profiles()[menu.selectedIndex]
    const km=(m:number)=>(m/1000).toFixed(1)
    const palette=['#5baeff','#3053b2','#433f85','#211e47']
    ctx.clearRect(0,0,700,400)
    const grad=ctx.createLinearGradient(0,370,0,0)
    palette.forEach((c,i)=>grad.addColorStop(i/4,c))
    grad.addColorStop(1,'#081622')
    ctx.fillStyle=grad
    ctx.fillRect(0,0,700,400)
    ctx.font='23px system-ui'
    a.bands.forEach((b,i)=>{
      const y=380-i*86
      ctx.fillStyle='#f2faff'
      ctx.fillText(b.name,24,y-29)
      ctx.fillText(km(b.top)+' km',290,y-29)
      ctx.fillStyle='#ecffff55'
      ctx.fillRect(24,y-77,444,1)
    })
    ctx.fillStyle='#72ffcd'
    ctx.fillRect(492,59,3,150)
    ctx.fillText('Ionosphere',509,101)
    ctx.fillText(km(a.ionBase)+'–',509,140)
    ctx.fillText(km(a.ionTop)+' km',509,172)
    ctx.fillStyle='#effbff'
    ctx.fillText('Cloud deck',509,326)
    ctx.fillText(km(a.cloud)+' km',509,359)
    panel.querySelector('section')!.textContent=a.composition+'  ·  '+a.gravity.toFixed(2)+' m/s²  ·  '+Math.round(a.temp)+' K  ·  '+(a.pressure/1000).toFixed(1)+' kPa  ·  '+a.density.toFixed(2)+' kg/m³'
    panel.querySelector('article')!.textContent=a.au.toFixed(2)+' AU  ·  '+Math.round(a.flux)+' W/m²  ·  '+Math.round(a.shielding*100)+'% shielding  ·  '+a.rotation.toFixed(1)+' d stellar rotation  ·  '+Math.round(a.activity*100)+'% activity'
  }
  document.querySelector('#air-open')!.addEventListener('click',()=>{
    state=inspect(state,'open')
    menu.replaceChildren(...profiles().map(({body},i)=>new Option('Planet '+(i+1)+' · '+body.kind+(i===1?' · home':''))))
    menu.selectedIndex=1
    panel.hidden=false
    focus()
    draw()
  })
  menu.onchange=()=>{state=inspect(state,'switch');draw()}
  panel.querySelector('button')!.onclick=()=>{state=inspect(state,'close');panel.hidden=true}
}
