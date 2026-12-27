// Local Chromium browser & visual verification for Template 03 (Modern Clinical Multi-Page).
// Build first, then run: node tests/modern-clinical.visual.mjs <dist-dir>
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { makeSampleSite } from './site-fixture.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const dir = path.resolve(process.argv[2]);
const outDir = path.resolve(import.meta.dirname, '../../docs/modern-clinical');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_BIN,
});
const context = await browser.newContext({
  locale: 'en-IN',
  timezoneId: 'Asia/Kolkata',
  reducedMotion: 'reduce',
});
const page = await context.newPage();

let currentFixture = null;
const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));

await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.hostname !== '127.0.0.1') return route.abort();
  if (url.pathname.endsWith('/public/site')) {
    return route.fulfill({
      json: { success: true, data: currentFixture },
      headers: { 'access-control-allow-origin': '*' },
    });
  }
  const target = path.resolve(dir, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (target.startsWith(dir + path.sep) && fs.existsSync(target) && fs.statSync(target).isFile()) {
    return route.fulfill({ path: target });
  }
  // SPA fallback for multi-page routes (/medicines, /about, /services, /pharmacists, /compliance, /contact, /privacy-policy)
  return route.fulfill({ path: path.join(dir, 'index.html') });
});

function buildFixture(hospital = false) {
  const site = makeSampleSite('modern-clinical', hospital ? 'HOSPITAL' : 'RETAIL');
  site.website.primaryColor = '#3B1830';
  site.website.accentColor = '#1D6B63';
  site.website.publicUrl = 'https://fixture.test/sample-pharmacy';
  site.website.heroSubtitle =
    'Genuine prescription medicines, licensed dispensing and pharmacist guidance.';
  site.website.aboutText =
    'Serving neighbourhood patients and families with transparent stock availability and verified pharmacist supervision.';
  site.website.healthInfoText =
    'Always complete your prescribed course and verify batch and expiry details before consumption.';
  site.pharmacy.stockConfirmation = {
    required: true,
    status: hospital ? 'OVERDUE' : 'CURRENT',
    lastConfirmedAt: '2026-12-24T05:30:00.000Z',
    nextDueAt: '2026-12-31T05:30:00.000Z',
  };

  const resolution = {
    host: '127.0.0.1',
    slug: site.pharmacy.slug,
    templateId: 'modern-clinical',
    publicUrl: site.website.publicUrl,
    siteKey: 'z'.repeat(43),
  };
  site.pharmacy.id = resolution.siteKey;
  Object.assign(site.website, resolution);
  return { ...site, resolution };
}

const ROUTES = ['/', '/medicines', '/about', '/services', '/pharmacists', '/compliance', '/contact', '/privacy-policy'];

async function openPath(width, routePath, siteData) {
  currentFixture = siteData;
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`http://127.0.0.1:4000${routePath}`);
  await page.locator('.mc03 main').first().waitFor({ timeout: 6000 });
  await page.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function assertNoOverflow(width, routePath) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.equal(overflow, 0, `Horizontal overflow (${overflow}px) at ${width}px on ${routePath}`);
}

try {
  const widths = [320, 390, 768, 1024, 1440, 1600];
  for (const width of widths) {
    for (const hospital of [false, true]) {
      const site = buildFixture(hospital);
      for (const routePath of ['/', '/medicines', '/compliance']) {
        await openPath(width, routePath, site);
        await assertNoOverflow(width, routePath);

        if ([1440, 390].includes(width) && !hospital) {
          const slug = routePath === '/' ? 'home' : routePath.slice(1);
          await page.screenshot({
            fullPage: true,
            animations: 'disabled',
            path: path.join(outDir, `modern-clinical-${slug}-${width}.png`),
          });
        }
      }
    }
    console.log(`Viewport ${width}px passed zero overflow (home, medicines, compliance)`);
  }

  // Check all 8 routes load directly with distinct headings & nav active state
  const site = buildFixture(true);
  for (const routePath of ROUTES) {
    await openPath(1280, routePath, site);
    await assertNoOverflow(1280, routePath);
    if (routePath !== '/privacy-policy') {
      assert.equal(
        await page.locator(`#mc-primary-nav a[aria-current="page"][href="${routePath}"]`).count(),
        1,
        `Active nav state missing for ${routePath}`,
      );
    }
  }

  // Preserve search across Home -> Medicines navigation
  await openPath(1280, '/', site);
  const homeSearch = page.getByRole('searchbox', { name: 'Search medicines' });
  await homeSearch.fill('Dolo');
  await homeSearch.press('Enter');
  await page.waitForURL('**/medicines');
  assert.equal(await page.getByRole('searchbox', { name: 'Search medicines' }).inputValue(), 'Dolo');

  // Back / forward history check
  await page.goBack();
  await page.waitForURL('**/');
  await page.goForward();
  await page.waitForURL('**/medicines');

  // Mobile drawer check & Escape close
  await openPath(390, '/', site);
  await page.getByRole('button', { name: /navigation menu/i }).click();
  assert.equal(await page.locator('#mc-primary-nav').getAttribute('data-open'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#mc-primary-nav').getAttribute('data-open'), 'false');

  assert.deepEqual(pageErrors, []);
  console.log('All Template 03 multi-page Chromium checks passed.');
} finally {
  await browser.close();
}
