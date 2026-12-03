// What a visitor does: move around the site, open each app, read help, reach the feedback form.
const { test, expect } = require('@playwright/test');
const { blockGoogle } = require('./helpers');

const APPS = [
  { name: 'My Little Steps', home: '/mylittlesteps/', tabs: ['Home', 'Support', 'Privacy', 'Accessibility', 'Feedback'] },
  { name: 'SnapQuest', home: '/snapquest/', tabs: ['Home', 'Support', 'Privacy', 'Community rules', 'Feedback'] },
  { name: 'DateKeep', home: '/datekeep/', tabs: ['Home', 'Support', 'Privacy', 'Accessibility', 'Feedback'] },
];

const isPhone = (testInfo) => testInfo.project.name.startsWith('phone');

test('main navigation: All apps, Accessibility, Contact', async ({ page }, testInfo) => {
  await blockGoogle(page);
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav).toBeVisible();
  // Phones get a bottom navigation bar; tablets and desktops a side rail.
  const box = await nav.boundingBox();
  if (isPhone(testInfo)) expect(box.y).toBeGreaterThan(600);
  else expect(box.x).toBeLessThan(5);

  await expect(nav.getByRole('link', { name: 'All apps' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Accessibility' }).click();
  await expect(page).toHaveURL(/\/accessibility\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/feedback\/$/);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'All apps' }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:8765\/$/);
  await expect(page.locator('main nav, nav[aria-label="About"]')).toHaveCount(0);
});

test('home page lists every app and the About us section', async ({ page }) => {
  await page.goto('/');
  for (const app of APPS) {
    const card = page.locator('.ab-app-card', { has: page.getByRole('heading', { name: app.name }) });
    await expect(card).toBeVisible();
    await expect(card.getByRole('link', { name: `About ${app.name}` })).toHaveAttribute('href', app.home);
  }
  await expect(page.getByRole('heading', { name: 'About us' })).toBeVisible();
  // DateKeep is on the App Store (3 Dec 2026): no "Coming soon" on its card.
  // Home cards never carry App Store links; the app's own pages do.
  const datekeep = page.locator('.ab-app-card', { has: page.getByRole('heading', { name: 'DateKeep' }) });
  await expect(datekeep.locator('.ab-app-card__status')).toHaveCount(0);
  await expect(datekeep.locator('a[href*="apps.apple.com"]')).toHaveCount(0);
});

test('DateKeep links to its App Store page', async ({ page }) => {
  await page.goto('/datekeep/');
  await expect(page.locator('.ab-hero__soon')).toHaveCount(0);
  const store = page.getByRole('link', { name: 'Download on the App Store' });
  await expect(store).toHaveAttribute('href', 'https://apps.apple.com/app/id6841525516');
  await expect(page.getByRole('link', { name: 'Get DateKeep' })).toHaveAttribute('href', 'https://apps.apple.com/app/id6841525516');
  await expect(page.locator('meta[name="apple-itunes-app"]')).toHaveAttribute('content', 'app-id=6841525516');
});

