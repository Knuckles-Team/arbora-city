// spec: CITY-RENDER-R016
import * as THREE from 'three'
import type { catchment } from '../engine/planet/district-shore.js'
import type { makeSettlementSite } from '../engine/planet/settlement.js'

export function riverSheet(site: ReturnType<typeof makeSettlementSite>, basin: ReturnType<typeof catchment>) {
  const vertices: number[] = [], colours: number[] = [], indices: number[] = []
  const bands = [0xd3b778,0xf7dc9e,0xb5f0d9,0x46bcbc,0x1784a0,0x16577c,0x1784a0,0x46bcbc,0xb5f0d9,0xf7dc9e,0xd3b778]
  for (let j = 0; j <= 236; j++) {
    const x = j - 285, w = basin.width(x)
    const beach = Math.min(3.5, w * .4)
    const offsets = [-w-beach,-w,-w*.97,-w*.84,-w*.6,0,w*.6,w*.84,w*.97,w,w+beach]
    offsets.forEach((d,i) => {
      const k = vertices.length / 3, n = offsets.length
      vertices.push(...site.localSurfaceAt(x, basin.mid(x) + d, .13))
      const tone = new THREE.Color(bands[i]).multiplyScalar(1 + .08 * Math.sin(j * 1.4 + i))
      colours.push(tone.r, tone.g, tone.b)
      if (i && j) indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
    })
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36, side: THREE.DoubleSide })
  return { mesh: new THREE.Mesh(geometry,material), dispose() { geometry.dispose(); material.dispose() } }
}
