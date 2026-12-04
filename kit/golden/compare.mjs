/**
 * Golden render comparison (CITY-KIT-R012, R023.5, R024.4): the one rule that judges a render against
 * the previous release. A render passes when its digest equals the reference, when it differs from it by
 * at most `maxDifferingFraction` of pixels at the per-pixel `pixelThreshold`, or when
 * `kit/golden/approved.json` lists its digest for that family and camera.
 */
// spec: CITY-KIT-R012
import { createHash } from 'node:crypto'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

export const sha256Hex = (buf) => createHash('sha256').update(buf).digest('hex')

/** The fraction of pixels of `a` and `b` that differ by more than `threshold`; 1 when the sizes differ. */
export function differingFraction(a, b, threshold) {
  const pa = PNG.sync.read(Buffer.from(a))
  const pb = PNG.sync.read(Buffer.from(b))
  if (pa.width !== pb.width || pa.height !== pb.height) return 1
  return pixelmatch(pa.data, pb.data, undefined, pa.width, pa.height, { threshold }) / (pa.width * pa.height)
}

/**
 * Judge one render. `reference` is `{ sha256, png }` or undefined (a new family or camera);
 * `approved` is the list of `approved.json`. Returns `{ key, status, fraction, sha256 }` with status
 * `match`, `approved`, `new` or `changed`; only `changed` fails.
 */
export function judgeRender({ family, camera, png, reference, approved, compare }) {
  const key = `${family}.${camera}`
  const sha256 = sha256Hex(png)
  if (!reference) return { key, status: 'new', fraction: 0, sha256 }
  if (reference.sha256 === sha256) return { key, status: 'match', fraction: 0, sha256 }
  const fraction = differingFraction(reference.png, png, compare.pixelThreshold)
  if (fraction <= compare.maxDifferingFraction) return { key, status: 'match', fraction, sha256 }
  if (approved.some((a) => a.family === family && a.camera === camera && a.sha256 === sha256)) return { key, status: 'approved', fraction, sha256 }
  return { key, status: 'changed', fraction, sha256 }
}

/** The message a changed render fails with: the family, the camera, the fraction and the digest to approve. */
export function changedMessage(r) {
  return `GOLDEN_CHANGED: ${r.key} differs by ${(r.fraction * 100).toFixed(2)}% of pixels; add ${r.sha256} to kit/golden/approved.json to approve`
}
