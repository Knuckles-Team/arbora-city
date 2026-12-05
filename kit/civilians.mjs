/**
 * The civilian character pack (CITY-WORLD-R049): twelve low-poly people over one shared skeleton, built headless.
 *
 * `kit/civilians.json` declares the variants (palette swatches for skin, shirt, pants and hair; a build and an attire);
 * `buildCivilians` turns each into one skinned GLB with the shared clip set (Idle, Walk, Sit, Talk, Interact) and writes
 * `characters/civilian-NNN.glb` plus `characters/civilian-manifest.json` into the kit. Colours come from the style
 * palette, so the pack uses the same swatches as every other family. The output is a pure function of the roster, the
 * palette and this script, so two builds give the same bytes (CITY-KIT-R008).
 */
// spec: CITY-WORLD-R049
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Document, NodeIO } from '@gltf-transform/core'

const HERE = dirname(fileURLToPath(import.meta.url))

/** Body proportions by build: [width scale, height scale]. */
const BUILDS = { slim: [0.86, 1.04], average: [1, 1], broad: [1.2, 0.97] }

/** The skeleton: bone -> [parent, offset from the parent joint in metres at average build]. */
const BONES = {
  hips: [null, [0, 0.9, 0]],
  spine: ['hips', [0, 0.06, 0]],
  head: ['spine', [0, 0.56, 0]],
  armL: ['spine', [0.2, 0.5, 0]],
  armR: ['spine', [-0.2, 0.5, 0]],
  legL: ['hips', [0.09, 0, 0]],
  legR: ['hips', [-0.09, 0, 0]],
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex')

const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const colour = (hex) => [1, 3, 5].map((i) => srgbToLinear(parseInt(hex.slice(i, i + 2), 16) / 255)).concat(1)

/** A quaternion for a rotation of `a` radians about the x axis. */
const qx = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)]
/** A quaternion for a rotation of `a` radians about the z axis. */
const qz = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)]

/** The shared clip set: per clip a duration and, per bone, `rotation` or `translation` keys as `[time, value]`. */
function clipTable() {
  const walk = (phase, amp) => [0, 0.25, 0.5, 0.75, 1].map((t) => [t, qx(amp * Math.sin((t + phase) * 2 * Math.PI))])
  return {
    Idle: {
      spine: { rotation: [[0, qx(0)], [1, qx(0.03)], [2, qx(0)]] },
      head: { rotation: [[0, qx(0)], [1, qx(-0.03)], [2, qx(0)]] },
      armL: { rotation: [[0, qz(-0.05)], [2, qz(-0.05)]] },
      armR: { rotation: [[0, qz(0.05)], [2, qz(0.05)]] },
    },
    Walk: {
      hips: { translation: [[0, [0, 0, 0]], [0.25, [0, 0.03, 0]], [0.5, [0, 0, 0]], [0.75, [0, 0.03, 0]], [1, [0, 0, 0]]] },
      legL: { rotation: walk(0, 0.55) },
      legR: { rotation: walk(0.5, 0.55) },
      armL: { rotation: walk(0.5, 0.45) },
      armR: { rotation: walk(0, 0.45) },
    },
    Sit: {
      hips: { translation: [[0, [0, 0, 0]], [1, [0, -0.42, -0.1]]] },
      legL: { rotation: [[0, qx(0)], [1, qx(-1.5)]] },
      legR: { rotation: [[0, qx(0)], [1, qx(-1.5)]] },
      armL: { rotation: [[0, qx(0)], [1, qx(-0.6)]] },
      armR: { rotation: [[0, qx(0)], [1, qx(-0.6)]] },
    },
    Talk: {
      head: { rotation: [[0, qx(0)], [0.5, qx(0.08)], [1, qx(0)], [1.5, qx(0.08)], [2, qx(0)]] },
      armR: { rotation: [[0, qx(-0.9)], [0.5, qx(-1.2)], [1, qx(-0.9)], [1.5, qx(-1.2)], [2, qx(-0.9)]] },
      armL: { rotation: [[0, qz(-0.05)], [2, qz(-0.05)]] },
    },
    Interact: {
      spine: { rotation: [[0, qx(0)], [0.5, qx(0.18)], [1, qx(0.18)], [1.5, qx(0)]] },
      armR: { rotation: [[0, qx(0)], [0.5, qx(-1.45)], [1, qx(-1.45)], [1.5, qx(0)]] },
      armL: { rotation: [[0, qz(-0.05)], [1.5, qz(-0.05)]] },
    },
  }
}

