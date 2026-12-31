export const USER_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PHARMACY_OWNER: 'PHARMACY_OWNER',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const STORE_TYPES = ['RETAIL', 'HOSPITAL', 'WHOLESALE', 'BOTH'] as const;
export type StoreType = (typeof STORE_TYPES)[number];

export function isHospitalOrInPatient(storeType?: StoreType, servesInPatients?: boolean): boolean {
  return storeType === 'HOSPITAL' || Boolean(servesInPatients);
}

export const BUSINESS_ENTITY_TYPES = [
  'PROPRIETORSHIP',
  'PARTNERSHIP',
  'LLP',
  'PRIVATE_LIMITED',
  'OTHER',
] as const;
export type BusinessEntityType = (typeof BUSINESS_ENTITY_TYPES)[number];

export const PHARMACY_STATUSES = [
  'PENDING',
  'ACTIVE',
  'INACTIVE',
  'ARCHIVED',
] as const;
export type PharmacyStatus = (typeof PHARMACY_STATUSES)[number];

export const WEBSITE_STATUSES = [
  'NOT_STARTED',
  'DRAFT',
  'READY_FOR_REVIEW',
  'PUBLISHED',
  'BUILD_FAILED',
  'SUSPENDED',
] as const;
export type WebsiteStatus = (typeof WEBSITE_STATUSES)[number];

export const BUILD_STATUSES = [
  'QUEUED',
  'BUILDING',
  'VALIDATED',
  'FAILED',
  'PUBLISHED',
  'ROLLED_BACK',
] as const;
export type BuildStatus = (typeof BUILD_STATUSES)[number];

