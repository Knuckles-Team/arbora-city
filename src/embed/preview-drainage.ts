// spec: CITY-PLANET-R016
// spec: CITY-PLANET-R017
import { reliefView } from './preview-erosion.js'
import * as THREE from 'three'
import { drainageStep, drainGlobe, type DrainageState } from '../engine/planet/drainage.js'
import type { generateStarterSystem } from '../engine/planet/starter-world.js'

export function createDrainage(world:ReturnType<typeof generateStarterSystem>) {
  const group=new THREE.Group()
  const relief=reliefView(world)
  group.add(relief.mesh)
  group.visible=false
  let state:DrainageState='idle'
  let summary=''
  const geometry=new THREE.BufferGeometry()
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  function survey() {
    const map=drainGlobe(world.elevationAt)
    const vertices:number[]=[], colours:number[]=[]
    const a=new THREE.Vector3(), b=new THREE.Vector3(), side=new THREE.Vector3()
    const blue=new THREE.Color(0x00649d), cyan=new THREE.Color(0x64fafa), gold=new THREE.Color(0xffd77e)
    const pale=new THREE.Color(0x399ede)
    function vertex(p:THREE.Vector3,c:THREE.Color) {
      vertices.push(p.x,p.y,p.z)
      colours.push(c.r,c.g,c.b)
    }
    function disk(size:number,tint:THREE.Color) {
      const basis = new THREE.Vector3(0,1,0)
      if(Math.abs(a.y)>.98) basis.set(1,0,0)
      basis.cross(a).normalize()
      const axis = new THREE.Vector3().crossVectors(a,basis)
      const point=(i:number)=>a.clone().addScaledVector(basis,size*Math.cos(i*Math.PI/5)).addScaledVector(axis,size*Math.sin(i*Math.PI/5))
      for(let i=0;i<10;i++) { vertex(a,tint); vertex(point(i),tint); vertex(point(i+1),tint) }
    }
    let outlets=0,lakes=0,largest=0
    for(let i=0;i<map.positions.length;i++) {
      const j=map.down[i], flow=map.flow[i]
      a.fromArray(map.positions[i]).multiplyScalar(1.002)
      if(map.depth[i]>12) { disk(.012,pale); lakes++ }
      if(j<0) {
        largest=Math.max(largest,flow)
        if(flow>=12) {disk(.0048,gold); outlets++}
        continue
      }
      if(flow<6) continue
      b.fromArray(map.positions[j]).multiplyScalar(1.002)
      const next=map.down[j]
      const start=a.clone().lerp(b,.5)
      const end=next<0 ? b : b.clone().lerp(new THREE.Vector3().fromArray(map.positions[next]).multiplyScalar(1.002),.5)
      const curve=new THREE.QuadraticBezierCurve3(start,b,end)
      const w=Math.min(.0034,.00046*Math.sqrt(flow))
      for(const [width,c] of [[w*1.55,blue],[w,cyan]] as const) {
        const lift = c===cyan ? 1.0024 : 1.002
        let last: THREE.Vector3[]=[]
        for(let k=0;k<=4;k++) {
          const point=curve.getPoint(k/4).normalize().multiplyScalar(lift)
          side.crossVectors(point,curve.getTangent(k/4)).normalize()
          const left=point.clone().addScaledVector(side,width)
          const right=point.clone().addScaledVector(side,-width)
          if(k) for(const v of [last[0],last[1],left,last[1],right,left]) vertex(v,c)
          last=[left,right]
        }
      }
    }
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3))
    group.add(new THREE.Mesh(geometry,material))
    summary = outlets+' major outlets · '+lakes+' lake samples · largest basin '+largest+' land samples · widths enlarged'
  }
  function toggle() {
    if(state==='idle') {
      state=drainageStep(state,'survey')
      survey()
      state=drainageStep(state,'ready')
    } else state=drainageStep(state,'toggle')
    return state==='visible'
  }
  function update(target:THREE.Vector3,scale:number) {
    const size = world.home.radiusM*scale
    relief.mesh.visible=relief.active
    group.visible=(relief.active || state==='visible') && size<6 && size>.04
    group.scale.setScalar(size)
    group.position.copy(target).multiplyScalar(-scale)
  }
  return {relief,group,toggle,update,get active(){return state==='visible'},get summary(){return relief.summary||summary},
    dispose(){ relief.dispose(); geometry.dispose(); material.dispose() }}
}
