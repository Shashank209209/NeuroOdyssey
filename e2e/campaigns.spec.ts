import { expect, test, type Page } from '@playwright/test';
import { pickupPoints, terminal, trainingTerminal } from '../src/game/map';
import { personas, worlds, type Persona } from '../src/data/worlds';
import { clickWorld } from './walk';

const main = (page: Page) => page.getByRole('main');
const button = (page: Page, name: string | RegExp) => main(page).getByRole('button', { name, exact: typeof name === 'string' });
const link = (page: Page, name: string) => main(page).getByRole('link', { name, exact: true });

async function begin(page: Page, persona: Persona, mode = 'retail', practice = false) {
  await page.goto('/');
  await link(page, 'Play Now').click();
  await button(page, worlds[persona].name).click();
  await main(page).getByLabel(/Laptop budget/).selectOption('75to100');
  await main(page).getByLabel('Game mode').selectOption(mode);
  await button(page, 'Enter as ' + worlds[persona].name).click();
  await main(page).locator('canvas').waitFor();
  await expect(page.getByTestId('tutorial-time')).toBeVisible();
  await expect(page.getByTestId('timer')).toHaveCount(0);
  if (practice) {
    await page.keyboard.down('d');
    await expect(main(page).getByRole('heading', {name:'Follow the marker'})).toBeVisible();
    await page.keyboard.up('d');
    await clickWorld(page, trainingTerminal);
    await expect(main(page).getByRole('heading', {name:'Use the workstation'})).toBeVisible();
    await page.keyboard.press('e');
    await expect(main(page).getByRole('heading', {name:'Try NeuroBoost'})).toBeVisible();
    await button(page,'Activate NeuroBoost').click();
    await expect(button(page,'Start Mission')).toBeEnabled();
    await expect(page.getByTestId('timer')).toHaveCount(0);
    await button(page,'Start Mission').click();
  } else await button(page,'Skip tutorial').click();
  await expect(main(page).getByRole('heading', {name:worlds[persona].missions[0].title})).toBeVisible();
  await main(page).locator('canvas').waitFor();
}

async function collectAndEnter(page: Page, persona: Persona, i: 0 | 1) {
  const mission = worlds[persona].missions[i];
  for (let index = 0; index < mission.items.length; index++) {
    await clickWorld(page, pickupPoints[index]);
    await expect(page.getByTestId('collected')).toContainText((index + 1) + ' / ' + mission.items.length);
  }
  await clickWorld(page, terminal);
  await expect(main(page).getByRole('heading', { name: mission.station })).toBeVisible();
}

async function place(page: Page, token: string, destination: string, drag = false) {
  if (drag) {
    const target = button(page, destination);
    await target.scrollIntoViewIfNeeded();
    await button(page, token).dragTo(target, { targetPosition: { x: 30, y: 15 } });
  }
  else {
    await button(page, token).click();
    await button(page, destination).click();
  }
}

async function firstExercise(page: Page, persona: Persona) {
  if (persona === 'student') {
    await button(page, 'Activate NeuroBoost').click();
    await place(page, 'Main finding', 'Assignment paragraph 1', true);
    await place(page, 'Evidence', 'Assignment paragraph 2');
    await place(page, 'Source', 'Assignment paragraph 3');
    await button(page, 'Submit assignment').click();
  }
  if (persona === 'gamer') await button(page, 'Open broadcast channel').click();
  if (persona === 'creator') {
    await button(page, 'Portrait 4:5').click();
    await button(page, 'Create campaign canvas').click();
  }
  if (persona === 'professional') {
    await button(page, 'Activate NeuroBoost').click();
    await main(page).getByRole('textbox', { name: 'Delivery code' }).fill('NOVA-482');
    await button(page, 'Confirm delivery code').click();
  }
}

