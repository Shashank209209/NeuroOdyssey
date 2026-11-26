import type { Page } from '@playwright/test';
import { project, viewHeight, width, type Point } from '../src/game/map';

export async function clickWorld(page: Page, point: Point, touch = false) {
  const arena = page.getByTestId('arena');
  const canvas = arena.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Voxel canvas is unavailable.');
  const [cameraX, cameraY] = ((await arena.getAttribute('data-camera')) ?? '0,0').split(',').map(Number);
  const screen = project(point);
  const x = box.width * (screen.x - cameraX) / width;
  const y = box.height * (screen.y - cameraY) / viewHeight;
  if (touch) await page.touchscreen.tap(box.x + x, box.y + y);
  else await canvas.click({ position: { x, y } });
}
