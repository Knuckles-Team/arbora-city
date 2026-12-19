// spec: CITY-PLANET-R017
import * as THREE from 'three'
import { erode,reliefStep,type Relief } from '../engine/planet/erosion.js'
import { drainGlobe } from '../engine/planet/drainage.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

export function reliefView(world:ReturnType<typeof generateStarterSystem>) {
  const geometry=new THREE.BufferGeometry()
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  const mesh=new THREE.Mesh(geometry,mat)
  let state:Relief='baseline',epoch=0
  let map:ReturnType<typeof drainGlobe>|undefined
  let original:Float64Array|undefined
  let summary=''
  function run(){
    state=reliefStep(state,'run')
    map??=drainGlobe(world.elevationAt)
    original??=map.elevation
    const result=erode(map,world.home.radiusM)
    map=result.next
    const vertices:number[]=[],colors:number[]=[]
    const c=new THREE.Color(),ocean=new THREE.Color(0x092b51),shelf=new THREE.Color(0x258391)
    const land=new THREE.Color(0x237366),rock=new THREE.Color(0xeee6c2)
    const incision=new THREE.Color(0x4beaff),fill=new THREE.Color(0xffa132)
    let deepest=0
    for(const [i,p] of map.positions.entries()){
      const h=map.elevation[i],change=h-original[i]
      deepest=Math.max(deepest,-change)
      const radius=1.004+Math.max(0,h)*.000009
      vertices.push(p[0]*radius,p[1]*radius,p[2]*radius)
      if(h<=0) c.copy(shelf).lerp(ocean,Math.min(1,-h/1400))
      else c.copy(land).lerp(rock,Math.min(1,h/2500)).lerp(change>0?fill:incision,Math.min(1,Math.abs(change)/55))
      colors.push(c.r,c.g,c.b)
    }
    geometry.dispose()
    geometry.setIndex(map.triangles)
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    geometry.computeBoundingSphere()
    summary='Epoch '+(++epoch)+' · cyan incision up to '+deepest.toFixed(1)+' m · amber deposition '+(result.deposited/1e9).toFixed(1)+' km³ · relief exaggerated'
    state=reliefStep(state,'finish')
  }
  function reset(){
    state=reliefStep(state,'reset')
    epoch=0; map=undefined; original=undefined; summary=''
  }
  return {mesh,run,reset,get active(){return state==='evolved'},get summary(){return summary},
    dispose(){geometry.dispose();mat.dispose()}}
}
