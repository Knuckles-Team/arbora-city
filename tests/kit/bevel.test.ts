// spec: CITY-KIT-R003
/**
 * @file bevel.test.ts
 * @description CITY-KIT-R003: every built family records the bevel its
 * material class pins — the recorded width and segments equal the style
 * entry of the class, and no object with a non-zero class bevels with a
 * single segment.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { builtKit, kitAvailable } from '../support/builtKit'

/** One material class of the style, with its bevel entry. */
interface StyleClass {
  bevelWidthM: number
  bevelSegments: number
}

describe.skipIf(!kitAvailable)('CITY-KIT-R003 bevels of the built kit', () => {
  // The gate reads a freshly built kit: the full pipeline of 252 families,
  // which runs long by design (CITY-KIT-R021).
  it(
    'every_object_has_its_class_bevel',
    async () => {
      const { report } = await builtKit()
      const style = JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'style', 'style.json'), 'utf8')) as {
        materialClasses: Record<string, StyleClass>
      }
      const families = report.families as Record<
        string,
        { bevel?: { materialClass: string; width: number; segments: number } }
      >
      const ids = Object.keys(families)
      expect(ids.length).toBeGreaterThan(0)
      let beveled = 0
      for (const id of ids) {
        const bevel = families[id].bevel
        expect(bevel, `${id} records the bevel its class pins`).toBeDefined()
        const entry = style.materialClasses[bevel?.materialClass ?? '']
        expect(entry, `${id} names a material class of the style`).toBeDefined()
        expect(bevel?.width, `${id} bevels at the width of ${bevel?.materialClass}`).toBe(entry.bevelWidthM)
        expect(bevel?.segments, `${id} bevels with the segments of ${bevel?.materialClass}`).toBe(entry.bevelSegments)
        if (bevel !== undefined && bevel.width > 0) {
          beveled += 1
          // No object with a non-zero class bevels with a single segment.
          expect(bevel.segments, `${id} does not bevel with one segment`).toBeGreaterThanOrEqual(2)
        }
      }
      expect(beveled, 'the bevel path ran on the kit').toBeGreaterThan(0)
    },
    1_800_000,
  )
})