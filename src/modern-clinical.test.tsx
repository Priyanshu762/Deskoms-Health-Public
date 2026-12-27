import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { describe, expect, it } from 'vitest';
import { makeSampleSite } from '../tests/site-fixture.js';
import { TEMPLATE_REGISTRY, TemplateRenderer } from './engine/TemplateRenderer.js';
import type { PublicPage } from './engine/PublicRouterContext.js';
import { TEMPLATE_IDS } from './shared/config.js';
import { accessibleBrandColor, TEMPLATE_03_DEFAULTS } from './templates/pharmacy/modern-clinical/helpers.js';

const fixture = (storeType: 'RETAIL' | 'HOSPITAL' = 'RETAIL') => {
  const site = makeSampleSite('modern-clinical', storeType);
  site.website.primaryColor = TEMPLATE_03_DEFAULTS.forest;
  site.website.accentColor = TEMPLATE_03_DEFAULTS.amber;
  return site;
};

function render(site: ReturnType<typeof fixture>, page: PublicPage = 'home') {
  return renderToStaticMarkup(<TemplateRenderer data={site} initialPage={page} />);
}

function dom(html: string) {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
}

describe('Template 03 · Modern Clinical (Premium Neighbourhood Pharmacy)', () => {
  it('retains stable template registry ID and preserves clinical/diagnostic routing', () => {
    expect(Object.keys(TEMPLATE_REGISTRY).sort()).toEqual([...TEMPLATE_IDS].sort());
    const site = fixture('RETAIL');
    const html = render(site);
    expect(html).toContain('class="mc03"');
    expect(html).toContain('Find a medicine');

    for (const type of ['CLINIC', 'DIAGNOSTIC', 'HOSPITAL'] as const) {
      const clinical = fixture('RETAIL');
      clinical.pharmacy.businessType = type;
      expect(render(clinical)).not.toMatch(/mc03|Dolo 650mg/);
    }
  });

  it('enforces accessible foreground contrast on owner-supplied brand colors', () => {
    expect(accessibleBrandColor('#154B3B')).toBe('#154B3B');
    expect(accessibleBrandColor('#0F766E')).toBe('#0F766E');
    // Pale or invalid colors fail accessibility threshold on ivory/white and fall back to forest green
    expect(accessibleBrandColor('#FFFFFF')).toBe(TEMPLATE_03_DEFAULTS.forest);
    expect(accessibleBrandColor('#D2A45E')).toBe(TEMPLATE_03_DEFAULTS.forest);
    expect(accessibleBrandColor('not-a-color')).toBe(TEMPLATE_03_DEFAULTS.forest);
  });

  it('renders public identity, licences, pharmacists, timings, directions & QR without leaking private data', () => {
    const site = fixture('RETAIL');
    const { pharmacy: p, website: w } = site;
    Object.assign(w, {
      publicUrl: 'https://fixture.test/kashi?ref=qr&v=3',
      heroTitle: 'Neighbourhood <safe> Pharmacy',
      aboutText: 'About our community dispensary.',
      healthInfoText: 'Consult our pharmacist before doubling missed doses.',
    });
    p.logoUrl = 'https://res.cloudinary.com/demo-cloud/image/upload/s--logo1234--/f_auto,q_auto/v1/deskoms/logo.png';
    p.address.landmark = 'Opp. Kashi Gate';
    p.pharmacists.push({
      ...p.pharmacists[0],
      fullName: 'Raghavendra Joshi',
      registrationNumber: 'UPPC-99012',
      photoUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/s--raghav12--/f_auto,q_auto/v1/deskoms/raghav.jpg',
      isPrimary: false,
    });
    p.licences.push({
      ...p.licences[0],
      licenceNumber: 'UP-VNS-21-9002',
      licenceHolderName: 'Smt. Asha Joshi',
      verificationStatus: 'PENDING',
    });
    Object.assign(p, {
      accountEmail: 'secret-owner@example.test',
      ownerName: 'SECRET_OWNER',
      passwordHash: 'SECRET_HASH',
      panNumber: 'SECRET_PAN',
    });
    Object.assign(p.licences[0], { reviewNotes: 'INTERNAL_NOTE', documentId: 'SECRET_DOC' });

    const html = render(site);
    const root = dom(html);

    for (const expected of [
      p.name,
      p.description!,
      p.tagline!,
      p.contact.email!,
      p.contact.phone,
      p.address.landmark!,
      w.heroTitle,
      w.heroSubtitle,
      w.aboutText!,
      w.healthInfoText!,
      p.homeDeliveryNote!,
      '1 Apr 2024',
      '31 Mar 2029',
      'Raghavendra Joshi',
      'UPPC-99012',
      'UP-VNS-21-9002',
      'Smt. Asha Joshi',
      ...Object.values(p.registrations!),
    ]) {
      expect(root.textContent).toContain(expected);
    }

    expect(html).not.toMatch(/SECRET_|INTERNAL_NOTE|secret-owner@example/);
    expect(html).not.toContain(p.id);
    expect(html).toContain('&lt;safe&gt;');
    expect(root.querySelector('img.mc-identity-logo')?.getAttribute('src')).toContain('res.cloudinary.com/demo-cloud/image/upload/');
    expect(root.querySelectorAll('img.mc-portrait')).toHaveLength(2);
    expect(root.querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe('tel:' + p.contact.phone);
    expect(root.querySelector('a[href*="wa.me/919876501234"]')).toBeTruthy();
    expect(root.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe('mailto:' + p.contact.email);
    expect(root.querySelector('a[href*="google.com/maps/search"]')?.getAttribute('href')).toContain('Opp.%20Kashi%20Gate');
    expect(root.querySelector('.mc-qr-box a')?.getAttribute('href')).toBe(w.publicUrl);

    const expectedQr = dom(
      renderToStaticMarkup(<QRCodeSVG value={w.publicUrl} level="M" size={92} marginSize={2} />),
    );
    expect(root.querySelector('.mc-qr-box svg path:last-child')?.getAttribute('d')).toEqual(
      expectedQr.querySelector('svg path:last-child')!.getAttribute('d'),
    );
  });

  it('keeps Hospital disclosures separate from Retail and preserves ₹0.00 and Quantity: 0', () => {
    const site = fixture('RETAIL');
    const med = site.pharmacy.medicines[0];
    med.brandName = 'Calpol 650';
    med.mrp = undefined;
    med.currentStock = 0;
    med.ptr = 0;
    med.ptc = 19.5;
    med.expiryDate = '2018-01';

    const retailHtml = render(site);
    expect(retailHtml).not.toMatch(/DL2608A|Micro Labs Ltd|2018-01|PTR|PTC|₹0\.00/);
    expect(dom(retailHtml).querySelector('td.mc-mrp')?.textContent).toContain('—');

    site.pharmacy.servesInPatients = true;
    const hospitalRoot = dom(render(site));
    for (const token of [
      'Calpol 650',
      'Medicine: Dolo 650mg',
      'Paracetamol IP 650mg',
      'Micro Labs Ltd',
      'Purchase (PTR)',
      'Sale (PTC)',
      '₹0.00',
      '₹19.50',
      'DL2608A',
      '2018-01',
      'Quantity: 0',
      '15 units',
      'Tablets',
      'OTC',
    ]) {
      expect(hospitalRoot.textContent).toContain(token);
    }
  });

  it('displays whole-list stock confirmation truthfully and never fabricates confirmation dates', () => {
    const site = fixture('RETAIL');
    expect(render(site)).toContain('Stock list unconfirmed');

    site.pharmacy.stockConfirmation = {
      required: true,
      status: 'OVERDUE',
      lastConfirmedAt: 'invalid-ts',
    };
    const invalidHtml = render(site);
    expect(invalidHtml).toContain('Weekly confirmation overdue');
    expect(invalidHtml).not.toContain('Invalid Date');

    for (const status of ['OVERDUE', 'DUE_SOON', 'CURRENT'] as const) {
      site.pharmacy.stockConfirmation = {
        required: true,
        status,
        lastConfirmedAt: '2026-01-06T22:00:00.000Z',
      };
      const html = render(site);
      expect(html).toMatch(/7 Jan 2026.+IST/);
      expect(html.includes('overdue')).toBe(status === 'OVERDUE');
      expect(html.includes('due within 24 hours')).toBe(status === 'DUE_SOON');
    }
  });

  it('withholds fake portraits, broken links, and private scan URLs across all 4 routes', () => {
    const site = fixture('RETAIL');
    site.pharmacy.contact = { phone: '', whatsapp: '', email: 'not-an-email' };
    site.pharmacy.logoUrl = 'javascript:alert(1)';
    site.pharmacy.pharmacists[0].photoUrl = '/uploads/private/scan.pdf';
    site.pharmacy.licences[0].verificationStatus = 'PENDING';
    site.pharmacy.licences[0].expiryDate = undefined;
    site.pharmacy.medicines = [];
    site.website.publicUrl = 'javascript:alert(1)';
    site.website.heroSubtitle = `Trusted pharmacy serving ${site.pharmacy.address.city}`;

    const homeHtml = render(site);
    expect(homeHtml).not.toContain('Trusted pharmacy serving');
    expect(homeHtml).toContain('Verification pending');
    expect(homeHtml).toContain('No medicines have been listed yet');

    for (const page of ['home', 'compliance', 'privacy-policy', 'contact'] as const) {
      const html = render(site, page);
      expect(html).not.toMatch(
        /pharmacist-default|private\/scan|javascript:|href="tel:|wa\.me|mailto:|Perpetual \/ Active|Verified on file/,
      );
    }

    // Outside UP, hidden toggles conceal licence/pharmacist/medicines sections cleanly
    site.pharmacy.address.state = 'Maharashtra';
    Object.assign(site.website, {
      showMedicines: false,
      showLicence: false,
      showPharmacists: false,
      showHomeDelivery: false,
    });
    const hiddenHtml = render(site);
    expect(hiddenHtml).not.toMatch(/role="search"|UP-VNS-20B-9001|UPPC-44120|Free within/);
  });

  it('handles 1,000-row inventories cleanly in source order', () => {
    const site = fixture('RETAIL');
    const baseMed = site.pharmacy.medicines[0];
    site.pharmacy.medicines = Array.from({ length: 1000 }, (_, i) => ({
      ...baseMed,
      serialNumber: i + 1,
      name: `Sample Item ${i}`,
      brandName: `Brand ${i}`,
    }));
    const html = render(site);
    expect(html.match(/scope="row"/g)).toHaveLength(1000);
    expect(html.indexOf('Brand 0<')).toBeLessThan(html.indexOf('Brand 999<'));
  });
});
