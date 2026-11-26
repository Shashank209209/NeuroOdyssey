import { expect, test } from '@playwright/test';

test('CPU inference, mask, split and actual offline rerun', async ({ page, context }) => {
  const failures: string[] = [];
  page.on('pageerror', error => failures.push(error.message));
  await page.goto('/#/lab');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(main.getByText(/Live CPU inference/)).toBeVisible();
  const cutout = main.getByRole('img', { name: 'Isolated foreground' });
  await expect(cutout).toHaveAttribute('src', /^data:image\/png/);
  const alpha = await cutout.evaluate(async image => {
    const original = image as HTMLImageElement;
    await original.decode();
    const canvas = document.createElement('canvas');
    canvas.width = original.naturalWidth; canvas.height = original.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(original, 0, 0);
    return [ctx.getImageData(15, 15, 1, 1).data[3], ctx.getImageData(210, 104, 1, 1).data[3]];
  });
  expect(alpha[0]).toBeLessThan(20);
  expect(alpha[1]).toBeGreaterThan(220);
  const slider = main.getByRole('slider', { name: 'Before and after split' });
  await slider.fill('70');
  await expect(slider).toHaveValue('70');
  await main.getByRole('button', { name: 'Show mask' }).click();
  await expect(main.getByRole('img', { name: 'Generated foreground mask' })).toBeVisible();
  await main.getByRole('button', { name: 'Show cutout' }).click();
  await main.getByLabel(/Run sample from memory/).check();
  await context.setOffline(true);
  await main.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(main.getByText(/Offline demo used cached inputs/)).toBeVisible();
  await expect(main.getByText(/Live CPU inference/)).toBeVisible();
  expect(failures).toEqual([]);
});

test('missing model displays authored fallback', async ({ page }) => {
  await page.route('**/models/chroma-v1.json', route => route.fulfill({ status: 404 }));
  await page.goto('/#/lab');
  await page.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(page.getByText('Could not load the local model.')).toBeVisible();
  await expect(page.getByText(/Precomputed sample/)).toBeVisible();
  await expect(page.getByRole('img', { name: 'Isolated foreground' })).toHaveJSProperty('naturalWidth', 420);
  await expect(page.getByText(/Live CPU inference/)).toHaveCount(0);
});

test('browser without worker support can use the authored fallback', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'Worker', { value: undefined }));
  await page.goto('/#/lab');
  await page.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(page.getByText('This browser does not support the local inference worker.')).toBeVisible();
  await expect(page.getByText(/Precomputed sample/)).toBeVisible();
});

test('slow model can be cancelled and then times out to the sample', async ({ page }) => {
  await page.route('**/models/chroma-v1.json', () => {});
  await page.goto('/#/lab');
  await page.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByText('Inference cancelled.')).toBeVisible();
  await page.getByRole('button', { name: 'Run local cutout' }).click();
  await expect(page.getByText(/Precomputed sample/)).toBeVisible({ timeout: 14000 });
});

test('document processing, audio play and sandbox reset', async ({ page }) => {
  await page.goto('/#/lab');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: 'Local documents' }).click();
  await main.getByRole('button', { name: 'Extract current quarter figure' }).click();
  await expect(main.getByRole('status')).toHaveText(/384 prototypes/);
  await main.getByRole('button', { name: 'Audio filtering' }).click();
  await main.getByRole('button', { name: 'Noisy sample' }).click();
  await expect(main.getByRole('status')).toHaveText('Playing noisy sample');
  await main.getByRole('button', { name: 'Stop sample' }).click();
  await main.getByRole('button', { name: 'Filtered sample' }).click();
  await expect(main.getByRole('status')).toHaveText('Playing filtered sample');
  await expect(main.getByText(/delivery code/)).toContainText('NOVA-482');
  await main.getByRole('button', { name: 'Processor sandbox' }).click();
  await main.getByRole('button', { name: 'Activate NeuroBoost' }).click();
  await expect(main.getByRole('button', { name: 'NeuroBoost active' })).toBeDisabled();
  await main.getByRole('button', { name: 'Reset workload simulation' }).click();
  await expect(main.getByRole('button', { name: 'Activate NeuroBoost' })).toBeEnabled();
});
