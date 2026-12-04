/**
 * @file style.test.ts
 * @description CITY-KIT-R022.1: the LOD and meshlet knobs have one source.
 */
// spec: CITY-KIT-R022.1
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { kitStyle, parseStyle } from '../../src/engine/kit/style'
import { REPO_ROOT } from '../support/kit'

describe('CITY-KIT-R022.1 style knobs', () => {
  it('lod_and_meshlet_knobs_are_read_once', () => {
    const file = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'style', 'style.json'), 'utf8'))
    expect(file.lod).toEqual({ startError: 0.01, errorStep: 0.01, maxError: 0.08, lockBorder: true })
    expect(file.meshlets).toEqual({ minTriangles: 2000, maxVertices: 64, maxTriangles: 96, coneWeight: 0.25 })
    // the engine reads the same values
    expect(kitStyle.lod).toEqual(file.lod)
    expect(kitStyle.meshlets).toEqual(file.meshlets)
    // the Blender build reads them through kit/style.py
    const py = spawnSync('python3', ['-I', '-c', 'import sys,json; sys.path.insert(0,"kit"); from style import load_style; print(json.dumps(load_style()))'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
    expect(py.status).toBe(0)
    const built = JSON.parse(py.stdout)
    expect(built.lod).toEqual(file.lod)
    expect(built.meshlets).toEqual(file.meshlets)
    // a fixture with maxTriangles 600 refuses, in both readers
    expect(() => parseStyle({ ...kitStyle, meshlets: { ...kitStyle.meshlets, maxTriangles: 600 } })).toThrow(/BAD_ARGUMENT/)
    expect(() => parseStyle({ ...kitStyle, meshlets: { ...kitStyle.meshlets, maxVertices: 300 } })).toThrow(/BAD_ARGUMENT/)
    const bad = spawnSync(
      'python3',
      [
        '-I',
        '-c',
        'import sys,json,tempfile,pathlib; sys.path.insert(0,"kit"); from style import load_style; s=json.load(open("kit/style/style.json")); s["meshlets"]["maxTriangles"]=600; p=pathlib.Path(tempfile.mkdtemp())/"s.json"; p.write_text(json.dumps(s)); load_style(p)',
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    )
    expect(bad.status).not.toBe(0)
    expect(bad.stderr).toContain('BAD_ARGUMENT')
  })
})