export const DOCUMENT_CATEGORIES = [
  'DRUG_LICENCE',
  'PHARMACIST_REG',
  'PHARMACIST_PHOTO',
  'STORE_LOGO',
  'MEDICINE_IMAGE',
  'OTHER',
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const VERIFICATION_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED'] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const AVAILABILITY_STATUSES = [
  'IN_STOCK',
  'LOW_STOCK',
  'OUT_OF_STOCK',
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const MEDICINE_SCHEDULES = [
  'OTC',
  'SCHEDULE_H',
  'SCHEDULE_H1',
  'SCHEDULE_X',
] as const;
export type MedicineSchedule = (typeof MEDICINE_SCHEDULES)[number];

export const MEDICINE_DISPLAY_STYLES = [
  'spotlight-list',
  'carousel',
  'grid',
  'compact-cards',
  'table',
] as const;
export type MedicineDisplayStyle = (typeof MEDICINE_DISPLAY_STYLES)[number];

export const INVOICE_STATUSES = [
  'UNPAID',
  'PARTIAL',
  'PAID',
  'OVERDUE',
  'VOID',
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_METHODS = [
  'BANK_TRANSFER',
  'UPI',
  'CASH',
  'CHEQUE',
  'OTHER',
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const TEMPLATE_IDS = [
  'classic-professional',
  'minimal-blue',
  'modern-clinical',
  'premium-pharmacy',
  'green-healthcare',
  'local-medical-store',
  'mobile-first',
  'dark-modern',
  'ayurveda-wellness',
  'corporate-healthcare',
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface TemplateSeedDefinition {
  templateId: TemplateId;
  name: string;
  description: string;
  category: string;
  defaultPrimaryColor: string;
  defaultAccentColor: string;
  isFeatured: boolean;
  isDefault: boolean;
  supportedSections: string[];
}

export const DEFAULT_TEMPLATES: TemplateSeedDefinition[] = [
  {
    templateId: 'classic-professional',
    name: 'Classic Professional',
    description:
      'Traditional trusted medical store layout with top utility bar, structured trust cards, and classic timings table.',
    category: 'Traditional',
    defaultPrimaryColor: '#15803D',
    defaultAccentColor: '#0F766E',
    isFeatured: true,
    isDefault: true,
    supportedSections: ['hero', 'licence', 'pharmacists', 'medicines', 'timings', 'delivery', 'qr', 'contact'],
  },
  {
    templateId: 'minimal-blue',
    name: 'Minimal Blue',
    description:
      'Search-first medicine directory with blue accents, stock confirmation, pharmacy details and a website QR code.',
    category: 'Minimalist',
    defaultPrimaryColor: '#1D4ED8',
    defaultAccentColor: '#0284C7',
    isFeatured: true,
    isDefault: false,
    supportedSections: ['hero', 'licence', 'pharmacists', 'medicines', 'timings', 'about', 'qr', 'contact'],
  },
  {
    templateId: 'modern-clinical',
    name: 'Modern Clinical',
    description:
      'Structured diagnostic precision with split header, quick-action rail, and modular compliance badges.',
    category: 'Clinical',
    defaultPrimaryColor: '#0F766E',
    defaultAccentColor: '#0369A1',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'licence', 'pharmacists', 'medicines', 'timings', 'healthInfo', 'qr', 'contact'],
  },
  {
    templateId: 'premium-pharmacy',
    name: 'Premium Pharmacy',
    description:
      'Editorial health boutique pairing refined serif headlines with elevated neutral surfaces and curated care sections.',
    category: 'Premium',
    defaultPrimaryColor: '#1E293B',
    defaultAccentColor: '#B45309',
    isFeatured: true,
    isDefault: false,
    supportedSections: ['hero', 'about', 'licence', 'pharmacists', 'medicines', 'timings', 'delivery', 'qr', 'contact'],
  },
  {
    templateId: 'green-healthcare',
    name: 'Green Healthcare',
    description:
      'Fresh wellness-oriented layout featuring soft sage bands, rounded organic cards, and community care focus.',
    category: 'Wellness',
    defaultPrimaryColor: '#166534',
    defaultAccentColor: '#65A30D',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'delivery', 'medicines', 'pharmacists', 'licence', 'timings', 'healthInfo', 'qr', 'contact'],
  },
  {
    templateId: 'local-medical-store',
    name: 'Local Medical Store',
    description:
      'High-utility neighborhood store layout with prominent call/WhatsApp strip and instant medicine lookup.',
    category: 'Neighborhood',
    defaultPrimaryColor: '#DC2626',
    defaultAccentColor: '#15803D',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'medicines', 'timings', 'delivery', 'licence', 'pharmacists', 'qr', 'contact'],
  },
  {
    templateId: 'mobile-first',
    name: 'Mobile First',
    description:
      'Thumb-friendly mobile app aesthetic with sticky bottom contact bar, tap-to-call tiles, and compact cards.',
    category: 'Mobile',
    defaultPrimaryColor: '#2563EB',
    defaultAccentColor: '#10B981',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'medicines', 'timings', 'pharmacists', 'licence', 'delivery', 'qr', 'contact'],
  },
  {
    templateId: 'dark-modern',
    name: 'Dark Modern',
    description:
      'High-contrast dark-slate pharmacy showcase with luminous medical-cyan accents and crisp bordered modules.',
    category: 'Modern',
    defaultPrimaryColor: '#06B6D4',
    defaultAccentColor: '#3B82F6',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'licence', 'pharmacists', 'medicines', 'timings', 'about', 'qr', 'contact'],
  },
  {
    templateId: 'ayurveda-wellness',
    name: 'Ayurveda & Wellness',
    description:
      'Warm holistic apothecary palette with heritage serif accents, botanical dividers, and wellness guidance.',
    category: 'Ayurveda',
    defaultPrimaryColor: '#78350F',
    defaultAccentColor: '#15803D',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'about', 'healthInfo', 'medicines', 'pharmacists', 'licence', 'timings', 'qr', 'contact'],
  },
  {
    templateId: 'corporate-healthcare',
    name: 'Corporate Healthcare',
    description:
      'Institutional enterprise healthcare design with structured compliance bar, credential table, and multi-column footer.',
    category: 'Enterprise',
    defaultPrimaryColor: '#0F172A',
    defaultAccentColor: '#2563EB',
    isFeatured: false,
    isDefault: false,
    supportedSections: ['hero', 'licence', 'pharmacists', 'medicines', 'timings', 'delivery', 'about', 'qr', 'contact'],
  },
];

export const DEFAULT_SERVICE_PRICING = {
  websiteSetupFee: 4999,
  annualHostingMaintenanceFee: 2999,
  customDomainSetupFee: 999,
  currency: 'INR',
};

export const UPLOAD_CONSTRAINTS = {
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
  ALLOWED_MIME_TYPES: [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ] as const,
};
