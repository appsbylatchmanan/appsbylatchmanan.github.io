const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SITE = 'https://appsbylatchmanan.github.io';

/** Every page listed in sitemap.xml, as a local path ("/annivodates/"). */
function sitemapPaths() {
  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
}

/** Every HTML file in the site, as a local path. */
function htmlFiles() {
  const out = [];
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      if (['.git', 'tests', 'node_modules'].includes(name)) continue;
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.html')) out.push(full);
    }
  };
  walk(ROOT);
  return out;
}

function readPage(file) { return fs.readFileSync(file, 'utf8'); }

/** Local URL path for a file on disk. */
function urlFor(file) {
  let rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
}

/** Google Forms is outside the site; tests never contact it. */
async function blockGoogle(page) {
  await page.route(/docs\.google\.com/, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Form</title><p>Form</p>' }));
}

module.exports = { ROOT, SITE, sitemapPaths, htmlFiles, readPage, urlFor, blockGoogle };
