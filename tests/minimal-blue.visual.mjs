// Local-only browser check. Build first and pass the isolated output directory and phase.
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { makeSampleSite } from './site-fixture.ts';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const dir = path.resolve(process.argv[2]);
const phase = process.argv[3];
assert(['before', 'after'].includes(phase));
const out = path.resolve(import.meta.dirname, '../../docs/minimal-blue');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
const context = await browser.newContext({ locale: 'en-IN', timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce' });
const page = await context.newPage();
let fixture;
let requests = 0;
const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.route('**/*', route => {
  const url = new URL(route.request().url());
  if (url.hostname !== '127.0.0.1') return route.abort();
  if (url.pathname.endsWith('/public/site')) {
    requests++;
    return route.fulfill({ json: { success: true, data: fixture }, headers: { 'access-control-allow-origin': '*' } });
  }
  const target = path.resolve(dir, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!target.startsWith(dir + path.sep) || !fs.existsSync(target)) return route.abort();
  return route.fulfill({ path: target });
});
function sample(id, hospital) {
  const site = makeSampleSite(id, hospital ? 'HOSPITAL' : 'RETAIL');
  site.website.primaryColor = '#1D4ED8';
  site.website.accentColor = '#0284C7';
  site.website.publicUrl = 'https://fixture.test/kashi';
  site.website.heroSubtitle = 'Check the latest published stock and pharmacy details before your visit.';
  site.pharmacy.stockConfirmation = { required: true, status: hospital ? 'OVERDUE' : 'CURRENT',
    lastConfirmedAt: '2026-12-19T05:30:00.000Z', nextDueAt: '2026-12-26T05:30:00.000Z' };
  const med = site.pharmacy.medicines[0];
  site.pharmacy.medicines = [
    med,
    ...['Cetirizine', 'Zinc supplement', 'Antacid suspension'].map((name, i) => ({
      name, genericName: ['Cetirizine hydrochloride', 'Zinc sulphate', 'Magnesium hydroxide'][i],
      packing: ['10 tablets', '15 tablets', '170 ml'][i], availabilityStatus: ['LOW_STOCK','IN_STOCK','OUT_OF_STOCK'][i],
      mrp: [undefined, 41, 96.5][i], ...(hospital ? { ptr: 16, ptc: 20, manufacturer: 'Fixture Labs' } : {}),
    })),
  ];
  // This comparison retains the original path-style QR via the explicit legacy build.
  const resolution = { host: '127.0.0.1', slug: site.pharmacy.slug, templateId: id,
    publicUrl: site.website.publicUrl, siteKey: 'x'.repeat(43) };
  site.pharmacy.id = resolution.siteKey;
  Object.assign(site.website, resolution);
  return { ...site, resolution };
}
async function open(width, data) {
  fixture = data;
  await page.setViewportSize({ width, height: 930 });
  await page.goto('http://127.0.0.1:4000/');
  await page.locator('main').first().waitFor({ timeout: 6000 });
  await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
async function fits(width) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow) console.log(page.url(), await page.evaluate(() =>
    [...document.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > innerWidth + 1)
      .map(el => [el.tagName, el.className, el.getBoundingClientRect().right]).slice(-8)));
  assert.equal(overflow, 0, 'Page overflow at ' + width + 'px');
}
try {
  for (const id of ['classic-professional', 'minimal-blue']) {
    for (const width of [1280, 390]) {
      await open(width, sample(id, false));
      const name = id + '-' + width + '-';
      const shot = await page.screenshot({ fullPage: true, animations: 'disabled', path: path.join(out, name + phase + '.png') });
      if (phase === 'after' && id === 'classic-professional') {
        const baseline = fs.readFileSync(path.join(out, name + 'before.png'));
        if (shot.equals(baseline)) console.log('Classic PNG identical', width);
        else {
          // Compare every pixel. Chromium can resample photos differently at viewport tile boundaries.
          const diff = await page.evaluate(async ([first, second]) => {
            const pixels = async data => {
              const image = new Image();
              image.src = 'data:image/png;base64,' + data;
              await image.decode();
              const canvas = document.createElement('canvas');
              canvas.width = image.width;
              canvas.height = image.height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(image, 0, 0);
              return ctx.getImageData(0, 0, image.width, image.height);
            };
            const [a, b] = await Promise.all([pixels(first), pixels(second)]);
            if (a.width !== b.width || a.height !== b.height) throw Error('Classic page size changed');
            const photos = [...document.images].map(img => img.getBoundingClientRect());
            let count = 0, outside = 0, max = 0, total = 0;
            for (let i = 0; i < a.data.length; i += 4) {
              const x = i / 4 % a.width, y = Math.floor(i / 4 / a.width);
              const deltas = [0,1,2].map(c => Math.abs(a.data[i+c] - b.data[i+c]));
              if (!deltas.some(Boolean)) continue;
              if (!photos.some(rect => x >= Math.floor(rect.left) && x < Math.ceil(rect.right) &&
                  y >= Math.floor(rect.top) && y < Math.ceil(rect.bottom))) outside++;
              count++;
              max = Math.max(max, ...deltas);
              total += deltas[0] + deltas[1] + deltas[2];
            }
            return { count, outside, max, mean: total / Math.max(1, count * 3) };
          }, [baseline.toString('base64'), shot.toString('base64')]);
          console.log('Classic pixel comparison', width, diff);
          assert.equal(diff.outside, 0);
          assert(diff.mean < 2 && diff.max < 30, 'Classic photo changed beyond resampling tolerance');
        }
      }
      console.log(phase, id, width, shot.length);
    }
  }
  if (phase === 'after') {
    for (const width of [320, 375, 390, 768, 1024, 1280, 1600]) {
      for (const hospital of [false, true]) {
        const site = sample('minimal-blue', hospital);
        await open(width, site);
        await fits(width);
        if (hospital && [1280, 390].includes(width)) {
          await page.screenshot({ fullPage: true, path: path.join(out, 'hospital-' + width + '.png') });
        }
        const visible = await page.locator('body').innerText();
        assert.equal(visible.includes('24.10'), hospital);
        assert.equal(visible.includes('30.50'), hospital);
        assert.equal(visible.includes('DL2608A'), hospital);
        assert(visible.includes('UPPC-44120') && visible.includes('UP-VNS-20B-9001'));
        if (hospital) assert(visible.toLowerCase().includes('overdue'));
        const long = 'Long&Value'.repeat(35);
        site.pharmacy.address.street = long;
        site.pharmacy.licences[0].licenceNumber = long;
        site.pharmacy.pharmacists[0].fullName = long;
        site.pharmacy.medicines[0].name = long;
        site.pharmacy.medicines[0].brandName = long;
        site.pharmacy.name = long;
        site.website.heroTitle = long;
        await open(width, site);
        await fits(width);
      }
      console.log('Fits regular and long-content retail and hospital', width);
    }
    await open(390, sample('minimal-blue', true));
    const search = page.getByRole('searchbox');
    const initial = requests;
    await search.fill('micro labs');
    await search.press('Enter');
    await page.getByText('Dolo 650mg', { exact: true }).first().waitFor({ timeout: 3000 });
    await search.fill('Nothing matches');
    await page.getByText(/No medicines matched/).first().waitFor({ timeout: 3000 });
    await page.getByRole('button', { name: 'Clear search' }).click();
    await page.getByText('Antacid suspension', { exact: true }).first().waitFor({ timeout: 3000 });
    assert.equal(requests, initial);
    assert.equal(await page.locator('a[href="https://fixture.test/kashi"]').count() > 0, true);
    assert.equal(await page.locator('img[alt*="Meera"]').first().evaluate(img => img.naturalWidth > 0), true);
    await page.getByRole('combobox').selectOption('LOW_STOCK');
    assert.equal(await page.locator('tbody tr').count(), 1);
    await page.getByRole('button', { name: 'Section navigation' }).click();
    await page.getByRole('link', { name: 'Licence' }).click();
    assert.equal(new URL(page.url()).hash, '#licence');
    for (const width of [320, 390, 768, 1024]) {
      const site = sample('minimal-blue', true);
      if (width === 320) {
        site.pharmacy.name = 'VeryLongName'.repeat(15);
        site.pharmacy.licences[0].licenceNumber = 'LongNumber'.repeat(18);
        site.pharmacy.address.street = 'LongStreet'.repeat(18);
      }
      await open(width, site);
      for (const label of ['Compliance (UPFSDA)', 'Privacy Policy', 'Contact Us']) {
        await page.locator('footer').getByText(label, { exact: true }).click();
        await fits(width);
      }
    }
    const incomplete = sample('minimal-blue', false);
    incomplete.pharmacy.pharmacists[0].photoUrl = '/uploads/public/absent.jpg';
    incomplete.pharmacy.contact = { phone: '', whatsapp: '' };
    incomplete.pharmacy.medicines = [];
    incomplete.pharmacy.stockConfirmation = undefined;
    await open(320, incomplete);
    await fits(320);
    await page.locator('span.mb-portrait').waitFor({ timeout: 3000 });
    assert.equal(await page.locator('a[href^="tel:"],a[href^="https://wa.me/"]').count(), 0);
    assert((await page.locator('body').innerText()).includes('Stock list unconfirmed'));
    assert.deepEqual(errors, []);
    console.log('Keyboard search, clear, zero extra API calls, photo and canonical link passed');
  }
} finally { await browser.close(); }
