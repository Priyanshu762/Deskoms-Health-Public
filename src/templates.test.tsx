import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TEMPLATE_IDS } from './shared/config.js';
import { makeSampleSite } from '../tests/site-fixture.js';
import { TemplateRenderer } from './engine/TemplateRenderer.js';
import {
  formatFullAddress,
  formatTimingRange,
  formatWhatsAppUrl,
  getRegistrationItems,
  licenceVerificationLabel,
} from './components/shared.js';

describe('Public Website Engine — 10 Templates', () => {
  it.each(TEMPLATE_IDS)(
    'renders %s with Hospital/In-Patient disclosures and zero hardcoded other-store leaks',
    (templateId) => {
      if (templateId === 'modern-clinical') {
        const hospitalSite = makeSampleSite(templateId, 'HOSPITAL');
        const combined = (['home', 'medicines', 'compliance', 'pharmacists', 'about', 'contact'] as const)
          .map((page) => renderToStaticMarkup(<TemplateRenderer data={hospitalSite} initialPage={page} />))
          .join('\n');
        expect(combined).toContain('Kashi Wellness Pharmacy');
        expect(combined).toContain('UP-VNS-20B-9001');
        expect(combined).toContain('Smt. Kavita Tiwari');
        expect(combined).toContain('Dr. Meera Tiwari');
        expect(combined).toContain('Stock list unconfirmed');
        expect(combined).toContain('Dolo 650mg');
        expect(combined).toContain('650mg');
        expect(combined).toContain('1x15 Tabs');
        expect(combined).toContain('15 units');
        expect(combined).toContain('OTC');
        expect(combined).toContain('Micro Labs Ltd');
        expect(combined).toContain('24.10');
        expect(combined).toContain('30.50');
        expect(combined).toContain('DL2608A');
        expect(combined).toContain('2028-03');
        expect(combined).toContain('33.76');
        expect(combined).toContain('Download Stock PDF');
        expect(combined).toContain('+919876501234');
        expect(combined).toContain('09ABCDE1234F1Z5');
        expect(combined).not.toContain('Sharma Medical Store');
        return;
      }
      const html = renderToStaticMarkup(
        <TemplateRenderer data={makeSampleSite(templateId, 'HOSPITAL')} />,
      );
      expect(html).toContain('Kashi Wellness Pharmacy');
      expect(html).toContain('UP-VNS-20B-9001');
      expect(html).toContain('Smt. Kavita Tiwari');
      expect(html).toContain('Dr. Meera Tiwari');
      expect(html).toContain('/images/pharmacist-default.jpg');
      expect(html).toContain('Stock list unconfirmed');
      expect(html).toContain('Dolo 650mg');
      expect(html).toContain('650mg');
      expect(html).toContain('1x15 Tabs');
      expect(html).toContain('15 units');
      expect(html).toContain('OTC');
      expect(html).toContain('Micro Labs Ltd');
      expect(html).toContain('24.10');
      expect(html).toContain('30.50');
      expect(html).toContain('DL2608A');
      expect(html).toContain('2028-03');
      expect(html).toContain('33.76');
      expect(html).toContain('Download Stock PDF');
      expect(html).toContain('+919876501234');
      expect(html).toContain('09ABCDE1234F1Z5');
      expect(html).not.toContain('Sharma Medical Store');
    },
  );

  it('renders Retail pharmacies with mandatory public disclosures while hiding Hospital-only PTR/PTC/Batch disclosures', () => {
    const html = renderToStaticMarkup(
      <TemplateRenderer data={makeSampleSite('classic-professional', 'RETAIL')} />,
    );
    expect(html).toContain('Kashi Wellness Pharmacy');
    expect(html).toContain('UP-VNS-20B-9001');
    expect(html).toContain('Smt. Kavita Tiwari');
    expect(html).toContain('Dr. Meera Tiwari');
    expect(html).toContain('/images/pharmacist-default.jpg');
    expect(html).toContain('Stock list unconfirmed');
    expect(html).toContain('33.76');
    expect(html).not.toContain('24.10');
    expect(html).not.toContain('30.50');
    expect(html).not.toContain('DL2608A');
  });

  it('renders dedicated multi-page routes: Compliance (UPFSDA), Privacy Policy, and Contact Us', () => {
    const sample = makeSampleSite('classic-professional', 'RETAIL');

    const homeHtml = renderToStaticMarkup(<TemplateRenderer data={sample} initialPage="home" />);
    expect(homeHtml).toContain('Compliance (UPFSDA)');
    expect(homeHtml).toContain('Privacy Policy');
    expect(homeHtml).toContain('Contact Us');
    expect(homeHtml).toContain('aria-label="Search medicines"');
    expect(homeHtml).toContain('All Availability');

    const complianceHtml = renderToStaticMarkup(
      <TemplateRenderer data={sample} initialPage="compliance" />,
    );
    expect(complianceHtml).toContain('Drug Licences (Form 20 / Form 21');
    expect(complianceHtml).toContain('UP-VNS-20B-9001');
    expect(complianceHtml).toContain('31 Mar 2029');
    expect(complianceHtml).toContain('Appointed Registered Pharmacist');
    expect(complianceHtml).toContain('Dr. Meera Tiwari');
    expect(complianceHtml).toContain('Stock confirmation');
    expect(complianceHtml).toContain('Other Statutory Credentials');
    expect(complianceHtml).toContain('09ABCDE1234F1Z5');

    const privacyHtml = renderToStaticMarkup(
      <TemplateRenderer data={sample} initialPage="privacy-policy" />,
    );
    expect(privacyHtml).toContain('Privacy Policy — Kashi Wellness Pharmacy');
    expect(privacyHtml).toContain('C-21 Sigra Road');

    const contactHtml = renderToStaticMarkup(
      <TemplateRenderer data={sample} initialPage="contact" />,
    );
    expect(contactHtml).toContain('Send Us an Inquiry');
    expect(contactHtml).toContain('Submit Inquiry');
    expect(contactHtml).toContain('+919876501234');
  });
});

