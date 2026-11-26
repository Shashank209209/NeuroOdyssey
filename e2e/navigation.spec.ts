import { expect, test } from '@playwright/test';
import { pickupPoints, trainingTerminal } from '../src/game/map';
import { clickWorld } from './walk';

for (const [width, height] of [[1920, 1080], [1366, 768], [1280, 720], [390, 844]]) {
  test('assets and navigation fit ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { name: 'NeuroOdyssey' })).toBeVisible();
    await expect(page.locator('.hero-art')).toHaveJSProperty('complete', true);
    expect(await page.locator('.hero-art').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width < 600) await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Compare PCs' }).click();
    await main.getByRole('button', { name: 'Gaming and streaming' }).click();
    await expect(main.getByText(/Verify frame rate/)).toBeVisible();
    await main.getByRole('button', { name: 'Verified measurements' }).click();
    await expect(main.getByText('Hardware benchmark results have not yet been verified.')).toBeVisible();
    await page.reload();
    await expect(main.getByRole('heading', { name: 'Compare PCs' })).toBeVisible();
    await page.goto('/#/play?persona=professional');
    const photos = main.locator('.world-card img');
    await expect(photos).toHaveCount(4);
    await expect.poll(() => photos.evaluateAll(images => images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    await main.getByRole('button', { name: 'Enter as Professional' }).click();
    await expect(main.getByRole('heading',{name:'Learn to play'})).toBeVisible();
    await main.getByRole('button',{name:'Skip tutorial'}).click();
    const arena = page.getByTestId('arena');
    await expect(arena.locator('canvas')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (width < 600) {
      const control = main.getByRole('button', { name: 'Move right' });
      await control.press('Space', { delay: 150 });
      await expect(arena).not.toHaveAttribute('data-position', '90,238');
    }
  });
}

test.describe('touchscreen', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('tap-to-move collects a mission item', async ({ page }) => {
    await page.goto('/#/play?persona=student');
    await page.getByRole('button', { name: 'Enter as Student' }).tap();
    const canvas = page.getByTestId('arena').locator('canvas');
    await expect(canvas).toBeVisible();
    await clickWorld(page,trainingTerminal,true);
    await expect(page.getByRole('heading',{name:'Use the workstation'})).toBeVisible();
    await page.getByRole('button',{name:'Interact'}).tap();
    await page.getByRole('button',{name:'Activate NeuroBoost'}).tap();
    await page.getByRole('button',{name:'Start Mission'}).tap();
    await expect(page.getByRole('heading',{name:'Internet Blackout'})).toBeVisible();
    await clickWorld(page,pickupPoints[0],true);
    await expect(page.getByTestId('collected')).toContainText('1 / 3');
  });
});
