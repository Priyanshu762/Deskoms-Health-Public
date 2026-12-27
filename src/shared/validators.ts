import { hospitalDisclosureIssue, requiresHospitalDisclosures } from './hospital-disclosures.js';
import { z } from 'zod';
import {
  AVAILABILITY_STATUSES,
  DAYS_OF_WEEK,
  DOCUMENT_CATEGORIES,
  MEDICINE_SCHEDULES,
  PAYMENT_METHODS,
  PHARMACY_STATUSES,
  TEMPLATE_IDS,
  USER_ROLES,
  VERIFICATION_STATUSES,
  WEBSITE_STATUSES,
} from './config.js';
import type { PublicPharmacySiteData } from './types.js';

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export const sanitizedString = (min = 1, max = 500) =>
  z
    .string()
    .transform(sanitizePlainText)
    .pipe(z.string().min(min).max(max));

export const optionalSanitizedString = (max = 1000) =>
  z
    .string()
    .optional()
    .transform((val) => (val === undefined ? undefined : sanitizePlainText(val)))
    .refine((val) => val === undefined || val.length <= max, {
      message: `Must be at most ${max} characters`,
    });

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format');

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid 6-digit hex code (e.g. #15803D)');

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s-]{10,16}$/, 'Enter a valid phone number (10-15 digits)');

export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{6}$/, 'PIN code must be 6 digits');

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens only')
  .min(3)
  .max(80);

// Auth schemas
export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

// User & Owner schemas
export const createUserSchema = z.object({
  name: sanitizedString(2, 100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  role: z.enum([USER_ROLES.SUPER_ADMIN, USER_ROLES.PHARMACY_OWNER]),
  phone: phoneSchema.optional(),
});

export const createOwnerSchema = z.object({
  fullName: sanitizedString(2, 100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  phone: phoneSchema,
  whatsapp: phoneSchema.optional(),
  address: optionalSanitizedString(300),
  pharmacyId: objectIdSchema.optional(),
});

export const updateOwnerSchema = z.object({
  fullName: sanitizedString(2, 100).optional(),
  phone: phoneSchema.optional(),
  whatsapp: phoneSchema.optional(),
  address: optionalSanitizedString(300),
  isActive: z.boolean().optional(),
});

export const resetOwnerAccessSchema = z.object({
  newPassword: z.string().min(8, 'Temporary password must be at least 8 characters').max(128),
});

export const assignOwnerSchema = z.object({
  pharmacyId: objectIdSchema,
});

// Pharmacy schemas
export const storeTimingSchema = z.object({
  day: z.enum(DAYS_OF_WEEK),
  isOpen: z.boolean(),
  openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm format'),
  closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm format'),
});

export const pharmacyAddressSchema = z.object({
  street: sanitizedString(2, 200),
  city: sanitizedString(2, 80),
  state: sanitizedString(2, 80),
  pincode: pincodeSchema,
  landmark: optionalSanitizedString(120),
});

export const pharmacyContactSchema = z.object({
  phone: phoneSchema,
  whatsapp: phoneSchema,
  email: z.string().trim().email().toLowerCase().optional().or(z.literal('')),
});

export const createPharmacySchema = z.object({
  name: sanitizedString(2, 120),
  slug: slugSchema.optional(),
  ownerId: objectIdSchema.optional(),
  logoUrl: z.string().trim().max(500).optional(),
  description: optionalSanitizedString(1500),
  address: pharmacyAddressSchema,
  contact: pharmacyContactSchema,
  timings: z.array(storeTimingSchema).max(7).optional(),
  homeDeliveryAvailable: z.boolean().optional(),
  homeDeliveryNote: optionalSanitizedString(300),
});

export const updatePharmacySchema = createPharmacySchema.partial();

export const updatePharmacyStatusSchema = z.object({
  status: z.enum(PHARMACY_STATUSES),
});

// Drug licence schemas (configurable optional issue/expiry dates)
export const drugLicenceSchema = z.object({
  licenceNumber: sanitizedString(3, 80),
  licenceType: sanitizedString(2, 100),
  licenceHolderName: optionalSanitizedString(120),
  issuingAuthority: sanitizedString(2, 150),
  issueDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()).or(z.literal('')),
  expiryDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()).or(z.literal('')),
  documentId: objectIdSchema.optional(),
});

export const updateDrugLicenceSchema = drugLicenceSchema.partial();

