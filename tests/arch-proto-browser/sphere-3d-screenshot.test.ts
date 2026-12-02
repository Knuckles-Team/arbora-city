// @ts-nocheck
/**
 * Captures the actual 3D sphere view by hiding the 2D schematic overlay.
 *
 * The 3D renderer mounts its canvas in .city-holder.
 * The dev entry's UI panels are in .ce-holder (sibling).
 *
 * We hide:
 * 1. All UI panels (ce-*)
 * 2. The label layer overlay wrapper div (z-index: 2, pointer-events: none) inside .city-holder
 * 3. The 2D economic overlay canvas inside .city-holder
 *
 * What remains: only the WebGL canvas with the 3D sphere view.
 */
import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';

test('3D sphere view screenshot', async ({ page }) => {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('http://localhost:5173?mode=demo&seed=42', { waitUntil: 'load' });
  await page.waitForTimeout(5000);

  // ---- Hide ALL UI panels ----
  await page.evaluate(() => {
    // Hide dev entry panels (index.html)
    const cePanels = [
      '.ce-topbar', '.ce-left', '.ce-right', '.ce-feed',
      '.ce-controls', '.ce-fullscreen-btn', '.ce-banner',
      '.ce-booting', '.ce-instructions', '.ce-inspector',
      '.ce-modal-backdrop', '.ce-gov-viz',
    ];
    for (const sel of cePanels) {
      const el = document.querySelector(sel);
      if (el) el.style.setProperty('display', 'none', 'important');
    }

    // Hide engine panels (shell.ts)
    const cityPanels = [
      '.city-topbar', '.city-left', '.city-right',
      '.city-feed', '.city-controls', '.city-banner',
      '.city-booting', '.city-tour',
    ];
    for (const sel of cityPanels) {
      const el = document.querySelector(sel);
      if (el) el.style.setProperty('display', 'none', 'important');
    }
  });

  // ---- Hide ONLY the overlay wrappers in .city-holder ----
  // The 3D WebGL canvas is a direct child of .city-holder.
  // The 2D overlays are separate wrapper divs with a canvas child.
  const overlayInfo = await page.evaluate(() => {
    const holder = document.querySelector('.city-holder');
    if (!holder) return { error: 'no city-holder' };

    let hiddenCount = 0;
    let hiddenReasons = [];

    for (const child of holder.children) {
      if (child.tagName === 'DIV') {
        const style = child.style.cssText;
        const innerCanvas = child.querySelector('canvas');
        // Overlay wrapper: div containing a canvas, with z-index/pointer-events/inset style
        if (innerCanvas && (style.includes('z-index') || style.includes('pointer-events') || style.includes('overflow'))) {
          child.style.setProperty('display', 'none', 'important');
          hiddenCount++;
          hiddenReasons.push('wrapper:' + style.substring(0, 80));
        }
      }
    }

    // Hide the 2D economic overlay canvas directly (non-WebGL canvas)
    const allCanvases = holder.querySelectorAll('canvas');
    for (const c of allCanvases) {
      if (!c.getContext('webgl2') && !c.getContext('webgl')) {
        c.style.setProperty('display', 'none', 'important');
      }
    }

    // Make .city-holder fill the viewport
    holder.style.setProperty('position', 'fixed', 'important');
    holder.style.setProperty('inset', '0', 'important');
    holder.style.setProperty('z-index', '1', 'important');
    holder.style.setProperty('background', '#000', 'important');

    // Hide .ce-holder (dev entry's holder) too to avoid layout issues
    const ceHolder = document.querySelector('.ce-holder');
    if (ceHolder) {
      ceHolder.style.setProperty('position', 'fixed', 'important');
      ceHolder.style.setProperty('inset', '0', 'important');
      ceHolder.style.setProperty('z-index', '-1', 'important');
    }

    return {
      hiddenCount,
      hiddenReasons,
      canvasCount: allCanvases.length,
      canvases: Array.from(allCanvases).map(c => {
        const rect = c.getBoundingClientRect();
        return {
          hasWebGL2: !!(c.getContext('webgl2')),
          hasWebGL: !!(c.getContext('webgl')),
          visible: rect.width > 0 && rect.height > 0,
          size: { w: Math.round(rect.width), h: Math.round(rect.height) },
        };
      }),
    };
  });

  console.log('Overlay info:', JSON.stringify(overlayInfo, null, 2));
  expect(overlayInfo).not.toHaveProperty('error');

  // Wait for layout settle
  await page.waitForTimeout(3000);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForTimeout(1000);

  // ---- Verify the WebGL canvas is visible ----
  const canvasState = await page.evaluate(() => {
    const holder = document.querySelector('.city-holder');
    if (!holder) return { error: 'no city-holder' };

    const canvases = Array.from(holder.querySelectorAll('canvas'));
    return {
      count: canvases.length,
      webgl2: canvases.some(c => !!(c.getContext('webgl2'))),
      details: canvases.map((c, i) => {
        const rect = c.getBoundingClientRect();
        return {
          index: i,
          hasWebGL2: !!(c.getContext('webgl2')),
          hasWebGL: !!(c.getContext('webgl')),
          visible: rect.width > 0 && rect.height > 0,
          size: { w: Math.round(rect.width), h: Math.round(rect.height) },
        };
      }),
    };
  });

  console.log('Canvas state:', JSON.stringify(canvasState, null, 2));
  expect(canvasState).not.toHaveProperty('error');
  if (canvasState && !canvasState.error) {
    expect(canvasState.count).toBeGreaterThan(0);
    expect(canvasState.webgl2).toBe(true);
  }

  // ---- Screenshot ----
  let screenshot;
  try {
    screenshot = await page.locator('.city-holder').first().screenshot({
      animations: 'disabled',
    });
  } catch {
    console.log('Element screenshot failed, using page fallback');
    screenshot = await page.screenshot({ fullPage: false });
  }

  expect(screenshot).toBeDefined();
  expect(screenshot.length).toBeGreaterThan(50000,
    '3D sphere screenshot (' + screenshot.length + ' bytes)');

  writeFileSync('/tmp/sphere-3d.png', screenshot);

  // ---- Validate no sphere/ocean errors ----
  const sphereErrors = errors.filter(e =>
    e.includes('sphere') || e.includes('ocean') || e.includes('initSphereScene')
  );
  expect(sphereErrors.length).toBe(0, 'No sphere/ocean errors');

  console.log('Screenshot: /tmp/sphere-3d.png (' + screenshot.length + ' bytes)');
  console.log('Errors:', errors.length);
});
