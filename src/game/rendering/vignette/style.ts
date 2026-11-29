// GAME-RENDERING-VIGNETTE-R003 — Vignette style (edge shape)
// spec: GAME-RENDERING-VIGNETTE-R003

/** Vignette edge style. */
export const VignetteStyle = {
  /** Smooth, gradual darkening. */
  Soft: 0,
  /** Hard, abrupt darkening. */
  Hard: 1,
  /** Elliptical (wider horizontally). */
  Elliptical: 2,
  /** Circular (equal in all directions). */
  Circular: 3,
} as const;
export type VignetteStyle = (typeof VignetteStyle)[keyof typeof VignetteStyle];

/** Style configuration. */
export interface VignetteStyleConfig {
  /** Edge style. */
  style: VignetteStyle;
  /** Transition sharpness (higher = harder edge). */
  sharpness: number;
  /** Aspect ratio correction (for elliptical). */
  aspectRatio: number;
}

const DEFAULT_STYLE: VignetteStyleConfig = {
  style: VignetteStyle.Soft,
  sharpness: 1.0,
  aspectRatio: 1.6,
};

const _style: VignetteStyleConfig = { ...DEFAULT_STYLE };

/**
 * Set the vignette edge style.
 * @param style - Edge style.
 */
export function setVignetteStyle(style: VignetteStyle): void {
  _style.style = style;
}

/**
 * Get the current vignette style.
 */
export function getVignetteStyle(): VignetteStyle {
  return _style.style;
}

/**
 * Set the vignette sharpness.
 * @param sharpness - Sharpness factor (0.1-5.0).
 */
export function setVignetteSharpness(sharpness: number): void {
  _style.sharpness = clamp(sharpness, 0.1, 5.0);
}

/**
 * Set the vignette aspect ratio (for elliptical style).
 * @param ratio - Width/height ratio.
 */
export function setVignetteAspectRatio(ratio: number): void {
  _style.aspectRatio = clamp(ratio, 0.5, 3.0);
}

/**
 * Calculate the vignette darkening factor for a pixel position.
 * @param x - Pixel X (0 to width).
 * @param y - Pixel Y (0 to height).
 * @param width - Image width.
 * @param height - Image height.
 * @returns Darkening factor (1.0 = center, 0.0 = corner).
 */
export function calculateVignetteFactor(
  x: number,
  y: number,
  width: number,
  height: number,
): number {
  const cx = width / 2;
  const cy = height / 2;
  const intensity = 0.5; // default darkening intensity

  switch (_style.style) {
    case VignetteStyle.Soft: {
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const t = dist * dist;
      // Smooth easing
      const eased = 1 - 3 * t + 2 * t * t;
      return clamp(eased * (1 - intensity * _style.sharpness), 0, 1);
    }
    case VignetteStyle.Hard: {
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist > 0.7 ? 1 - intensity * _style.sharpness : 1.0;
    }
    case VignetteStyle.Elliptical: {
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const ar = _style.aspectRatio;
      const dist = Math.sqrt(dx * dx + dy * dy * ar * ar);
      const t = dist * dist;
      const eased = 1 - 3 * t + 2 * t * t;
      return clamp(eased * (1 - intensity * _style.sharpness), 0, 1);
    }
    case VignetteStyle.Circular: {
      const dx = (x - cx) / cx;
      const dy = (y - cy) / cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      return clamp(1 - dist * intensity * _style.sharpness, 0, 1);
    }
    default:
      return 1.0;
  }
}

/**
 * Get the full style configuration.
 */
export function getVignetteStyleConfig(): VignetteStyleConfig {
  return { ..._style };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
