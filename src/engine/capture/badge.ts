// spec: CITY-CAPTURE-R004.1

/**
 * Demo badge (CITY-CAPTURE-R004.1): burn 'DEMO' into the canvas pixels.
 *
 * The badge is the text `DEMO` drawn in the kit font at 24 px, white with a 1 px
 * black outline. The right edge of the text sits 16 px from the right edge of
 * the canvas; the baseline sits 16 px above the bottom edge. The text is drawn
 * into the canvas pixels before the PNG is encoded, so a captured frame shows
 * the badge.
 *
 * The kit font (CITY-KIT-R001) does not land in this repository yet; the family
 * is a named constant here so the kit style file can wire it in when it lands.
 * The font size, outline and edge distances are the contract.
 */

/** The text size of the badge, in CSS pixels. */
export const BADGE_FONT_SIZE = 24

/** The distance from the canvas right edge (text) and bottom edge (baseline). */
export const BADGE_EDGE = 16

/**
 * The font family used for the badge. Until CITY-KIT-R001 lands — where the
 * kit style file owns the font — this is a plain sans-serif fallback. The
 * owning row wires the kit font in by changing this one constant.
 */
export const BADGE_FONT_FAMILY = 'sans-serif'

/** The CSS font string for the badge text: 24 px kit font. */
export function badgeFont(): string {
  return `${BADGE_FONT_SIZE}px ${BADGE_FONT_FAMILY}`
}

/** Where the badge text's right edge and baseline sit, 16 px from the canvas edges. */
export function badgeAnchor(width: number, height: number): { right: number; baseline: number } {
  return { right: width - BADGE_EDGE, baseline: height - BADGE_EDGE }
}

/**
 * Draw the badge into `canvas`. Right-aligned: the text's right edge sits 16 px
 * from the canvas's right edge, and the baseline sits 16 px above the bottom
 * edge. The black 1 px outline is stroked first and the white fill drawn over
 * it, so the text keeps a crisp black border all the way around it.
 *
 * Throws when the canvas has no 2D context — the badge is never silently
 * skipped.
 */
export function burnBadge(canvas: HTMLCanvasElement, text = 'DEMO'): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('BADGE_NO_CONTEXT')
  const { right, baseline } = badgeAnchor(canvas.width, canvas.height)
  ctx.font = badgeFont()
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.lineWidth = 1
  ctx.strokeStyle = '#000000'
  ctx.fillStyle = '#ffffff'
  ctx.strokeText(text, right, baseline)
  ctx.fillText(text, right, baseline)
}
