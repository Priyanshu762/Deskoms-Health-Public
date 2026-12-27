import { isHospitalOrInPatient, type StoreType } from './config.js';
import { stateCode } from './healthcare.js';

export function requiresHospitalDisclosures(profile?: {
  address?: { state?: string };
  storeType?: StoreType;
  servesInPatients?: boolean;
  businessType?: string;
}) {
  return !!profile && (profile.businessType ?? 'PHARMACY') === 'PHARMACY'
    && stateCode(profile.address?.state) === 'UP'
    && isHospitalOrInPatient(profile.storeType, profile.servesInPatients);
}

export const disclosureLabels = {
  brandName: 'Brand name or identifier',
  genericName: 'Generic name',
  manufacturer: 'Manufacturer or company',
  ptr: 'PTR',
  ptc: 'PTC',
} as const;
type DisclosureKey = keyof typeof disclosureLabels;
type Medicine = Partial<Record<DisclosureKey, unknown>> & { name?: string };

export function missingDisclosures(medicine: Medicine): DisclosureKey[] {
  return (Object.keys(disclosureLabels) as DisclosureKey[]).filter(key => {
    const value = medicine[key];
    if (key === 'ptr' || key === 'ptc') {
      return typeof value !== 'number' || !Number.isFinite(value) || value < 0;
    }
    // Match public text sanitization. A medicine name alone does not identify its brand.
    if (typeof value !== 'string') return true;
    const text = value.replace(/[\u0000-\u001f\u007f<>\u200b-\u200d]/g, '').trim();
    return !text || /^(?:[-–—.]+|n\/a|not (?:provided|available|applicable)|unknown)$/i.test(text);
  });
}

export function hospitalDisclosureIssue(medicines: Medicine[]) {
  if (!medicines.length) return 'Add medicines with hospital disclosures';
  for (const medicine of medicines) {
    const missing = missingDisclosures(medicine);
    if (missing.length) {
      const item = medicine.name || 'Medicine';
      return item + ' — complete ' + missing.map(key => disclosureLabels[key]).join(', ');
    }
  }
}