/** One box as flat-shaded vertex data around `centre` with edge lengths `size`. */
function boxData(centre, size) {
  const [cx, cy, cz] = centre
  const [hx, hy, hz] = size.map((s) => s / 2)
  const faces = [
    [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]],
    [[-1, 0, 0], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]]],
    [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]]],
    [[0, -1, 0], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]]],
    [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
    [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]],
  ]
  const positions = []
  const normals = []
  const indices = []
  for (const [n, corners] of faces) {
    const base = positions.length / 3
    for (const [x, y, z] of corners) {
      positions.push(cx + x * hx, cy + y * hy, cz + z * hz)
      normals.push(...n)
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  return { positions, normals, indices }
}

/** The parts of one variant: `[bone, centre in bind space relative to the bone joint, size, material key]`. */
function partsOf(v, w, h) {
  const long = v.attire === 'coat' || v.attire === 'coat-long'
  const thighMat = v.attire === 'skirt' ? 'skin' : 'pants'
  const shinMat = v.attire === 'trousers' || long ? 'pants' : 'skin'
  const parts = [
    ['hips', [0, 0.03 * h, 0], [0.32 * w, 0.14 * h, 0.2 * w], 'pants'],
    ['spine', [0, 0.27 * h, 0], [0.34 * w, 0.52 * h, 0.2 * w], 'shirt'],
    ['head', [0, 0.12 * h, 0], [0.18, 0.22, 0.2], 'skin'],
    ['head', [0, 0.215 * h, -0.01], [0.2, 0.08, 0.22], 'hair'],
  ]
  if (v.attire === 'skirt') parts.push(['hips', [0, -0.14 * h, 0], [0.38 * w, 0.28 * h, 0.26 * w], 'pants'])
  if (long) parts.push(['spine', [0, -0.02 * h, 0], [0.38 * w, 0.4 * h, 0.24 * w], 'shirt'])
  for (const side of ['armL', 'armR']) {
    parts.push([side, [0, -0.15 * h, 0], [0.09 * w, 0.3 * h, 0.1 * w], 'shirt'])
    parts.push([side, [0, -0.42 * h, 0], [0.08 * w, 0.26 * h, 0.09 * w], long ? 'shirt' : 'skin'])
  }
  for (const side of ['legL', 'legR']) {
    parts.push([side, [0, -0.2 * h, 0], [0.14 * w, 0.4 * h, 0.16 * w], thighMat])
    parts.push([side, [0, -0.62 * h, 0], [0.12 * w, 0.44 * h, 0.14 * w], shinMat])
    parts.push([side, [0, -0.87 * h, 0.04], [0.14 * w, 0.06 * h, 0.26], 'shoes'])
  }
  return parts
}

/**
 * Build one variant as GLB bytes. `palette` maps a swatch id to its sRGB hex; `provenance` is written to `asset.extras`.
 */
export async function buildCivilianGlb(variant, palette, provenance) {
  const [w, h] = BUILDS[variant.build]
  const swatch = (id) => {
    if (!palette[id]) throw new Error(`CIVILIAN_SWATCH_UNKNOWN: ${variant.id} names ${id}`)
    return colour(palette[id])
  }
  const doc = new Document()
  doc.getRoot().getAsset().generator = 'arbora-city kit civilians'
  doc.getRoot().getAsset().extras = { arboraCity: provenance }
  const buffer = doc.createBuffer()
  const scene = doc.createScene('city')
  const nodes = {}
  const world = {}
  for (const [name, [parent, off]] of Object.entries(BONES)) {
    const offset = [off[0] * w, off[1] * h, off[2]]
    nodes[name] = doc.createNode(name).setTranslation(offset)
    world[name] = parent ? world[parent].map((c, i) => c + offset[i]) : offset
    if (parent) nodes[parent].addChild(nodes[name])
  }
  scene.addChild(nodes.hips)
  const mats = {
    skin: doc.createMaterial('skin').setBaseColorFactor(swatch(variant.skin)),
    shirt: doc.createMaterial('shirt').setBaseColorFactor(swatch(variant.shirt)),
    pants: doc.createMaterial('pants').setBaseColorFactor(swatch(variant.pants)),
    hair: doc.createMaterial('hair').setBaseColorFactor(swatch(variant.hair)),
    shoes: doc.createMaterial('shoes').setBaseColorFactor(swatch('charcoal')),
  }
  for (const m of Object.values(mats)) m.setMetallicFactor(0).setRoughnessFactor(0.85)
  const boneNames = Object.keys(BONES)
  const joints = boneNames.map((n) => nodes[n])
  const ibm = new Float32Array(boneNames.length * 16)
  boneNames.forEach((n, i) => {
    ibm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -world[n][0], -world[n][1], -world[n][2], 1], i * 16)
  })
  const skin = doc
    .createSkin(variant.id)
    .setInverseBindMatrices(doc.createAccessor('ibm', buffer).setType('MAT4').setArray(ibm))
  for (const j of joints) skin.addJoint(j)
  const mesh = doc.createMesh(variant.id)
  for (const key of Object.keys(mats)) {
    const positions = []
    const normals = []
    const jointIdx = []
    const indices = []
    for (const [bone, centre, size, matKey] of partsOf(variant, w, h)) {
      if (matKey !== key) continue
      const box = boxData(centre, size)
      const base = positions.length / 3
      const j = boneNames.indexOf(bone)
      for (let i = 0; i < box.positions.length; i += 3) {
        positions.push(box.positions[i] + world[bone][0], box.positions[i + 1] + world[bone][1], box.positions[i + 2] + world[bone][2])
        jointIdx.push(j, 0, 0, 0)
      }
      normals.push(...box.normals)
      for (const ix of box.indices) indices.push(base + ix)
    }
    if (positions.length === 0) continue
    const count = positions.length / 3
    const weights = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) weights[i * 4] = 1
    const prim = doc
      .createPrimitive()
      .setMaterial(mats[key])
      .setIndices(doc.createAccessor(`${key}-idx`, buffer).setType('SCALAR').setArray(new Uint16Array(indices)))
      .setAttribute('POSITION', doc.createAccessor(`${key}-pos`, buffer).setType('VEC3').setArray(new Float32Array(positions)))
      .setAttribute('NORMAL', doc.createAccessor(`${key}-nrm`, buffer).setType('VEC3').setArray(new Float32Array(normals)))
      .setAttribute('JOINTS_0', doc.createAccessor(`${key}-jnt`, buffer).setType('VEC4').setArray(new Uint8Array(jointIdx)))
      .setAttribute('WEIGHTS_0', doc.createAccessor(`${key}-wgt`, buffer).setType('VEC4').setArray(weights))
    mesh.addPrimitive(prim)
  }
  scene.addChild(doc.createNode(`${variant.id}.mesh`).setMesh(mesh).setSkin(skin))
  for (const [clip, bones] of Object.entries(clipTable())) {
    const anim = doc.createAnimation(clip)
    for (const [bone, channels] of Object.entries(bones)) {
      for (const [path, keys] of Object.entries(channels)) {
        const base = path === 'translation' ? nodes[bone].getTranslation() : null
        const input = doc.createAccessor(`${clip}.${bone}.t`, buffer).setType('SCALAR').setArray(new Float32Array(keys.map((k) => k[0])))
        const out = keys.flatMap((k) => (base ? k[1].map((c, i) => c + base[i]) : k[1]))
        const output = doc
          .createAccessor(`${clip}.${bone}.${path}`, buffer)
          .setType(path === 'rotation' ? 'VEC4' : 'VEC3')
          .setArray(new Float32Array(out))
        const sampler = doc.createAnimationSampler().setInput(input).setOutput(output).setInterpolation('LINEAR')
        anim.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(nodes[bone]).setTargetPath(path).setSampler(sampler))
      }
    }
  }
  return new NodeIO().writeBinary(doc)
}

