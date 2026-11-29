// Checks every HTML file on disk: security, SEO basics and markup rules. No browser needed.
const { test, expect } = require('@playwright/test');
const { htmlFiles, readPage, urlFor, sitemapPaths, ROOT } = require('./helpers');
const fs = require('fs');
const path = require('path');

test.describe('every page (source)', () => {
  test.beforeEach(() => test.skip(test.info().project.name !== 'desktop-light', 'source checks run once'));
  for (const file of htmlFiles()) {
    const url = urlFor(file);
    test(`security and markup: ${url}`, () => {
      const html = readPage(file);
      expect(html, 'Content Security Policy').toContain('http-equiv="Content-Security-Policy"');
      expect(html).toContain("script-src 'self'");
      expect(html, 'referrer policy').toContain('name="referrer" content="strict-origin-when-cross-origin"');
      expect(html, 'no inline scripts').not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
      expect(html, 'no inline style attributes').not.toMatch(/\sstyle="/);
      expect(html, 'no <style> blocks').not.toMatch(/<style[\s>]/);
      expect(html, 'no insecure links').not.toMatch(/(href|src)="http:\/\//);
      expect(html).toMatch(/<html lang="en-AU"/);
      expect(html).toMatch(/<meta name="viewport" content="width=device-width, initial-scale=1/);
      expect(html, 'zooming must stay allowed').not.toMatch(/user-scalable=no|maximum-scale=1/);
      // Every link that opens a new window must not give the new page access to this one.
      for (const tag of html.match(/<a [^>]*target="_blank"[^>]*>/g) || []) {
        expect(tag).toContain('rel="noopener');
      }
      // Embedded forms are sandboxed and titled.
      for (const tag of html.match(/<iframe[^>]*>/g) || []) {
        expect(tag).toContain('sandbox="');
        expect(tag).toMatch(/title="[^"]+"/);
        expect(tag).toContain('src="https://docs.google.com/forms/');
      }
      // Every image has alt text (empty alt is fine for decoration).
      for (const tag of html.match(/<img [^>]*>/g) || []) expect(tag).toMatch(/\salt="/);
      // Exactly one h1, a title and a description.
      expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
      expect(html).toMatch(/<title>[^<]{5,}<\/title>/);
      if (!url.startsWith('/404')) expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
    });
  }

  test('sitemap lists every public page and nothing missing', () => {
    const listed = sitemapPaths();
    for (const p of listed) {
      const file = p.endsWith('/') ? path.join(ROOT, p, 'index.html') : path.join(ROOT, p);
      expect(fs.existsSync(file), `${p} in sitemap exists`).toBe(true);
    }
    const pages = htmlFiles().map(urlFor).filter((u) => u !== '/404.html');
    for (const p of pages) expect(listed, `${p} is in the sitemap`).toContain(p);
  });

  test('the old About page is gone', () => {
    expect(fs.existsSync(path.join(ROOT, 'about'))).toBe(false);
    expect(sitemapPaths()).not.toContain('/about/');
    for (const file of htmlFiles()) expect(readPage(file), urlFor(file)).not.toContain('href="/about/');
  });

  test('robots.txt points to the sitemap', () => {
    const robots = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
    expect(robots).toContain('Sitemap: https://appsbylatchmanan.github.io/sitemap.xml');
  });

  test('site script has no timers or network calls (battery)', () => {
    const js = fs.readFileSync(path.join(ROOT, 'assets', 'site.js'), 'utf8');
    expect(js).not.toMatch(/setInterval|requestAnimationFrame|fetch\(|XMLHttpRequest|addEventListener\(\s*["']scroll/);
  });
});
