// spec: CITY-WORLD-R125
import * as THREE from 'three'
import type { City } from '../engine/planet/region.js'
import type { makeSettlementSite } from '../engine/planet/settlement.js'

export function drawRegion(cities: City[], site: ReturnType<typeof makeSettlementSite>) {
  const group = new THREE.Group()
  const cube = new THREE.BoxGeometry()
  const matte = new THREE.MeshStandardMaterial({roughness:.85})
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,128,128)
  ctx.fillStyle='#445e73'
  for(let i=0;i<8;i++) for(let j=0;j<6;j++) ctx.fillRect(4+i*16,5+j*21,11,11)
  const windows = new THREE.CanvasTexture(canvas)
  windows.colorSpace = THREE.SRGBColorSpace
  const facade = new THREE.MeshStandardMaterial({map:windows})
  type Part = {pose: THREE.Matrix4; colour: number}
  const parts: Part[] = [], buildings: Part[] = []
  function box(x:number,z:number,y:number,w:number,h:number,d:number,colour:number,angle=0,wall=false) {
    const pose = new THREE.Matrix4().makeRotationY(angle).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z)
    const list = wall ? buildings : parts
    list.push({pose,colour})
  }
  function street(x:number,z:number,u:number,v:number,wide:boolean) {
    const length = Math.hypot(u-x,v-z)
    const n = Math.ceil(length/10)
    const angle = -Math.atan2(v-z,u-x)
    for(let i=0;i<n;i++) {
      const t = (i+.5)/n
      const a=x+(u-x)*t,b=z+(v-z)*t
      if(site.elevationAt(a,b)<=0) continue
      const y = site.localSurfaceAt(a,b)[1]
      box(a,b,y+.05,length/n+.6,.26,wide?12:6,0x43505a,angle)
      if(wide) box(a,b,y+.19,length/n*.73,.09,.41,0xf6cf76,angle)
    }
  }
  const trees: THREE.Matrix4[] = []
  function tree(x:number,z:number) {
    if (site.elevationAt(x,z)<=0) return
    const y = site.localSurfaceAt(x,z)[1]
    trees.push(new THREE.Matrix4().makeScale(3,5,3).setPosition(x,y+3,z))
  }
  for(const city of cities) {
    const [cx,cz] = city.center
    const {route} = city
    for(let i=1;i<route.length;i++) street(...route[i-1],...route[i],true)
    for(let j=-3;j<=3;j++) {
      const outer = Math.abs(j)===3
      const span = outer && city.industry!=='manufacturing' ? 80 : 120
      street(cx-span,cz+j*40,cx+span,cz+j*40,j===0)
      street(cx+j*40,cz-span,cx+j*40,cz+span,j===0)
    }
    for(let i=-7;i<=7;i++) for(const sign of [-1,1]) {
      if (Math.abs(i)<1) continue
      const x = cx+sign*(135+Math.abs(i)%4*4), z = cz+i*17
      tree(x,z)
      tree(cx+i*17,cz+sign*134)
      if (city.industry==='grain' && Math.abs(i)>1) {
        const field = cx+i*17
        const row = cz+sign*175
        if(site.elevationAt(field,row)>0) box(field,row,site.localSurfaceAt(field,row)[1],16,.5,60,i%3 ? 0xa49b45 : 0x7d9946)
      }
    }
    const accent = {grain:0xc25637,trade:0x39878d,manufacturing:0xcb8c3e,research:0x397196}[city.industry]
    for(const {x,z,height:h,park} of city.blocks) {
      const y = site.localSurfaceAt(x,z)[1]
      box(x,z,y,17,.35,17,park?0x639457:0xbdb29e)
      if(park) {
        for(const s of [-4,4]) { tree(x+s,z+s); tree(x-s,z+s) }
        continue
      }
      const width = h>27 ? 13 : 10 + Math.floor(h)%4
      box(x,z,y+h/2,width,h,width,h>27?0x94bfd6:0xf4ddba,0,true)
      if(h>14) box(x+2,z-2,y+.22,15,.1,15,0x747878)
      box(x,z,y+h,width+.5,1.1,width+.5,h<12 && Math.floor(h)%2 ? 0xcac1a7 : accent)
      if(h>25) box(x,z,y+h+2,8,4,8,0xe6decf)
    }
  }
  const crown = new THREE.IcosahedronGeometry(1)
  const canopy = new THREE.InstancedMesh(crown,matte,trees.length)
  trees.forEach((pose,i)=>{ canopy.setMatrixAt(i,pose); canopy.setColorAt(i,new THREE.Color(i%2 ? 0x477945 : 0x346447)) })
  group.add(canopy)
  for(const list of [parts,buildings]) {
    const mesh = new THREE.InstancedMesh(cube,list===parts?matte:facade,list.length)
    list.forEach(({pose,colour},i)=>{ mesh.setMatrixAt(i,pose); mesh.setColorAt(i,new THREE.Color(colour)) })
    group.add(mesh)
  }
  return {group, dispose() {
    for(const c of group.children) if(c instanceof THREE.InstancedMesh) c.dispose()
    crown.dispose(); cube.dispose(); matte.dispose(); facade.dispose(); windows.dispose()
  }}
}