/** The palette of the style file as `{ id: srgbHex }`. */
export function paletteOf(style) {
  return Object.fromEntries(style.palette.map((s) => [s.id, s.srgb]))
}

/**
 * Write the civilian pack into the kit at `out`: one GLB per variant under `characters/` and the roster as
 * `characters/civilian-manifest.json`. Returns one `{ file, licence, source }` per written kit-relative file, which
 * the lock records the way it records an imported source: the pack is no catalog family (CITY-KIT-R016, R018).
 */
export async function buildCivilians(out, { roster = join(HERE, 'civilians.json'), style = JSON.parse(readFileSync(join(HERE, 'style', 'style.json'), 'utf8')) } = {}) {
  const spec = JSON.parse(readFileSync(roster, 'utf8'))
  const palette = paletteOf(style)
  const provenance = {
    category: 'character',
    script: 'kit/civilians.mjs',
    scriptSha256: sha256(readFileSync(fileURLToPath(import.meta.url))),
    rosterSha256: sha256(readFileSync(roster)),
    styleSha256: sha256(readFileSync(join(HERE, 'style', 'style.json'))),
  }
  const dir = join(out, 'characters')
  mkdirSync(dir, { recursive: true })
  const files = []
  for (const v of spec.variants) {
    const file = `characters/${v.id}.glb`
    writeFileSync(join(out, file), await buildCivilianGlb(v, palette, { family: v.id, ...provenance }))
    files.push(file)
  }
  const manifest = { version: spec.version, clips: spec.clips, variants: spec.variants.map((v) => ({ ...v, file: `${v.id}.glb` })) }
  writeFileSync(join(dir, 'civilian-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  files.push('characters/civilian-manifest.json')
  return files.map((file) => ({ file, licence: spec.licence, source: spec.source }))
}