test('every app site: tabs work and mark the current page', async ({ page }) => {
  await blockGoogle(page);
  for (const app of APPS) {
    await page.goto('/');
    await page.locator('.ab-app-card', { has: page.getByRole('heading', { name: app.name }) })
      .getByRole('link', { name: `About ${app.name}` }).click();
    await expect(page).toHaveURL(new RegExp(app.home.replace(/\//g, '\\/') + '$'));
    const tabs = page.getByRole('navigation', { name: app.name });
    for (const label of app.tabs) {
      const link = tabs.getByRole('link', { name: label, exact: true });
      await link.click();
      await expect(tabs.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // The app's own colour scheme is used on all of its pages.
      expect(await page.locator('html').getAttribute('data-app')).not.toBe('studio');
    }
  }
});

test('current tab is scrolled into view on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/datekeep/feedback.html');
  const current = page.locator('.ab-tabs [aria-current="page"]');
  await expect(current).toBeInViewport();
});

test('FAQ answers open and close with mouse and keyboard', async ({ page }) => {
  for (const url of ['/datekeep/support.html', '/mylittlesteps/support/']) {
    await page.goto(url);
    const first = page.locator('details').first();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(first).not.toHaveAttribute('open', '');
  }
});

test('feedback pages: embedded form and "open in a new window" link', async ({ page }) => {
  await blockGoogle(page);
  for (const url of ['/feedback/', '/datekeep/feedback.html', '/snapquest/feedback.html', '/mylittlesteps/feedback/']) {
    await page.goto(url);
    const frame = page.locator('iframe.ab-form-frame');
    await expect(frame).toHaveAttribute('sandbox', /allow-forms/);
    await expect(frame).toHaveAttribute('title', /form/i);
    const open = page.getByRole('link', { name: /open the form/i });
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).toHaveAttribute('rel', /noopener/);
    await expect(open).toHaveAttribute('href', /^https:\/\/docs\.google\.com\/forms\//);
  }
});

test('in-page links work: "See how it works" and help links', async ({ page }) => {
  await page.goto('/datekeep/');
  await page.getByRole('link', { name: 'See how it works' }).click();
  await expect(page).toHaveURL(/#how$/);
  await expect(page.getByRole('heading', { name: 'How it works' })).toBeInViewport();
  await page.getByRole('link', { name: 'Support page' }).click();
  await expect(page).toHaveURL(/support\.html$/);
});

test('every internal link on every page leads to a real page', async ({ page, request }) => {
  test.skip(test.info().project.name !== 'desktop-light', 'one crawl is enough');
  const seen = new Set();
  const queue = ['/', '/404.html'];
  const broken = [];
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    await page.goto(url);
    const links = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
    for (let href of links) {
      if (/^(https?:|mailto:)/.test(href) && !href.startsWith('https://appsbylatchmanan.github.io')) continue;
      href = href.replace('https://appsbylatchmanan.github.io', '');
      const [p, hash] = href.split('#');
      const target = new URL(p || url, 'http://127.0.0.1:8765' + url).pathname;
      const res = await request.get(target);
      if (res.status() !== 200) broken.push(`${url} -> ${href} (${res.status()})`);
      if (hash) {
        await page.goto(target);
        if (await page.locator(`[id="${hash}"]`).count() === 0) broken.push(`${url} -> ${href} (no #${hash})`);
        await page.goto(url);
      }
      if (!seen.has(target) && /\/$|\.html$/.test(target)) queue.push(target);
    }
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(20);
});

test('the removed About page is not served', async ({ request }) => {
  const res = await request.get('/about/');
  expect(res.status()).toBe(404);
});

test('404 page helps people find their way', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('main a[href="/"]').first()).toBeVisible();
});

test('footer year and scrolled app bar', async ({ page }, testInfo) => {
  await page.goto('/datekeep/privacy.html');
  await expect(page.locator('.ab-year').first()).toHaveText(/^2026(–\d{4})?$/);
  for (const name of ['Website privacy', 'Accessibility', 'Disclaimer', 'Copyright']) {
    await expect(page.locator('footer').getByRole('link', { name })).toBeVisible();
  }
  if (isPhone(testInfo)) {
    const bar = page.locator('.ab-topbar');
    await expect(bar).not.toHaveClass(/is-scrolled/);
    await page.mouse.wheel(0, 600);
    await expect(bar).toHaveClass(/is-scrolled/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar).not.toHaveClass(/is-scrolled/);
  }
});

test('follows the device light or dark setting', async ({ page }, testInfo) => {
  await page.goto('/datekeep/');
  const bg = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.background = 'var(--md-sys-color-surface)';
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  });
  const [r, g, b] = bg.match(/\d+/g).map(Number);
  const light = (r + g + b) / 3 > 128;
  expect(light).toBe(!testInfo.project.name.includes('dark'));
});

test('respects Reduce Motion', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8765/');
  const d = await page.evaluate(() => getComputedStyle(document.querySelector('.ab-btn, a')).transitionDuration);
  expect(parseFloat(d)).toBeLessThanOrEqual(0.001);
  await ctx.close();
});

test('text can be zoomed to 200% without losing content', async ({ page }) => {
  await page.goto('/datekeep/');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('pages are light (good for battery and slow connections)', async ({ page }) => {
  const sizes = [];
  page.on('response', async (r) => {
    try { sizes.push((await r.body()).length); } catch { /* redirects have no body */ }
  });
  await page.goto('/datekeep/');
  await page.waitForLoadState('networkidle');
  const total = sizes.reduce((a, b) => a + b, 0);
  expect(total, `${Math.round(total / 1024)} KB`).toBeLessThan(400 * 1024);
});
