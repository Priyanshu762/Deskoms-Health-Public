// Local Chromium browser & visual verification for Template 03 (Modern Clinical).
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
let siteApiCalls = 0;
const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));

await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.hostname !== '127.0.0.1') return route.abort();
  if (url.pathname.endsWith('/public/site')) {
    siteApiCalls += 1;
    return route.fulfill({
      json: { success: true, data: currentFixture },
      headers: { 'access-control-allow-origin': '*' },
    });
  }
  const target = path.resolve(dir, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!target.startsWith(dir + path.sep) || !fs.existsSync(target)) return route.abort();
  return route.fulfill({ path: target });
});

function buildFixture(hospital = false) {
  const site = makeSampleSite('modern-clinical', hospital ? 'HOSPITAL' : 'RETAIL');
  site.website.primaryColor = '#154B3B';
  site.website.accentColor = '#D2A45E';
  site.website.publicUrl = 'https://fixture.test/kashi-wellness';
  site.website.heroSubtitle =
    'Genuine prescription medicines, licensed dispensing and pharmacist guidance.';
  site.website.aboutText =
    'Serving neighbourhood patients and families in Varanasi with transparent stock availability and verified pharmacist supervision.';
  site.website.healthInfoText =
    'Always complete your prescribed course and verify batch and expiry details before consumption.';
  site.pharmacy.stockConfirmation = {
    required: true,
    status: hospital ? 'OVERDUE' : 'CURRENT',
    lastConfirmedAt: '2026-12-24T05:30:00.000Z',
    nextDueAt: '2026-12-31T05:30:00.000Z',
  };
  const firstMed = site.pharmacy.medicines[0];
  site.pharmacy.medicines = [
    firstMed,
    {
      serialNumber: 2,
      units: 'Tablets',
      name: 'Cetirizine 10mg',
      brandName: 'Okacet 10mg',
      genericName: 'Cetirizine Hydrochloride IP 10mg',
      packing: '1x10 Tabs',
      strength: '10mg',
      category: 'Allergy',
      scheduleType: 'SCHEDULE_H',
      storageCondition: 'Store below 30°C',
      availabilityStatus: 'LOW_STOCK',
      totalUnits: 10,
      currentStock: hospital ? 14 : undefined,
      batchNo: hospital ? 'OK2609B' : undefined,
      expiryDate: hospital ? '2027-11' : undefined,
      ptr: hospital ? 14.5 : undefined,
      ptc: hospital ? 18.0 : undefined,
      mrp: 20.5,
      manufacturer: hospital ? 'Cipla Ltd' : undefined,
      lastUpdatedAt: '2026-12-24T05:30:00.000Z',
    },
    {
      serialNumber: 3,
      units: 'Capsules',
      name: 'Pan-D Capsule',
      brandName: 'Pan-D Capsule',
      genericName: 'Pantoprazole 40mg + Domperidone 30mg',
      packing: '1x15 Caps',
      strength: '40mg + 30mg',
      category: 'Gastro',
      scheduleType: 'SCHEDULE_H',
      storageCondition: 'Cool dry place',
      availabilityStatus: 'IN_STOCK',
      totalUnits: 15,
      currentStock: hospital ? 64 : undefined,
      batchNo: hospital ? 'PD2611C' : undefined,
      expiryDate: hospital ? '2028-05' : undefined,
      ptr: hospital ? 152.0 : undefined,
      ptc: hospital ? 195.0 : undefined,
      mrp: 210.0,
      manufacturer: hospital ? 'Alkem Laboratories' : undefined,
      lastUpdatedAt: '2026-12-24T05:30:00.000Z',
    },
    {
      serialNumber: 4,
      units: 'Syrup',
      name: 'Antacid Suspension',
      brandName: 'Gelusil MPS Liquid',
      genericName: 'Activated Dimethicone + Aluminium Hydroxide',
      packing: '200 ml Bottle',
      strength: '200 ml',
      category: 'Gastro',
      scheduleType: 'OTC',
      availabilityStatus: 'OUT_OF_STOCK',
      totalUnits: 1,
      currentStock: hospital ? 0 : undefined,
      batchNo: hospital ? 'GM2507D' : undefined,
      expiryDate: hospital ? '2027-07' : undefined,
      ptr: hospital ? 76.0 : undefined,
      ptc: hospital ? 96.5 : undefined,
      mrp: 112.0,
      manufacturer: hospital ? 'Pfizer Ltd' : undefined,
      lastUpdatedAt: '2026-12-24T05:30:00.000Z',
    },
  ];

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

async function openSite(width, siteData) {
  currentFixture = siteData;
  await page.setViewportSize({ width, height: 900 });
  await page.goto('http://127.0.0.1:4000/');
  await page.locator('.mc03 main').first().waitFor({ timeout: 6000 });
  await page.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

async function assertNoOverflow(width) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  if (overflow > 0) {
    const culprits = await page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
        .map((el) => [el.tagName, el.className, Math.round(el.getBoundingClientRect().right)])
        .slice(0, 8),
    );
    console.error(`Overflow at ${width}px:`, culprits);
  }
  assert.equal(overflow, 0, `Horizontal overflow detected at ${width}px`);
}

