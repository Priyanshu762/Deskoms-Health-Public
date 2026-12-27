// Node 26. All browser requests are intercepted. No DNS, deployment or real customer data.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { makeSampleSite } from './site-fixture.ts';
const { chromium } = createRequire(import.meta.url)(process.env.PW_CORE || 'playwright-core');
const root = path.resolve(process.argv[2]);
const files = fs.readdirSync(root, { recursive: true }).filter(file => /\.(html|js)$/.test(file));
assert(files.length >= 2);
for (const file of files) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!source.includes('NEVER-EMBED-ME'), 'Unexpected fixture build metadata in ' + file);
}
function fixture(slug, templateId) {
  const site = makeSampleSite(templateId, 'RETAIL');
  const host = slug + '.health.example.test';
  const siteKey = slug[0].repeat(43);
  const resolution = { host, slug, templateId, siteKey, publicUrl: 'https://' + host };
  Object.assign(site.pharmacy, { name: slug + ' pharmacy', slug, id: siteKey });
  Object.assign(site.website, resolution, { heroTitle: site.pharmacy.name });
  return { ...site, resolution };
}
const alpha = fixture('alpha', 'classic-professional');
const beta = fixture('beta', 'minimal-blue');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (!url.host.endsWith('.health.example.test')) return route.abort();
    if (url.pathname === '/api/v1/public/site') {
      assert(!req.headers()['x-site-id'] && !req.headers()['x-site-host'] && !url.search);
      const data = url.hostname === beta.resolution.host ? beta : alpha;
      return route.fulfill({ json: { success: true, data } });
    }
    const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    return file.startsWith(root + path.sep) && fs.existsSync(file) ? route.fulfill({ path: file }) : route.abort();
  });
  for (const data of [alpha, beta]) {
    await page.goto(data.website.publicUrl + '/?templateId=dark-modern&preview=1');
    await page.locator('main').first().waitFor({ timeout: 4000 });
    await page.evaluate(payload => window.postMessage({ type: 'DESKOMS_PREVIEW_DATA', payload }, '*'),
      data === alpha ? beta : alpha);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert((await page.title()).includes(data.pharmacy.name));
    assert.equal(await page.locator('.mb02').count(), data === beta ? 1 : 0);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), data.website.publicUrl);
  }
  await page.goto('https://wrong.health.example.test/');
  await page.getByText('Website Not Configured').waitFor({ timeout: 4000 });
  assert.equal(await page.locator('main,link[rel=canonical]').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Generic bundle clean. Two hosts, template isolation, metadata, forged preview and mismatched site passed.');
} finally { await browser.close(); }
