// GAME-RENDERING-COLOR-R001 — Color LUT (lookup table)
// Apply a color lookup table for post-processing color grading.

/** A color lookup table entry. Maps input RGB to output RGB. */
export interface LUTEntry {
  r: number;
  g: number;
  b: number;
}

/** Color LUT represented as a 3D grid or flat array. */
export interface ColorLUT {
  /** LUT entries indexed by normalized position. */
  entries: LUTEntry[];
  /** LUT resolution (N entries per axis). */
  resolution: number;
  /** LUT name / identifier. */
  name: string;
}

/** Default sRGB to linear-ish LUT. */
const DEFAULT_LUT: ColorLUT = {
  name: 'default-srgb',
  resolution: 4,
  entries: [],
};

/** Initialize the default LUT. */
function initDefaultLUT(): ColorLUT {
  const res = DEFAULT_LUT.resolution;
  const entries: LUTEntry[] = [];
  const step = 1.0 / (res - 1);
  for (let r = 0; r < res; r++) {
    for (let g = 0; g < res; g++) {
      for (let b = 0; b < res; b++) {
        const rv = r * step;
        const gv = g * step;
        const bv = b * step;
        entries.push({
          r: Math.round(rv * 255),
          g: Math.round(gv * 255),
          b: Math.round(bv * 255),
        });
      }
    }
  }
  return { ...DEFAULT_LUT, entries };
}

let _lut: ColorLUT | null = null;

/**
 * Get the current color LUT, initializing defaults if needed.
 */
export function getColorLUT(): ColorLUT {
  if (!_lut) {
    _lut = initDefaultLUT();
  }
  return _lut;
}

/**
 * Set a custom color LUT.
 * @param name - LUT name.
 * @param resolution - Grid resolution (N x N x N).
 * @param entries - Array of LUTEntry values.
 */
export function setColorLUT(name: string, resolution: number, entries: LUTEntry[]): void {
  _lut = { name, resolution, entries };
}

/**
 * Apply the current LUT to a pixel value.
 * @param r - Input red (0-255).
 * @param g - Input green (0-255).
 * @param b - Input blue (0-255).
 * @returns Transformed [r, g, b].
 */
export function applyColorLUT(r: number, g: number, b: number): [number, number, number] {
  const lut = getColorLUT();
  if (lut.entries.length === 0) return [r, g, b];

  const res = lut.resolution;
  const step = 255 / (res - 1);
  const ri = Math.min(Math.round(r / step), res - 1);
  const gi = Math.min(Math.round(g / step), res - 1);
  const bi = Math.min(Math.round(b / step), res - 1);

  // Linear interpolation between nearest LUT entries
  const base = ri * res * res + gi * res + bi;
  if (base >= lut.entries.length - 1) {
    const last = lut.entries[lut.entries.length - 1];
    return [last.r, last.g, last.b];
  }

  const t0 = lut.entries[base];
  const t1 = lut.entries[base + 1];
  const t = (r % step) / step;

  return [
    clamp(Math.round(t0.r + (t1.r - t0.r) * t), 0, 255),
    clamp(Math.round(t0.g + (t1.g - t0.g) * t), 0, 255),
    clamp(Math.round(t0.b + (t1.b - t0.b) * t), 0, 255),
  ];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
