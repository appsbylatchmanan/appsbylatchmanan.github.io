// Loads every page in a real browser at 4 sizes, light and dark.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { sitemapPaths, blockGoogle } = require('./helpers');

const pages = [...sitemapPaths(), '/404.html'];

for (const url of pages) {
  test(`loads cleanly and is accessible: ${url}`, async ({ page }) => {
    const problems = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(e.message));
    const external = [];
    await blockGoogle(page);
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (!['127.0.0.1', 'docs.google.com'].includes(u.hostname)) external.push(r.url());
    });

    const res = await page.goto(url);
    expect(res.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    expect(problems, 'no errors or CSP violations').toEqual([]);
    expect(external, 'no third-party requests (privacy and battery)').toEqual([]);

    // Fonts and styles come from this site.
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Roboto Flex');

    // No sideways scrolling.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

    // axe-core: WCAG 2.2 AA + best practice.
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .disableRules(['frame-tested'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  });
}

test('skip link moves focus to the content', async ({ page }) => {
  await page.goto('/annivodates/support.html');
  await page.keyboard.press('Tab');
  const skip = page.locator('.ab-skip');
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  const inMain = await page.evaluate(() => !!document.activeElement.closest('main'));
  expect(inMain).toBe(true);
});

test('keyboard focus is always visible', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    // The ring can be on the element itself or, for the navigation, on its indicator pill.
    const outline = await page.evaluate(() => [document.activeElement, ...document.activeElement.querySelectorAll('*')]
      .some((e) => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }));
    expect(outline, `focus ring on tab stop ${i + 1}`).toBe(true);
  }
});

test('tap targets are at least 24 px', async ({ page }) => {
  for (const url of ['/', '/annivodates/', '/snapquest/support.html', '/mylittlesteps/']) {
    await page.goto(url);
    const small = await page.evaluate(() => [...document.querySelectorAll('a, button, summary')]
      .filter((e) => e.offsetParent !== null && !e.closest('p, li, td'))
      .map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 30), w: r.width, h: r.height }; })
      .filter((r) => r.w < 24 || r.h < 24));
    expect(small, url).toEqual([]);
  }
});