// Pharmacist schemas
export const pharmacistSchema = z.object({
  fullName: sanitizedString(2, 100),
  registrationNumber: sanitizedString(2, 80),
  registrationAuthority: sanitizedString(2, 150),
  qualification: optionalSanitizedString(120),
  photoUrl: z.string().trim().max(500).optional(),
  documentId: objectIdSchema.optional(),
  isPrimary: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const updatePharmacistSchema = pharmacistSchema.partial();

// Document review
export const documentUploadMetaSchema = z.object({
  category: z.enum(DOCUMENT_CATEGORIES),
});

export const reviewDocumentSchema = z.object({
  status: z.enum([VERIFICATION_STATUSES[1], VERIFICATION_STATUSES[2]]),
  reviewNotes: optionalSanitizedString(500),
});

function optionalNonNegativeNumber(intOnly = false) {
  return z.preprocess((val) => {
    if (val === '' || val === null || val === undefined) return undefined;
    if (typeof val === 'number' && Number.isNaN(val)) return undefined;
    if (typeof val === 'string') {
      const cleaned = val
        .replace(/[₹,\s]/g, '')
        .replace(/^rs\.?/i, '')
        .trim();
      if (!cleaned) return undefined;
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : val;
    }
    return val;
  }, intOnly ? z.number().int().min(0).max(999_999).optional() : z.number().min(0).max(9_999_999).optional());
}

function optionalMedicineSchedule() {
  return z.preprocess((val) => {
    if (val === '' || val === null || val === undefined) return undefined;
    return val;
  }, z.enum(MEDICINE_SCHEDULES).optional());
}

// Medicine schemas
const medicineBaseSchema = z.object({
  serialNumber: optionalNonNegativeNumber(true),
  units: optionalSanitizedString(40),
  name: optionalSanitizedString(120),
  brandName: optionalSanitizedString(120),
  genericName: optionalSanitizedString(120),
  packing: optionalSanitizedString(80),
  strength: optionalSanitizedString(60),
  manufacturer: optionalSanitizedString(120),
  category: optionalSanitizedString(80),
  scheduleType: optionalMedicineSchedule(),
  storageCondition: optionalSanitizedString(100),
  availabilityStatus: z.enum(AVAILABILITY_STATUSES).default('IN_STOCK'),
  totalUnits: optionalNonNegativeNumber(true),
  currentStock: optionalNonNegativeNumber(false),
  batchNo: optionalSanitizedString(60),
  expiryDate: optionalSanitizedString(40),
  ptr: optionalNonNegativeNumber(false),
  ptc: optionalNonNegativeNumber(false),
  mrp: optionalNonNegativeNumber(false),
});

export const medicineSchema = medicineBaseSchema.superRefine((val, ctx) => {
  if (!val.name?.trim() && !val.brandName?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['brandName'],
      message: 'Brand Name is required',
    });
  }
});

export const updateMedicineSchema = medicineBaseSchema.partial();

export const bulkMedicineImportSchema = z.object({
  csvContent: z.string().min(1, 'CSV content is required').max(500_000),
});

// Template & Website Configuration schemas
export const updateTemplateAdminSchema = z.object({
  isEnabled: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isDefault: z.boolean().optional(),
});

export const updateWebsiteConfigSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS).optional(),
  customDomain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/, 'Enter a valid domain name')
    .optional()
    .or(z.literal('')),
  primaryColor: hexColorSchema.optional(),
  accentColor: hexColorSchema.optional(),
  heroTitle: optionalSanitizedString(140),
  heroSubtitle: optionalSanitizedString(280),
  aboutText: optionalSanitizedString(2000),
  healthInfoText: optionalSanitizedString(2000),
  showHomeDelivery: z.boolean().optional(),
  showMedicines: z.boolean().optional(),
  showPharmacists: z.boolean().optional(),
  showLicence: z.boolean().optional(),
  status: z.enum(WEBSITE_STATUSES).optional(),
});

// Billing schemas
export const invoiceLineItemSchema = z.object({
  description: sanitizedString(2, 200),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
});

export const createInvoiceSchema = z.object({
  pharmacyId: objectIdSchema,
  title: sanitizedString(2, 160),
  lineItems: z.array(invoiceLineItemSchema).min(1),
  taxAmount: z.number().nonnegative().default(0),
  dueDate: z.string().min(4),
  notes: optionalSanitizedString(500),
});

export const recordPaymentSchema = z.object({
  amount: z.number().positive('Payment amount must be positive'),
  method: z.enum(PAYMENT_METHODS),
  referenceNumber: optionalSanitizedString(100),
  paidAt: z.string().optional(),
  notes: optionalSanitizedString(300),
});

export const servicePricingSchema = z.object({
  websiteSetupFee: z.number().nonnegative(),
  annualHostingMaintenanceFee: z.number().nonnegative(),
  customDomainSetupFee: z.number().nonnegative(),
  currency: z.string().trim().min(3).max(5).default('INR'),
});

export const createContactInquirySchema = z.object({
  visitorName: sanitizedString(2, 100),
  phone: phoneSchema,
  email: z.string().trim().email('Enter a valid email').toLowerCase().optional().or(z.literal('')),
  subject: optionalSanitizedString(140),
  message: sanitizedString(5, 2000),
});

// Publication readiness validator for build engine
export function validatePublicSiteReadiness(data: PublicPharmacySiteData): {
  valid: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const type = data.pharmacy.businessType ?? 'PHARMACY';
  const isPharmacy = type === 'PHARMACY';
  if (!isPharmacy) {
    const key = type === 'CLINIC' ? 'practitioner' : type === 'HOSPITAL' ? 'departments' : 'modalities';
    if (!data.pharmacy.clinical?.[key]) reasons.push('Clinical service details are required.');
  }
  if (!data.pharmacy.name || data.pharmacy.name.trim().length < 2) {
    reasons.push('Pharmacy name is required.');
  }
  if (!data.pharmacy.address.street || !data.pharmacy.address.state || !data.pharmacy.address.city || !data.pharmacy.address.pincode) {
    reasons.push('Pharmacy city and PIN code are required.');
  }
  if (!data.pharmacy.contact.phone || (isPharmacy && !data.pharmacy.contact.whatsapp)) {
    reasons.push('Pharmacy phone and WhatsApp numbers are required.');
  }
  if (isPharmacy && data.pharmacy.licences.length === 0) {
    reasons.push('At least one Drug Licence record is required.');
  }
  if (requiresHospitalDisclosures(data.pharmacy)) {
    const issue = hospitalDisclosureIssue(data.pharmacy.medicines);
    if (issue) reasons.push(issue);
  }
  if (isPharmacy && data.pharmacy.pharmacists.length === 0) {
    reasons.push('At least one active Pharmacist record is required.');
  }
  if (!TEMPLATE_IDS.includes(data.website.templateId)) {
    reasons.push('A valid website template must be selected.');
  }
  return {
    valid: reasons.length === 0,
    reasons,
  };
}