it.each(['CLINIC', 'DIAGNOSTIC'] as const)('renders %s with clinical fields and no pharmacy content', businessType => {
  const site = makeSampleSite('modern-clinical');
  site.pharmacy.businessType = businessType;
  site.pharmacy.clinical = businessType === 'CLINIC' ? { practitioner: 'Dr Local' } : { diagnosticType: 'IMAGING', modalities: 'Ultrasound' };
  site.pharmacy.rates = [{ status: 'DRAFT', label: 'Hidden' }, { status: 'ACTIVE', price: 123, label: 'Visit', localLabel: 'जाँच', unit: 'test', effectiveDate: '2021-01-01' }];
  const html = renderToStaticMarkup(<TemplateRenderer data={site} />);
  expect(html).toContain(businessType === 'CLINIC' ? 'Dr Local' : 'Imaging Centre');
  expect(html).toContain('जाँच');
  expect(html).toContain('₹123');
  expect(html).not.toMatch(/Hidden|UPFSDA|UP-VNS-20B-9001|Dolo 650mg/);
});

it('keeps the pharmacy disclosure page state-neutral outside UP', () => {
  const site = makeSampleSite('classic-professional', 'RETAIL');
  site.pharmacy.address.state = 'Maharashtra';
  site.pharmacy.licences[0].issuingAuthority = 'Local authority';
  const html = renderToStaticMarkup(<TemplateRenderer data={site} initialPage="compliance" />);
  expect(html).toContain('Pharmacy disclosures');
  expect(html).not.toContain('UPFSDA');
});

it('uses the actual confirmation in India time and warns when the weekly review is overdue', () => {
  const data = makeSampleSite('classic-professional', 'RETAIL');
  data.pharmacy.stockConfirmation = {
    required: true, status: 'OVERDUE', lastConfirmedAt: '2026-01-01T19:30:00.000Z', nextDueAt: '2026-01-08T19:30:00.000Z',
  };
  for (const initialPage of ['home', 'compliance'] as const) {
    const html = renderToStaticMarkup(<TemplateRenderer data={data} initialPage={initialPage} />);
    expect(html).toContain('Weekly confirmation overdue');
    expect(html).toMatch(/Entire list last confirmed 0?2 Jan 2026.*?IST/);
  }
  data.pharmacy.stockConfirmation.status = 'CURRENT';
  const current = renderToStaticMarkup(<TemplateRenderer data={data} />);
  expect(current).toContain('Entire list last confirmed');
  expect(current).not.toContain('overdue');
});

