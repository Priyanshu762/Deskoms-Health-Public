export const BUSINESS_TYPES = ['PHARMACY', 'CLINIC', 'HOSPITAL', 'DIAGNOSTIC'] as const;
export const SIGNUP_TYPES = ['CLINIC', 'PHARMACY', 'DIAGNOSTIC'] as const;
export const DIAGNOSTIC_TYPES = ['PATHOLOGY', 'IMAGING'] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_LABELS: Record<BusinessType, string> = {
  PHARMACY: 'Pharmacy',
  CLINIC: 'Clinic',
  HOSPITAL: 'Hospital / nursing home',
  DIAGNOSTIC: 'Diagnostics & Lab',
};

export interface ClinicalProfile {
  registrationNumber?: string;
  practitioner?: string;
  specialty?: string;
  departments?: string;
  bedCount?: number;
  modalities?: string;
  diagnosticType?: (typeof DIAGNOSTIC_TYPES)[number];
  sampleCollection?: string;
}

export interface ServiceRate {
  label?: string;
  localLabel?: string;
  price?: number;
  unit?: string;
  effectiveDate?: string;
  status: 'DRAFT' | 'ACTIVE' | 'INACTIVE';
}

export interface Requirement {
  id: string;
  businessType: BusinessType;
  state: string;
  version: string;
  level: 'MANDATORY' | 'OPTIONAL' | 'UPCOMING';
  status: 'PLATFORM' | 'IN_FORCE' | 'CONDITIONAL' | 'PENDING_COMMENCEMENT';
  title: string;
  explanation: string;
  source: string;
  url?: string;
  blocksPublication: boolean;
  complete?: boolean;
}

export const STATES = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh',
  DH: 'Dadra and Nagar Haveli and Daman and Diu', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat',
  HR: 'Haryana', HP: 'Himachal Pradesh', JK: 'Jammu and Kashmir', JH: 'Jharkhand',
  KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MP: 'Madhya Pradesh',
  MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland',
  OD: 'Odisha', PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim',
  TN: 'Tamil Nadu', TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh',
  UK: 'Uttarakhand', WB: 'West Bengal',
} as const;

export function stateCode(value = ''): string | undefined {
  const norm = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[\s.]/g, '');
  const key = norm(value);
  const aliases: Record<string, string> = { or: 'OD', ct: 'CG', tg: 'TS', ut: 'UK', nctofdelhi: 'DL' };
  return Object.entries(STATES).find(([code, name]) => norm(code) === key || norm(name) === key)?.[0]
    ?? (Object.hasOwn(aliases, key) ? aliases[key] : undefined);
}