async function secondExercise(page: Page, persona: Persona) {
  if (persona === 'student' || persona === 'creator') {
    await expect(button(page,'Activate NeuroBoost')).toBeDisabled();
    await button(page,'Erase upper-left patch').click();
    if (persona === 'student') {
      await button(page,'Close workstation').click();
      await clickWorld(page,terminal);
      await expect(button(page,'Erase upper-left patch')).toHaveAttribute('aria-pressed','true');
    }
  }
  await button(page, 'Activate NeuroBoost').click();
  if (persona === 'student') {
    await main(page).getByLabel('Slide theme').selectOption('approved');
    await button(page, 'Run local cutout').click();
    await expect(main(page).getByText(/Live CPU inference/)).toBeVisible();
    await place(page, 'Extracted subject', 'Slide canvas');
    await place(page, 'Presentation title', 'Slide canvas');
    await button(page, 'Submit slide').click();
  }
  if (persona === 'gamer') {
    await main(page).getByLabel('Enable background effect').check();
    await place(page, 'Approved team overlay', 'Broadcast canvas');
    await button(page, 'Restore stream').click();
  }
  if (persona === 'creator') {
    await button(page, 'Use sample cutout').click();
    await expect(main(page).getByText(/Precomputed sample/)).toBeVisible();
    await main(page).getByLabel(/Refine mask/).check();
    await main(page).getByRole('textbox', { name: 'Campaign title' }).fill('Prism in Motion');
    await place(page, 'Extracted subject', 'Poster canvas', true);
    await expect(main(page).getByRole('img', { name: 'Placed subject' })).toBeVisible();
    await place(page, 'Prism visual mark', 'Poster canvas');
    await expect(button(page, 'Poster canvas')).toContainText('Prism in Motion');
    await button(page, 'Submit poster').click();
  }
  if (persona === 'professional') {
    await place(page, 'Fictional report', 'Local processing zone');
    await place(page, '384 prototypes', 'Client summary');
    await button(page, 'Submit report').click();
  }
}

for (const persona of personas) {
  test(persona + ' plays two missions, defeats Deadline Crisis and gets a fresh replay', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await begin(page, persona, 'retail', true);
    await page.keyboard.down('d');
    await expect(page.getByTestId('arena')).not.toHaveAttribute('data-position', '90,238');
    await page.keyboard.up('d');
    await collectAndEnter(page, persona, 0);
    await firstExercise(page, persona);
    await expect(main(page).getByRole('heading', { name: 'Mission complete' })).toBeVisible();
    await expect(main(page).getByText('Why it matters',{exact:true})).toBeVisible();
    await button(page, 'Continue').click();
    await collectAndEnter(page, persona, 1);
    await secondExercise(page, persona);
    await button(page, 'Continue').click();
    await expect(main(page).getByRole('heading', { name: 'Deadline Crisis' })).toBeVisible();
    await button(page, 'Activate NeuroBoost').click();
    const tasks = worlds[persona].tasks;
    const taskButton = (index: number) => button(page, new RegExp(tasks[index].name));
    await taskButton(0).click();
    await button(page, 'Route to GPU').click();
    await expect(main(page).getByRole('status')).toContainText('GPU cannot run');
    await taskButton(0).dragTo(main(page).locator('.lane-cpu'));
    await taskButton(1).click();
    await button(page, 'Route to GPU').click();
    await taskButton(2).click();
    await button(page, 'Route to NPU').click();
    await taskButton(3).click();
    await button(page, 'Route to GPU').click();
    if (persona === 'creator') {
      const pending = page.waitForEvent('download');
      await button(page, 'Export completed artwork').click();
      const download = await pending;
      expect(download.suggestedFilename()).toBe('neuroodyssey-prism-poster.png');
    }
    await button(page, 'View Your NeuroDNA').click();
    await expect(main(page).getByRole('heading', { name: 'Your NeuroDNA' })).toBeVisible();
    await expect(main(page).getByText('3 / 3', { exact: true })).toBeVisible();
    await expect(main(page).getByText('Deadline Defeated', { exact: true }).last()).toBeVisible();
    await expect(main(page).getByText('₹75,000–₹1,00,000', { exact: false })).toBeVisible();
    await expect(main(page).getByRole('heading',{name:'Why consider an Intel AI PC?'})).toBeVisible();
    await button(page,'Ask a Store Assistant for a Demo').click();
    await expect(main(page).getByRole('status')).toBeVisible();
    if (persona==='student'||persona==='creator') await expect(main(page).getByText(/Manual edit · 1 cleared patch/)).toBeVisible();
    await link(page, 'Explore Recommended PCs').click();
    await expect(main(page).getByLabel('Persona')).toHaveValue(persona);
    await main(page).getByLabel('Budget').selectOption('under50');
    await expect(main(page).getByText(/prioritise the applications/i)).toBeVisible();
    await page.goBack();
    await page.goBack();
    await link(page, 'Replay Adventure').click();
    await button(page,'Skip tutorial').click();
    await expect(page.getByTestId('xp')).toContainText('0 XP');
    expect(errors).toEqual([]);
  });
}

