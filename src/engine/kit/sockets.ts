// spec: CITY-KIT-R002
/**
 * @file sockets.ts
 * @description The named sockets a kit piece places (CITY-KIT-R002): the
 * exporter writes each empty as a glTF node with `extras.socket`, and the
 * engine reads them back in world space from the built GLB. Pure maths over
 * the glTF document — no `three`, no network.
 */

/** The socket kinds a kit piece can carry. */
export const SOCKET_KINDS = [
  'door',
  'road_in',
  'road_out',
  'stack_top',
  'stack_bottom',
  'wall_l',
  'wall_r',
  'sign',
  'seat',
  'vehicle_spawn',
  'npc_spawn',
  'furniture',
] as const

/** One of the socket kinds. */
export type SocketKind = (typeof SOCKET_KINDS)[number]

/** One socket of a kit piece, in world space; positions are in metres. */
export interface KitSocket {
  kind: SocketKind
  /** The outward direction of the socket, a unit vector. */
  dir: readonly [number, number, number]
  /** The position of the socket in world space. */
  position: readonly [number, number, number]
}

/** One glTF node of the built kit. */
interface GltfNode {
  name?: string
  matrix?: number[]
  translation?: number[]
  rotation?: number[]
  scale?: number[]
  children?: number[]
  extras?: { socket?: { kind?: unknown; dir?: unknown } }
}

/** The glTF asset the reader understands. */
interface GltfAsset {
  nodes?: GltfNode[]
  scenes?: { nodes?: number[] }[]
}

/** The name of a socket empty: `socket.<kind>.<n>`. */
const SOCKET_NAME = /^socket\.([a-z_]+)\.(\d+)$/

/** The GLB container: a 12-byte header, then length-prefixed chunks. */
function glbJson(bytes: Uint8Array): GltfAsset {
  if (bytes.byteLength < 20) throw new Error('SOCKET_GLB_MISSING: the bytes are not a GLB container')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('SOCKET_GLB_MISSING: the bytes are not a GLB container')
  let offset = 12
  while (offset + 8 <= bytes.byteLength) {
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    if (type === 0x4e4f534a) {
      // The JSON chunk is padded with spaces (glTF spec); trailing NULs are dropped too.
      const text = new TextDecoder().decode(bytes.subarray(offset + 8, offset + 8 + length)).replace(/\0+$/,'')
      return JSON.parse(text) as GltfAsset
    }
    offset += 8 + length
  }
  throw new Error('SOCKET_GLB_MISSING: the GLB holds no JSON chunk')
}

/** The local matrix of one node: its `matrix`, or translation, rotation and scale composed. */
function localMatrix(node: GltfNode): number[] {
  if (node.matrix !== undefined && node.matrix.length === 16) return node.matrix
  const t = node.translation ?? [0, 0, 0]
  const r = node.rotation ?? [0, 0, 0, 1]
  const s = node.scale ?? [1, 1, 1]
  const [x, y, z, w] = r
  // The rotation matrix of the quaternion, column-major.
  const rot = [
    1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0,
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0,
    0, 0, 0, 1,
  ]
  // T * R * S with the scale on the diagonal.
  const out = rot.slice()
  for (let col = 0; col < 3; col += 1) {
    out[col * 4] *= s[col]
    out[col * 4 + 1] *= s[col]
    out[col * 4 + 2] *= s[col]
  }
  out[12] = t[0]
  out[13] = t[1]
  out[14] = t[2]
  return out
}

/** The product of two column-major matrices. */
function multiply(a: number[], b: number[]): number[] {
  const out = new Array<number>(16).fill(0)
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0
      for (let k = 0; k < 4; k += 1) sum += a[k * 4 + row] * b[col * 4 + k]
      out[col * 4 + row] = sum
    }
  }
  return out
}

/** One point through a matrix, with the translation. */
function point(m: number[], p: readonly [number, number, number]): [number, number, number] {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ]
}

/** One direction through a matrix, without the translation, normalised. */
function direction(m: number[], d: readonly [number, number, number]): [number, number, number] {
  const out: [number, number, number] = [
    m[0] * d[0] + m[4] * d[1] + m[8] * d[2],
    m[1] * d[0] + m[5] * d[1] + m[9] * d[2],
    m[2] * d[0] + m[6] * d[1] + m[10] * d[2],
  ]
  const len = Math.hypot(out[0], out[1], out[2])
  return len === 0 ? [0, 1, 0] : [out[0] / len, out[1] / len, out[2] / len]
}

/** The socket kind of one node: from its extras, else from its name. */
function socketKind(node: GltfNode): SocketKind | undefined {
  const extra = node.extras?.socket
  if (extra !== undefined && typeof extra.kind === 'string' && (SOCKET_KINDS as readonly string[]).includes(extra.kind)) {
    return extra.kind as SocketKind
  }
  const match = typeof node.name === 'string' ? SOCKET_NAME.exec(node.name) : null
  if (match !== null && (SOCKET_KINDS as readonly string[]).includes(match[1])) return match[1] as SocketKind
  return undefined
}

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

/**
 * The sockets of one kit piece, in world space (CITY-KIT-R002): every node
 * that names a socket or carries `extras.socket`, read from the GLB bytes,
 * an ArrayBuffer of a GLB, or the glTF JSON itself.
 */
export function readSockets(gltf: Uint8Array | ArrayBuffer | GltfAsset): KitSocket[] {
  const asset: GltfAsset =
    gltf instanceof Uint8Array ? glbJson(gltf) : gltf instanceof ArrayBuffer ? glbJson(new Uint8Array(gltf)) : gltf
  const nodes = asset.nodes ?? []
  let roots: number[]
  const sceneRoots = asset.scenes?.[0]?.nodes
  if (sceneRoots !== undefined) {
    roots = sceneRoots.filter((index) => index >= 0 && index < nodes.length)
  } else {
    // No scene: every node that is no one's child is a root.
    const children = new Set<number>()
    for (const node of nodes) for (const child of node.children ?? []) children.add(child)
    roots = nodes.map((_, index) => index).filter((index) => !children.has(index))
  }
  const sockets: KitSocket[] = []
  const seen = new Set<number>()
  const walk = (index: number, world: number[]): void => {
    const node = nodes[index]
    if (node === undefined || seen.has(index)) return
    seen.add(index)
    const here = multiply(world, localMatrix(node))
    const kind = socketKind(node)
    if (kind !== undefined) {
      const wire = node.extras?.socket
      const rawDir: [number, number, number] =
        Array.isArray(wire?.dir) && wire.dir.length === 3 && wire.dir.every((value) => typeof value === 'number')
          ? [wire.dir[0] as number, wire.dir[1] as number, wire.dir[2] as number]
          : [0, 1, 0]
      sockets.push({ kind, dir: direction(here, rawDir), position: point(here, [0, 0, 0]) })
    }
    for (const child of node.children ?? []) walk(child, here)
  }
  for (const root of roots) walk(root, IDENTITY)
  return sockets
}