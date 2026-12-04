/** Call `kit/validate.py` functions from a test, through the same module `pnpm run kit:validate` runs. */
import { spawnSync } from 'node:child_process'
import { REPO_ROOT } from './kit'

export interface PyResult {
  ok: boolean
  value?: any
  error?: string
}

/** Run `fn(out)` of kit/validate.py (a Python expression using `v` for the module and `out`) and return its JSON. */
export function py(out: string, expr: string): PyResult {
  const code = `import sys,json; sys.path.insert(0,'kit'); import validate as v
out=sys.argv[1]
try:
    print(json.dumps({'ok':True,'value':${expr}}))
except v.KitRefusal as e:
    print(json.dumps({'ok':False,'error':str(e)}))`
  const r = spawnSync('python3', ['-I', '-c', code, out], { cwd: REPO_ROOT, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr)
  return JSON.parse(r.stdout)
}
