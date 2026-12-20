// spec: CITY-PLANET-R016
import { faceDirection, FACES, type Vec3 } from './coordinates.js'

export type DrainageState = 'idle' | 'sampling' | 'visible' | 'hidden'
export function drainageStep(state: DrainageState, event: 'survey'|'ready'|'toggle'): DrainageState {
  if (state==='idle' && event==='survey') return 'sampling'
  if (state==='sampling' && event==='ready') return 'visible'
  if (event==='toggle' && state==='visible') return 'hidden'
  if (event==='toggle' && state==='hidden') return 'visible'
  throw new Error('INVALID_DRAINAGE_EVENT')
}

// Priority flood. Weld integer cube coordinates before normalisation so a seam has one downstream edge.
export function drainGlobe(height: (p: Vec3)=>number, n=96) {
  if(!Number.isInteger(n) || n<2 || n>192) throw new Error('INVALID_DRAINAGE_EVENT')
  // spec: CITY-PLANET-R017
  const triangles:number[]=[]
  const positions: Vec3[] = []
  const nodes = new Map<number,number>()
  const adjacency: number[][] = []
  function join(a:number,b:number) {
    adjacency[a].push(b)
    adjacency[b].push(a)
  }
  FACES.forEach(([normal,u,v],face)=>{
    const row = new Int32Array(n+1)
    for(let j=0;j<=n;j++) {
      let left=-1, corner=-1
      for(let i=0;i<=n;i++) {
        let key=0
        for(let d=0;d<3;d++) key=key*(2*n+1)+n+normal[d]*n+u[d]*(2*i-n)+v[d]*(2*j-n)
        let id=nodes.get(key)
        if(id===undefined) {
          id=positions.length
          nodes.set(key,id)
          adjacency.push([])
          positions.push(faceDirection(face,i*2/n-1,j*2/n-1))
        }
        if(i) join(id,left)
        if(j) {
          join(id,row[i])
          if(i) { join(id,corner); triangles.push(id,left,corner,id,corner,row[i]) }
          if(i<n) join(id,row[i+1])
        }
        corner=row[i]
        row[i]=id
        left=id
      }
    }
  })
  const elevation=Float64Array.from(positions,height)
  const level=elevation.slice()
  const down=new Int32Array(level.length).fill(-2)
  const flow=new Uint32Array(level.length)
  const depth=new Float64Array(level.length)
  const heap:number[]=[], order:number[]=[]
  function push(id:number) {
    let k=heap.length
    while(k>0) {
      const parent=(k-1)>>1
      if(level[heap[parent]]<=level[id]) break
      heap[k]=heap[parent]
      k=parent
    }
    heap[k]=id
  }
  function pop() {
    const id=heap[0], end=heap.pop()!
    if(heap.length) {
      let i=0
      while(2*i+1<heap.length) {
        let child=2*i+1
        if(child+1<heap.length && level[heap[child+1]]<level[heap[child]]) child++
        if(level[end]<=level[heap[child]]) break
        heap[i]=heap[child]
        i=child
      }
      heap[i]=end
    }
    return id
  }
  let lowest=0
  for(let i=0;i<level.length;i++) {
    if(elevation[i]<elevation[lowest]) lowest=i
    if(elevation[i]<=0) {
      down[i]=-1
      if(adjacency[i].some(k=>elevation[k]>0)) push(i)
    } else flow[i]=1
  }
  if(!heap.length && elevation[lowest]>0) { down[lowest]=-1; push(lowest) }
  while(heap.length) {
    const id=pop()
    order.push(id)
    for(const next of adjacency[id]) {
      if(down[next]!==-2) continue
      down[next]=id
      level[next]=Math.max(level[id],elevation[next])
      depth[next]=level[next]-elevation[next]
      push(next)
    }
  }
  for(let i=order.length-1;i>=0;i--) {
    const id=order[i]
    if(down[id]>=0) flow[down[id]]+=flow[id]
  }
  const outlet=Int32Array.from(down,(_,i)=>i)
  for(const id of order) if(down[id]>=0) outlet[id]=outlet[down[id]]
  return {n,order,triangles,positions,elevation,level,down,flow,depth,outlet}
}