test('timer, pause, retry, assisted progression and refresh', async ({ page }) => {
  await page.clock.install();
  await begin(page, 'student');
  await button(page, 'Pause').click();
  const time = await page.getByTestId('timer').textContent();
  await page.clock.fastForward(38000);
  await expect(page.getByTestId('timer')).toHaveText(time!);
  await button(page, 'Resume mission').click();
  await page.clock.fastForward(36000);
  await expect(main(page).getByRole('heading', { name: 'Deadline missed' })).toBeVisible();
  await button(page, 'Retry mission').click();
  await expect(page.getByTestId('timer')).toHaveText(/^(30|29) sec$/);
  await expect(main(page).getByRole('heading',{name:'Deadline missed'})).toHaveCount(0);
  await button(page, 'Pause').click();
  await button(page, 'Use assisted progression').click();
  await button(page, 'Continue without mission XP').click();
  await expect(main(page).getByRole('heading', { name: 'Assisted checkpoint' })).toBeVisible();
  await button(page, 'Continue').click();
  await page.reload();
  await expect(main(page).getByRole('heading', { name: 'Choose your world' })).toBeVisible();
});

test('returning from another page restores inventory without a second canvas', async ({ page }) => {
  await begin(page, 'student', 'free');
  await clickWorld(page, pickupPoints[0]);
  await expect(page.getByTestId('xp')).toHaveText('10 XP');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'NeuroLab' }).click();
  await expect(main(page).getByRole('heading', { name: 'NeuroLab' })).toBeVisible();
  await nav.getByRole('link', { name: 'Resume run' }).click();
  await expect(page.getByTestId('arena').locator('canvas')).toHaveCount(1);
  await expect(page.getByTestId('collected')).toContainText('1 / 3');
  await clickWorld(page, pickupPoints[0]);
  await clickWorld(page, pickupPoints[1]);
  await expect(page.getByTestId('xp')).toHaveText('20 XP');
});

test('help, graphics and a replayed tutorial preserve the paused mission', async ({page})=>{
  await begin(page,'student','free');
  await clickWorld(page,pickupPoints[0]);
  await expect(page.getByTestId('xp')).toHaveText('10 XP');
  await button(page,'Help Me').click();
  await expect(main(page).getByRole('complementary',{name:'Contextual help'})).toBeVisible();
  await button(page,'Enable sound').click();
  await expect(button(page,'Mute sound')).toBeVisible();
  await button(page,'Mute sound').click();
  await page.keyboard.press('Escape');
  await main(page).getByLabel('Graphics detail').selectOption('low');
  await expect(page.getByTestId('arena')).toHaveAttribute('data-quality','low');
  await button(page,'Replay Tutorial').click();
  await expect(page.getByTestId('timer')).toHaveCount(0);
  await button(page,'Skip tutorial').click();
  await expect(main(page).getByRole('heading',{name:'Mission paused'})).toBeVisible();
  await button(page,'Resume mission').click();
  await expect(page.getByTestId('xp')).toHaveText('10 XP');
});

test('kiosk returns inactive visitors to a clean home and preserves active free play', async ({ page }) => {
  await begin(page, 'gamer', 'free');
  await page.clock.install();
  await page.getByRole('button', { name: 'Kiosk mode off' }).click();
  await page.clock.fastForward(95000);
  await expect(main(page).getByRole('heading', { name: 'Arena Warm-Up' })).toBeVisible();
  await button(page, 'Pause').click();
  await page.clock.fastForward(95000);
  await expect(main(page).getByRole('heading', { name: 'NeuroOdyssey' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Resume run' })).toHaveCount(0);
});
