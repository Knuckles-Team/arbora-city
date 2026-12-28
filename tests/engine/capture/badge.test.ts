// spec: CITY-CAPTURE-R004.1
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  burnBadge,
  badgeFont,
  badgeAnchor,
  BADGE_EDGE,
  BADGE_FONT_SIZE,
} from '../../../src/engine/capture/badge'

/** A recording stub for the 2D context: fillText/strokeText are captured; every other drawing call is recorded too. */
function installRecording2D() {
  const calls: Array<{ method: string; args: unknown[] }> = []
  const props: Record<string, unknown> = {}
  const original = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement, contextId: string): RenderingContext | null {
    if (contextId !== '2d') return null
    const target: Record<string, unknown> = { canvas: this }
    return new Proxy(target, {
      get(t, prop) {
        if (prop in t) return t[prop as string]
        return (...args: unknown[]) => {
          calls.push({ method: String(prop), args })
          return undefined
        }
      },
      set(_t, prop, value) {
        props[String(prop)] = value
        return true
      },
    }) as unknown as RenderingContext
  } as typeof HTMLCanvasElement.prototype.getContext
  return {
    calls,
    props,
    restore: () => {
      HTMLCanvasElement.prototype.getContext = original
    },
  }
}

describe('badge_pixels_in_the_lower_right', () => {
  let recorder: ReturnType<typeof installRecording2D>

  beforeEach(() => {
    recorder = installRecording2D()
  })
  afterEach(() => recorder.restore())

  it('draws the text at 24 px in the kit-family font, right-aligned 16 px from the right edge', () => {
    expect(badgeFont()).toContain(`${BADGE_FONT_SIZE}px`)
    expect(badgeFont()).toContain('sans-serif')

    // Anchor: right edge 16 px from the right edge, baseline 16 px above the bottom.
    expect(badgeAnchor(800, 600)).toEqual({ right: 800 - BADGE_EDGE, baseline: 600 - BADGE_EDGE })

    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 600
    burnBadge(canvas, 'DEMO')

    const fills = recorder.calls.filter((c) => c.method === 'fillText')
    const strokes = recorder.calls.filter((c) => c.method === 'strokeText')
    expect(fills).toHaveLength(1)
    expect(strokes).toHaveLength(1)

    // Text: right-aligned at 784, baseline 584 — the lower right box.
    expect(fills[0].args).toEqual(['DEMO', 800 - BADGE_EDGE, 600 - BADGE_EDGE])
    expect(strokes[0].args).toEqual(['DEMO', 800 - BADGE_EDGE, 600 - BADGE_EDGE])

    // White fill over a 1 px black outline.
    expect(recorder.props.fillStyle).toBe('#ffffff')
    expect(recorder.props.strokeStyle).toBe('#000000')
    expect(recorder.props.lineWidth).toBe(1)
    expect(recorder.props.textAlign).toBe('right')
    expect(recorder.props.textBaseline).toBe('alphabetic')
    expect(recorder.props.font).toBe(badgeFont())

    // The badge is the only drawing on the canvas: the frame pixels outside the
    // badge box are unchanged (no rect, no image, no other text).
    const other = recorder.calls.filter((c) => !['fillText', 'strokeText'].includes(c.method))
    expect(other).toEqual([])
  })

  it('throws when the canvas has no 2D context', () => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 800
      canvas.height = 600
      expect(() => burnBadge(canvas, 'DEMO')).toThrow('BADGE_NO_CONTEXT')
    } finally {
      HTMLCanvasElement.prototype.getContext = original
    }
  })
})
