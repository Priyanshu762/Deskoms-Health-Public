import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';
import { describe, expect, it } from 'vitest';
import { makeSampleSite } from '../tests/site-fixture.js';
import { TEMPLATE_REGISTRY, TemplateRenderer } from './engine/TemplateRenderer.js';
import type { PublicPage } from './engine/PublicRouterContext.js';
import { TEMPLATE_IDS } from './shared/config.js';

const fixture = () => makeSampleSite('minimal-blue', 'RETAIL');
function render(site: ReturnType<typeof fixture>, page: PublicPage = 'home') {
  return renderToStaticMarkup(<TemplateRenderer data={site} initialPage={page} />);
}
function dom(html: string) {
  const root = document.createElement('div');
  root.innerHTML = html;
  return root;
}

describe('Minimal Blue pharmacy directory', () => {
  it('selects by stable ID and retains the shared clinical renderer', () => {
    expect(Object.keys(TEMPLATE_REGISTRY).sort()).toEqual([...TEMPLATE_IDS].sort());
    const site = fixture();
    expect(render(site)).toContain('mb-directory-title');
    const overridden = renderToStaticMarkup(<TemplateRenderer data={site} overrideTemplateId="classic-professional" />);
    expect(overridden).not.toContain('mb-directory-title');
    for (const type of ['CLINIC', 'DIAGNOSTIC', 'HOSPITAL'] as const) {
      site.pharmacy.businessType = type;
      expect(render(site)).not.toMatch(/mb-directory-title|Dolo 650mg/);
    }
  });

  it('shows all supplied public identity, staff, contact and information fields, with a QR for the exact URL', () => {
    const site = fixture();
    const { pharmacy: p, website: w } = site;
    Object.assign(w, { publicUrl: 'https://fixture.test/location?a=1&b=2',
      heroTitle: 'Health & <local> care', aboutText: 'About this store', healthInfoText: 'Store notice' });
    p.logoUrl = 'https://res.cloudinary.com/demo-cloud/image/upload/s--logo1234--/f_auto,q_auto/v1/deskoms/logo.png';
    p.address.landmark = 'North gate';
    p.pharmacists.push({ ...p.pharmacists[0], fullName: 'Second staff member', registrationNumber: 'REG-SECOND',
      photoUrl: 'https://res.cloudinary.com/demo-cloud/image/upload/s--second12--/f_auto,q_auto/v1/deskoms/second.jpg', isPrimary: false });
    p.licences.push({ ...p.licences[0], licenceNumber: 'SECOND-LICENCE', licenceHolderName: 'Second holder' });
    Object.assign(p, { accountEmail: 'private@example.test', ownerName: 'PRIVATE_OWNER', passwordHash: 'SECRET-1', panNumber: 'PRIVATE_PAN' });
    Object.assign(p.licences[0], { rejectionReason: 'SECRET-2', documentId: 'SECRET-3' });
    const html = render(site);
    const root = dom(html);
    for (const field of [p.name, p.description, p.tagline, p.contact.email, p.contact.phone, p.address.landmark,
      w.heroTitle, w.heroSubtitle, w.aboutText, w.healthInfoText, p.homeDeliveryNote, 'Sunday', 'Closed', '08:30',
      '1 Apr 2024', '31 Mar 2029', 'Second staff member', 'REG-SECOND', 'B.Pharm', 'UP Pharmacy Council',
      'SECOND-LICENCE', 'Second holder', ...Object.values(p.registrations!)]) {
      expect(root.textContent).toContain(field);
    }
    expect(html).not.toMatch(/PRIVATE_|SECRET-|private@example/);
    expect(html).not.toContain(p.id);
    expect(html).toContain('&lt;local&gt;');
    expect(root.querySelector('img.mb-logo')?.getAttribute('src')).toContain('res.cloudinary.com/demo-cloud/image/upload/');
    expect(root.querySelectorAll('img.mb-portrait')).toHaveLength(2);
    expect(root.querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe('tel:' + p.contact.phone);
    expect(root.querySelector('a[href^="https://wa.me/"]')?.getAttribute('href')).toContain('919876501234');
    expect(root.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe('mailto:' + p.contact.email);
    expect(root.querySelector('.mb-directions')?.getAttribute('href')).toContain('North%20gate');
    expect(root.querySelector('.mb-qr a')?.getAttribute('href')).toBe(w.publicUrl);
    const expected = dom(renderToStaticMarkup(<QRCodeSVG value={w.publicUrl} level="M" size={88} marginSize={4} />));
    expect(root.querySelector('.mb-qr svg path:last-child')?.getAttribute('d'))
      .toEqual(expected.querySelector('svg path:last-child')!.getAttribute('d'));
  });

  it('keeps applicable fields separate and preserves zero, missing prices, availability and expiry text', () => {
    const site = fixture();
    const med = site.pharmacy.medicines[0];
    med.brandName = 'Different brand';
    med.mrp = undefined;
    med.currentStock = 0;
    med.ptr = 0;
    med.ptc = 105;
    med.expiryDate = '2018-01';
    const retail = render(site);
    expect(retail).not.toMatch(/DL2608A|Micro Labs Ltd|2018-01|PTR|PTC|₹0.00/);
    expect(dom(retail).querySelector('td.mb-mrp')?.textContent).toContain('—');
    site.pharmacy.servesInPatients = true;
    const inpatient = dom(render(site));
    for (const field of ['Dolo 650mg', 'Different brand', 'Paracetamol IP', 'Micro Labs Ltd', 'Purchase', 'PTR', 'PTC',
      'DL2608A', '2018-01', '₹0.00', '₹105.00', 'In Stock', 'Quantity: 0', '15 units', 'Tablets', 'Storage:', 'OTC']) {
      expect(inpatient.textContent).toContain(field);
    }
  });

  it('does not substitute edit timestamps for confirmation or override overdue status', () => {
    const site = fixture();
    expect(render(site)).toContain('Stock list unconfirmed');
    site.pharmacy.stockConfirmation = { required: true, status: 'OVERDUE', lastConfirmedAt: 'invalid' };
    expect(render(site)).toContain('Weekly confirmation overdue');
    expect(render(site)).not.toContain('Invalid Date');
    for (const status of ['OVERDUE','DUE_SOON','CURRENT'] as const) {
      site.pharmacy.stockConfirmation = { required: true, status, lastConfirmedAt: '2026-01-06T22:00:00.000Z' };
      const html = render(site);
      expect(html).toMatch(/7 Jan 2026.+IST/);
      expect(html.includes('overdue')).toBe(status === 'OVERDUE');
      expect(html.includes('due within 24 hours')).toBe(status === 'DUE_SOON');
    }
  });

  it('withholds broken links, placeholder identities, claims and private files in incomplete previews', () => {
    const site = fixture();
    site.pharmacy.contact = { phone: '', whatsapp: '', email: 'invalid' };
    site.pharmacy.logoUrl = 'javascript:alert(1)';
    site.pharmacy.pharmacists[0].photoUrl = '/uploads/private/scan.pdf';
    site.pharmacy.licences[0].verificationStatus = 'PENDING';
    site.pharmacy.licences[0].expiryDate = undefined;
    site.pharmacy.medicines = [];
    site.website.publicUrl = 'javascript:alert(1)';
    site.website.primaryColor = '#ffffff';
    site.website.heroSubtitle = 'Trusted pharmacy serving ' + site.pharmacy.address.city;
    expect(render(site)).not.toContain('Trusted pharmacy');
    expect(render(site)).toContain('--mb-brand:#1D4ED8');
    expect(render(site)).toContain('No medicines have been listed');
    for (const page of ['home', 'compliance', 'contact', 'privacy-policy'] as const) {
      expect(render(site, page)).not.toMatch(/pharmacist-default|private\/scan|javascript:|href="tel:|wa\.me|mailto:|Perpetual \/ Active|Verified on file|licensed premises|WhatsApp chat/);
    }
    site.pharmacy.address.state = 'Gujarat';
    Object.assign(site.website, { showMedicines: false, showLicence: false, showPharmacists: false, showHomeDelivery: false });
    expect(render(site)).not.toMatch(/role="search"|UP-VNS-20B|UPPC-44120|Free within/);
  });

  it('keeps the whole large directory available in its source order', () => {
    const site = fixture();
    const example = site.pharmacy.medicines[0];
    site.pharmacy.medicines = Array.from({ length: 1000 }, (_, i) => ({
      ...example, name: 'Fixture ' + i, brandName: undefined,
    }));
    const html = render(site);
    expect(html.match(/scope="row"/g)).toHaveLength(1000);
    expect(html.indexOf('Fixture 0<')).toBeLessThan(html.indexOf('Fixture 999<'));
  });
});