it.each(TEMPLATE_IDS)('shows all five inpatient disclosures on %s, including later inventory rows', templateId => {
  const data = makeSampleSite(templateId, 'RETAIL');
  const render = (page: 'home' | 'compliance' | 'medicines') =>
    renderToStaticMarkup(<TemplateRenderer data={data} initialPage={page} />);
  const entry = data.pharmacy.medicines[0];
  data.pharmacy.medicines = Array.from({ length: 5 }, (_, i) => ({ ...entry, serialNumber: i + 1 }));
  const last = { ...entry, name: 'Medicine name', brandName: 'Explicit brand', genericName: 'Disclosed salt',
    manufacturer: 'Disclosed company', ptr: 0, ptc: 245.65, serialNumber: 6 };
  data.pharmacy.medicines.push(last);
  for (const page of (templateId === 'modern-clinical' ? ['medicines'] as const : ['home', 'compliance'] as const)) {
    data.pharmacy.servesInPatients = false;
    expect(render(page)).not.toMatch(/Disclosed company|245\.65|₹0\.00/);
    data.pharmacy.servesInPatients = true;
    const html = render(page);
    for (const value of ['Explicit brand', 'Disclosed salt', 'Disclosed company', '₹0.00', '₹245.65']) {
      expect(html).toContain(value);
    }
    data.pharmacy.medicines[5] = { ...last, brandName: undefined, genericName: undefined, ptr: undefined, ptc: undefined };
    const legacy = render(page);
    expect(legacy).toContain('Medicine name');
    expect(legacy).toContain('Brand not provided');
    expect(legacy).not.toMatch(/245\.65|₹0\.00/);
    data.pharmacy.medicines[5] = last;
  }
});

it('shows a non-blocking missing-data banner while still rendering the website', () => {
  const data = makeSampleSite('dark-modern', 'RETAIL');
  data.missingDisclosures = [
    {
      id: 'licence',
      title: 'Drug licence',
      explanation: 'Include each licence number and holder name.',
    },
    {
      id: 'pharmacist',
      title: 'Registered pharmacist',
      explanation: 'Show each active pharmacist’s name, registration number and photograph.',
    },
  ];
  const html = renderToStaticMarkup(<TemplateRenderer data={data} />);
  expect(html).toContain('Some store details are missing:');
  expect(html).toContain('Drug licence');
  expect(html).toContain('Registered pharmacist');
  expect(html).toContain(data.pharmacy.name);
});

it('formats registrations, phone, address, timings, and licence verification consistently', () => {
  expect(
    getRegistrationItems({
      legalBusinessName: 'Sharma Enterprises',
      businessEntityType: 'LLP',
      udyamNumber: 'UDYAM-UP-75-0012345',
    }),
  ).toEqual([
    { label: 'Registered Entity', value: 'Sharma Enterprises' },
    { label: 'Entity Type', value: 'LLP' },
    { label: 'Udyam / MSME Reg.', value: 'UDYAM-UP-75-0012345' },
  ]);
  expect(formatWhatsAppUrl('9301234567', 'Sharma Medical')).toContain('https://wa.me/919301234567?');
  expect(formatWhatsAppUrl('+91 9301234567', 'Sharma Medical')).toContain('https://wa.me/919301234567?');
  expect(formatFullAddress({ street: 'Main Rd', city: 'Varanasi', state: '', pincode: '' })).toBe('Main Rd, Varanasi');
  expect(formatTimingRange({ isOpen: true, openTime: '', closeTime: '' })).toBe('Hours not provided');
  expect(formatTimingRange({ isOpen: false, openTime: '09:00', closeTime: '21:00' })).toBe('Closed');
  expect(licenceVerificationLabel('VERIFIED')).toBe('Verified');
  expect(licenceVerificationLabel('REJECTED')).toBe('Rejected');
  expect(licenceVerificationLabel('PENDING')).toBe('Pending review');
});
