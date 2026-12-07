// The cookie choice: Google Tag Manager (GTM-KXF9L2VF) loads only after Accept.
const { test, expect } = require('@playwright/test');

const GTM = /googletagmanager\.com\/gtm\.js\?id=GTM-KXF9L2VF/;

async function watchGoogle(page) {
  const hits = [];
  // Never contact Google in tests: answer the GTM request with an empty script.
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
    hits.push(route.request().url());
    route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* stub */' });
  });
  return hits;
}

test('first visit asks, and nothing loads from Google before a choice', async ({ page }) => {
  const hits = await watchGoogle(page);
  await page.goto('/');
  const box = page.getByRole('region', { name: 'Your privacy choices' });
  await expect(box).toBeVisible();
  // Accept and Decline are an equal choice: same size and colour.
  const look = (name) => box.getByRole('button', { name }).evaluate((b) => { const s = getComputedStyle(b); const r = b.getBoundingClientRect(); return [s.backgroundColor, s.color, Math.round(r.width), Math.round(r.height)].join(); });
  expect(await look('Accept')).toBe(await look('Decline'));
  await page.waitForLoadState('networkidle');
  expect(hits).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe('');
});

test('Decline: no Google, the banner stays away on the next page', async ({ page }) => {
  const hits = await watchGoogle(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.locator('.ab-consent')).toBeHidden();
  await page.goto('/datekeep/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.ab-consent')).toBeHidden();
  expect(hits).toEqual([]);
});

test('Accept: Google Tag Manager loads now and on later pages', async ({ page }) => {
  const hits = await watchGoogle(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Accept' }).click();
  await expect(page.locator('.ab-consent')).toBeHidden();
  await expect.poll(() => hits.some((u) => GTM.test(u))).toBe(true);
  const consent = await page.evaluate(() => JSON.stringify(window.dataLayer));
  expect(consent).toContain('"analytics_storage":"granted"');
  expect(consent).toContain('"ad_storage":"denied"');
  hits.length = 0;
  await page.goto('/snapquest/');
  await expect.poll(() => hits.some((u) => GTM.test(u))).toBe(true);
  await expect(page.locator('.ab-consent')).toBeHidden();
});

test('Website privacy page lets people change their choice', async ({ page }) => {
  await watchGoogle(page);
  await page.goto('/privacy/');
  await page.getByRole('button', { name: 'Decline' }).click();
  await expect(page.getByRole('status')).toHaveText('Your choice: analytics off.');
  await page.getByRole('button', { name: 'Change your cookie choice' }).click();
  await expect(page.locator('.ab-consent')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accept' })).toBeFocused();
});
