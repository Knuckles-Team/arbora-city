// GAME-RENDERING-AA-R001 — AA type selection
// Select the anti-aliasing method for the rendering pipeline.

export const AAType = {
  None: 0,
  MSAA: 1,
  FXAA: 2,
  SMAA: 3,
} as const;
export type AAType = (typeof AAType)[keyof typeof AAType];

export interface AATypeConfig {
  type: AAType;
  samples: number;
}

const DEFAULT_TYPE: AATypeConfig = {
  type: AAType.FXAA,
  samples: 4,
};

/** Selected anti-aliasing type. */
let _current: AATypeConfig = DEFAULT_TYPE;

/** Get the currently selected anti-aliasing type. */
export function getAAType(): AATypeConfig {
  return { ..._current };
}

/**
 * Set the anti-aliasing type.
 * @param type - The AA method to use.
 * @param samples - MSAA samples (ignored for FXAA/SMAA).
 */
export function setAAType(type: AAType, samples: number = 4): void {
  _current = { type, samples };
}

/** Apply the default anti-aliasing configuration. */
export function applyDefaultAAType(): void {
  _current = { ...DEFAULT_TYPE };
}