try {
  // 1. Viewport matrix: 320, 390, 768, 1024, 1280, 1440, 1600 (Retail & Hospital + Long strings)
  const widths = [320, 390, 768, 1024, 1440, 1600];
  for (const width of widths) {
    for (const hospital of [false, true]) {
      const site = buildFixture(hospital);
      await openSite(width, site);
      await assertNoOverflow(width);

      // Capture required 1440px desktop & 390px mobile screenshots for Retail & Hospital
      if ([1440, 390].includes(width)) {
        const filename = `modern-clinical-${hospital ? 'hospital' : 'retail'}-${width}.png`;
        await page.screenshot({
          fullPage: true,
          animations: 'disabled',
          path: path.join(outDir, filename),
        });
      }

      const bodyText = await page.locator('body').innerText();
      assert.equal(bodyText.includes('24.10'), hospital);
      assert.equal(bodyText.includes('30.50'), hospital);
      assert.equal(bodyText.includes('DL2608A'), hospital);
      assert(bodyText.includes('UP-VNS-20B-9001') && bodyText.includes('UPPC-44120'));
      if (hospital) assert(bodyText.toLowerCase().includes('overdue'));

      // Stress-test long Indian store names, addresses, licence IDs, medicine names
      if (width === 320 || width === 1440) {
        const longText = 'ShriKashiVishwanathLongPharmacyNameWithoutBreaks_';
        site.pharmacy.name = longText.repeat(3);
        site.pharmacy.address.street = longText.repeat(4);
        site.pharmacy.licences[0].licenceNumber = 'UP-VNS-20B-' + '9'.repeat(60);
        site.pharmacy.pharmacists[0].fullName = 'Dr. ' + longText.repeat(2);
        site.pharmacy.medicines[0].brandName = longText.repeat(2);
        await openSite(width, site);
        await assertNoOverflow(width);
      }
    }
    console.log(`Viewport ${width}px (retail + hospital) passed zero overflow`);
  }

  // 2. Interactive checks on Mobile 390px: search, no-results, reset, filter, mobile menu & subpages
  await openSite(390, buildFixture(true));
  const initialCalls = siteApiCalls;
  const searchBox = page.getByRole('searchbox', { name: 'Search medicines' });
  await searchBox.fill('Micro Labs');
  await searchBox.press('Enter');
  await page.getByText('Dolo 650mg').first().waitFor({ timeout: 3000 });
  assert.equal(await page.locator('tbody tr').count(), 1);

  await searchBox.fill('NonExistentSaltXYZ');
  await page.getByText(/No medicines matched your search/i).first().waitFor({ timeout: 3000 });
  await page.getByRole('button', { name: 'Clear search & filters' }).click();
  await page.getByText('Gelusil MPS Liquid').first().waitFor({ timeout: 3000 });

  await page.getByRole('combobox', { name: 'Filter medicines by availability' }).selectOption('LOW_STOCK');
  assert.equal(await page.locator('tbody tr').count(), 1);
  await page.getByRole('button', { name: 'Reset' }).click();
  assert.equal(await page.locator('tbody tr').count(), 4);
  assert.equal(siteApiCalls, initialCalls, 'Search/filter triggered unexpected network calls');

  // Verify QR SVG & website link + pharmacist real photo
  assert.equal(
    await page.locator('.mc-qr-box a[href="https://fixture.test/kashi-wellness"]').count() > 0,
    true,
  );
  assert.equal(
    await page.locator('img.mc-portrait').first().evaluate((img) => img.naturalWidth > 0),
    true,
  );

  // Mobile navigation toggle -> section jump
  await page.getByRole('button', { name: /navigation menu/i }).click();
  await page.locator('#mc-primary-nav').getByRole('link', { name: 'Pharmacy Information' }).click();
  assert.equal(new URL(page.url()).hash, '#pharmacy-info');

  // Subpages at 320px & 1024px
  for (const w of [320, 1024]) {
    await openSite(w, buildFixture(true));
    for (const label of ['Compliance (UPFSDA)', 'Privacy Policy', 'Contact Us']) {
      await page.locator('footer').getByText(label, { exact: true }).click();
      await assertNoOverflow(w);
    }
  }

  // 3. Missing photo / missing phone / empty inventory edge case at 320px
  const sparse = buildFixture(false);
  sparse.pharmacy.pharmacists[0].photoUrl = '/uploads/public/missing-file.jpg';
  sparse.pharmacy.contact = { phone: '', whatsapp: '' };
  sparse.pharmacy.medicines = [];
  sparse.pharmacy.stockConfirmation = undefined;
  await openSite(320, sparse);
  await assertNoOverflow(320);
  await page.locator('span.mc-portrait').waitFor({ timeout: 3000 });
  assert.equal(await page.locator('a[href^="tel:"],a[href^="https://wa.me/"]').count(), 0);
  assert((await page.locator('body').innerText()).includes('Stock list unconfirmed'));

  assert.deepEqual(pageErrors, []);
  console.log('All Template 03 Chromium interactive, responsive & screenshot checks passed.');
} finally {
  await browser.close();
}
