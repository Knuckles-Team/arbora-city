/**
 * @file software-gl.mjs
 * @description The one Chromium flag set that renders on a host with no GPU (CITY-PACKAGE-R014.1).
 * Every browser suite, its config files and `pnpm run doctor` take the flags from here.
 */
// spec: CITY-PACKAGE-R014.1

/** Chromium launch arguments for WebGL2 and WebGPU through SwiftShader. */
export const SOFTWARE_GL_ARGS = [
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--enable-unsafe-webgpu',
  '--enable-features=Vulkan',
  '--use-vulkan=swiftshader',
]

/** The browser context every suite runs in: one size, one scale, one zone, one locale, no motion (CITY-PACKAGE-R014.2). */
export const PINNED_CONTEXT = {
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
  locale: 'en-US',
  timezoneId: 'UTC',
  reducedMotion: 'reduce',
  serviceWorkers: 'block',
}
