/**
 * Quick diagnostic test — just checks what the page looks like after loading.
 */
import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5173/';

test('diagnostic: page state after load', async ({ page }) => {
  console.log('\n=== DIAGNOSTIC: Page state ===');

  await page.goto(BASE_URL);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(10000); // Wait 10 seconds

  // Take a screenshot
  await page.screenshot({ path: 'test-results/diagnostic-page.png', fullPage: true });
  console.log('✓ Screenshot saved');

  // Check booting element
  const booting = page.locator('#booting');
  const bootingVisible = await booting.isVisible();
  console.log(`  booting visible: ${bootingVisible}`);

  // Check city root
  const cityRoot = page.locator('#city-root');
  const cityRootVisible = await cityRoot.isVisible();
  console.log(`  city-root visible: ${cityRootVisible}`);

  // Check for canvas
  const canvases = page.locator('canvas');
  const canvasCount = await canvases.count();
  console.log(`  canvas count: ${canvasCount}`);

  // Check for booting overlay
  const bootingClass = await booting.getAttribute('class');
  console.log(`  booting class: ${bootingClass}`);

  // Get page title
  console.log(`  page title: ${await page.title()}`);

  // Check for console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`ERROR: ${msg.text()}`);
  });

  // The city-root must be present
  expect(cityRootVisible).toBeTruthy();

  // Canvas should exist (even in 2D fallback mode)
  expect(canvasCount).toBeGreaterThan(0);

  console.log(`  Console errors captured: ${consoleErrors.length}`);
  for (const err of consoleErrors) console.log(`    - ${err}`);
});
