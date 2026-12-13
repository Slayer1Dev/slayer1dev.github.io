import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { projects } from '../src/projects.mjs';

test('terminal handles supported commands, history, clearing, and untrusted input as text', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const log = page.getByRole('log');
  const input = page.getByRole('textbox', { name: 'Comando' });
  await expect(log).toContainText('Lucas Gabriel Barbosa');

  for (const [command, expected] of [
    ['whoami', 'Lucas Gabriel Barbosa'], ['skills', 'TypeScript'], ['projects', 'Tríade Nexus'],
    ['certifications', 'Scrimba / Coursera'], ['help', 'Comandos: whoami'],
  ]) {
    await input.fill(command);
    await input.press('Enter');
    await expect(log.locator('p').last()).toContainText(expected);
  }
  await page.getByRole('button', { name: 'projects', exact: true }).click();
  await expect(log.locator('p').last()).toHaveText(projects.map(({ name }) => name).join('\n'));
  await input.press('ArrowUp');
  await expect(input).toHaveValue('projects');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('help');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('projects');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');
  await input.fill('<em>literal</em>');
  await input.press('Enter');
  await expect(log).toContainText('<em>literal</em>');
  await expect(log).toContainText('Comando desconhecido');
  await expect(log.locator('em')).toHaveCount(0);
  await page.getByRole('button', { name: 'clear' }).click();
  await expect(log).toBeEmpty();
  expect(errors).toEqual([]);
});

test('projects expose direct static routes, preserve locale, and show only public links', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.project-card h3')).toHaveText(projects.map(({ name }) => name));
  await page.getByRole('link', { name: /Agent Board/ }).click();
  await expect(page).toHaveURL('/projects/agent-board/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Agent Board');
  await expect(page.locator('figure img')).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Slayer1Dev/agent-board');

  await page.getByRole('link', { name: 'Read in English' }).click();
  await expect(page).toHaveURL('/en/projects/agent-board/');
  await expect(page.getByRole('heading', { name: 'Architecture overview' })).toBeVisible();
  await page.getByRole('link', { name: 'All projects' }).click();
  await expect(page).toHaveURL('/en/#projetos');
  await page.getByRole('link', { name: /Makerflow/ }).click();
  await expect(page).toHaveURL('/en/projects/makerflow/');
  await expect(page.getByRole('main').getByRole('link', { name: 'GitHub' })).toHaveCount(0);
});

test('desktop, tablet, and narrow mobile content fit in both languages', async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 920 });
    for (const path of ['/', '/en/', '/projects/makerflow/', '/en/projects/makerflow/', '/projects/triade-nexus/', '/en/projects/triade-nexus/']) {
      await page.goto(path);
      await expect.poll(() => page.locator('html').evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    }
  }
});

test('mobile keyboard menu and motion preference work and axe reports no WCAG AA violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Navegação principal' });
  await menu.focus();
  await menu.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await expect(page.locator('.hero-intro h1')).toHaveCSS('animation-name', 'none');
  await page.locator('.project-card').last().scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

  for (const path of ['/', '/en/projects/agent-board/']) {
    await page.goto(path);
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(audit.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  }
});

test('project summaries and architecture stay readable without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const prefix of ['/', '/en/']) {
    await page.goto(prefix);
    await expect(page.locator('.hero-summary')).toBeVisible();
    await expect(page.locator('.project-card').last()).toBeVisible();
    await page.locator('.project-triade-nexus a').click();
    await expect(page.locator('.architecture li')).toHaveCount(3);
    await expect(page.locator('.architecture li').last()).toBeVisible();
    await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
  }
  await page.close();
});

test('orbits keep their centers and the motion control pauses all layers across pages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const orbit = page.locator('.web');
  await expect.poll(() => orbit.evaluate(el => Math.abs(el.getCTM().b))).toBeGreaterThan(.05);
  for (const layer of await page.locator('.spin').all()) {
    const offset = await layer.evaluate(el => {
      const { e, f } = el.getCTM();
      const parent = el.parentElement.getCTM();
      return Math.hypot(e - parent.e, f - parent.f);
    });
    expect(offset).toBeLessThan(.01);
  }

  const running = () => page.evaluate(() =>
    document.getAnimations().filter(a => a.playState === 'running').length);
  await page.getByRole('button', { name: 'Pausar animações' }).click();
  await expect.poll(running).toBe(0);
  await page.goto('/en/projects/triade-nexus/');
  await expect.poll(running).toBe(0);
  await page.getByRole('button', { name: 'Resume animations' }).press('Enter');
  await expect.poll(running).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(running).toBe(0);
  await expect(page.locator('.motion')).toBeHidden();
});
