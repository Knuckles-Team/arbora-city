/**
 * @file renderer.ts
 * @description Which renderer a browser suite runs on: the launch options a
 * host with a graphics card passes, and the precondition of every frame budget.
 */
// spec: CITY-PERF-R008
import type { Page } from '@playwright/test'

/**
 * `CITY_BROWSER_ARGS` (space separated) launches the full Chromium with these flags. On an NVIDIA card:
 * `--enable-gpu --ignore-gpu-blocklist --use-angle=vulkan --enable-features=Vulkan`. A headless page is capped
 * at 60 Hz, so a frame budget above that also needs `--disable-gpu-vsync --disable-frame-rate-limit`.
 */
export function launchFromEnv(): { channel?: string; launchOptions?: { args: string[] } } {
  const args = process.env.CITY_BROWSER_ARGS?.split(' ').filter(Boolean)
  return args?.length ? { channel: 'chromium', launchOptions: { args } } : {}
}

/**
 * Refuse to measure a frame budget on a renderer that is not a graphics card:
 * a software figure says nothing about the budget, so it is never a pass.
 */
export async function requireGraphicsCard(page: Page): Promise<string> {
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    return gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''
  })
  if (renderer === '' || /swiftshader|llvmpipe|softpipe|software/i.test(renderer)) {
    throw new Error(`FRAME_BUDGET_NOT_MEASURABLE: the renderer is software (${renderer || 'no WebGL2'}); a frame budget needs a graphics card`)
  }
  console.info(`frame budget measured on: ${renderer}`)
  return renderer
}
