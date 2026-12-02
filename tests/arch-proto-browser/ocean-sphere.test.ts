import { test, expect } from '@playwright/test';

test('ocean sphere renders on planet', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`[${msg.type()}] ${msg.text()}`);
    }
  });
  
  await page.goto('http://localhost:5173?mode=demo&seed=42', { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  
  // Take screenshot for visual verification
  await page.screenshot({ path: '/tmp/planet-ocean-sphere.png', fullPage: true });
  
  // Verify canvas exists
  const canvasCount = await page.locator('canvas').count();
  expect(canvasCount).toBeGreaterThan(0);
  expect(errors.length).toBe(0);
});
