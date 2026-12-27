import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicSite, loadPharmacySiteData, resolveApiBase, submitPharmacyContactInquiry, validSite } from './services/pharmacy-data.js';
import { parsePublicPage } from './engine/PublicRouterContext.js';
import { authorizedPreview } from './engine/preview.js';
import { makeSampleSite } from '../tests/site-fixture.js';

const host = 'alpha.health.test';
function bound() {
  const site = makeSampleSite('minimal-blue');
  const siteKey = 'a'.repeat(43);
  const resolution = { host, siteKey, templateId: site.website.templateId,
    slug: site.pharmacy.slug, publicUrl: 'https://' + host };
  return { ...site, pharmacy: { ...site.pharmacy, id: siteKey }, website: { ...site.website, ...resolution }, resolution };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Host-bound public website', () => {
  it('loads the same-origin endpoint without tenant selectors and rejects a cross-host response', async () => {
    const fetchFn = vi.fn(async () => Response.json({ success: true, data: bound() }));
    const options = { apiBase: '/api/v1', hostname: host, fetchFn };
    expect(await fetchPublicSite(options)).toEqual(bound());
    expect(fetchFn).toHaveBeenCalledWith('/api/v1/public/site', expect.objectContaining({
      headers: {}, credentials: 'omit', redirect: 'error', cache: 'no-store',
    }));
    expect(await fetchPublicSite({ ...options, hostname: 'beta.health.test' })).toBeNull();
    expect(await fetchPublicSite({ ...options, fetchFn: async () => new Response(null, { status: 404 }) })).toBeNull();
  });

  it('fails closed for missing or mixed bindings, unapproved templates, stale status and wrong QR URLs', () => {
    for (const field of ['siteKey', 'host', 'templateId', 'slug', 'publicUrl', 'status']) {
      const site = bound();
      Object.assign(site.website, { [field]: 'other' });
      expect(validSite(site, host)).toBe(false);
    }
    const site = bound();
    site.pharmacy.id = 'other';
    expect(validSite(site, host)).toBe(false);
    expect(validSite({ ...bound(), resolution: undefined } as never, host)).toBe(false);
  });

  it('binds contact submission to the rendered site and refuses stale sessions', async () => {
    vi.stubEnv('VITE_API_URL', '');
    const site = bound();
    const fetchFn = vi.fn(async () => Response.json({ success: true, data: { id: 'ref', resolution: site.resolution } }));
    vi.stubGlobal('fetch', fetchFn);
    vi.stubGlobal('window', { location: { hostname: host } });
    const payload = { visitorName: 'Test visitor', phone: '919999999999', message: 'Opening times' };
    await submitPharmacyContactInquiry(payload, site);
    expect(fetchFn).toHaveBeenCalledWith('/api/v1/public/inquiries', expect.objectContaining({
      headers: expect.objectContaining({ 'x-public-site-key': site.pharmacy.id }),
    }));
    vi.stubGlobal('window', { location: { hostname: 'beta.health.test' } });
    await expect(submitPharmacyContactInquiry(payload, site)).rejects.toThrow();
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('requires the dedicated framed preview, exact portal origin and exact parent', () => {
    const parent = {};
    const location = { origin: 'http://localhost:5175', search: '?preview=1' };
    vi.stubGlobal('window', { location, parent });
    const event = { origin: 'http://localhost:5174', source: parent,
      data: { type: 'DESKOMS_PREVIEW_DATA', payload: bound() } } as MessageEvent;
    expect(authorizedPreview(event)).toBeTruthy();
    expect(authorizedPreview({ ...event, origin: 'https://evil.test' })).toBeFalsy();
    expect(authorizedPreview({ ...event, source: null })).toBeFalsy();
    location.origin = 'https://' + host;
    expect(authorizedPreview(event)).toBeFalsy();
  });
  it('parses /compliance, /privacy-policy, /contact, query ?page, and hash routes cleanly', () => {
    expect(parsePublicPage('/')).toBe('home');
    expect(parsePublicPage('/compliance')).toBe('compliance');
    expect(parsePublicPage('/privacy-policy')).toBe('privacy-policy');
    expect(parsePublicPage('/contact')).toBe('contact');
    expect(parsePublicPage('/', '?preview=1&page=compliance')).toBe('compliance');
    expect(parsePublicPage('/', '', '#/privacy-policy')).toBe('privacy-policy');

    // Extended multi-page routes are opt-in only (Templates 01/02 keep falling back to home).
    for (const seg of ['medicines', 'about', 'services', 'pharmacists'] as const) {
      expect(parsePublicPage(`/${seg}`)).toBe('home');
      expect(parsePublicPage(`/${seg}`, '', '', true)).toBe(seg);
      expect(parsePublicPage('/', `?preview=1&page=${seg}`, '', true)).toBe(seg);
      expect(parsePublicPage('/', '', `#/${seg}`, true)).toBe(seg);
    }
    expect(parsePublicPage('/unknown-route', '', '', true)).toBe('home');
  });

  it('uses VITE_API_URL when configured and falls back to same-origin /api/v1', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.deskoms.com/api/v1/');
    expect(resolveApiBase()).toBe('https://api.deskoms.com/api/v1');

    const site = bound();
    const fetchFn = vi.fn(async () => Response.json({ success: true, data: site }));
    vi.stubGlobal('fetch', fetchFn);
    vi.stubGlobal('window', { location: { hostname: host } });

    expect(await loadPharmacySiteData()).toEqual(site);
    expect(fetchFn).toHaveBeenCalledWith('https://api.deskoms.com/api/v1/public/site', expect.objectContaining({
      credentials: 'omit',
      redirect: 'error',
    }));

    vi.stubEnv('VITE_API_URL', '');
    expect(resolveApiBase()).toBe('/api/v1');
    vi.unstubAllEnvs();
  });

  it('accepts localhost:port binding in dev mode', () => {
    const localHost = 'localhost:5175';
    const site = makeSampleSite('minimal-blue');
    const siteKey = 'b'.repeat(43);
    const resolution = {
      host: localHost,
      siteKey,
      templateId: site.website.templateId,
      slug: site.pharmacy.slug,
      publicUrl: 'http://' + localHost,
    };
    const boundLocal = {
      ...site,
      pharmacy: { ...site.pharmacy, id: siteKey },
      website: { ...site.website, ...resolution },
      resolution,
    };
    expect(validSite(boundLocal, localHost)).toBe(true);
    expect(validSite(boundLocal, 'localhost:5176')).toBe(false);
  });

  it('rejects default-port mismatch in publicUrl and forwards AbortSignal', async () => {
    const localHost = 'localhost:5175';
    const site = makeSampleSite('minimal-blue');
    const siteKey = 'c'.repeat(43);
    const resolution = {
      host: localHost,
      siteKey,
      templateId: site.website.templateId,
      slug: site.pharmacy.slug,
      publicUrl: 'http://localhost:80',
    };
    const badDefaultPort = {
      ...site,
      pharmacy: { ...site.pharmacy, id: siteKey },
      website: { ...site.website, ...resolution },
      resolution,
    };
    expect(validSite(badDefaultPort, localHost)).toBe(false);

    const controller = new AbortController();
    const fetchFn = vi.fn(async () => Response.json({ success: true, data: bound() }));
    await fetchPublicSite({
      apiBase: '/api/v1',
      hostname: host,
      fetchFn,
      signal: controller.signal,
    });
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/v1/public/site',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });
});
