import type { BusinessType, ClinicalProfile, ServiceRate, Requirement } from './healthcare.js';
import type {
  AvailabilityStatus,
  BuildStatus,
  BusinessEntityType,
  DayOfWeek,
  DocumentCategory,
  InvoiceStatus,
  MedicineDisplayStyle,
  MedicineSchedule,
  PaymentMethod,
  PharmacyStatus,
  StoreType,
  TemplateId,
  UserRole,
  VerificationStatus,
  WebsiteStatus,
} from './config.js';

export interface StockConfirmation {
  required: boolean;
  lastConfirmedAt?: string;
  nextDueAt?: string;
  status: 'UNCONFIRMED' | 'CURRENT' | 'DUE_SOON' | 'OVERDUE';
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export interface ApiErrorDetail {
  path?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  pharmacyIds?: string[];
  lastLoginAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface StoreTiming {
  day: DayOfWeek;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface PharmacyAddress {
  street: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface PharmacyContact {
  phone: string;
  whatsapp: string;
  email?: string;
}

export interface PharmacyDTO {
  stockConfirmation?: StockConfirmation;
  businessType?: BusinessType;
  clinical?: ClinicalProfile;
  rates?: ServiceRate[];
  requirements?: Requirement[];
  id: string;
  name: string;
  slug: string;
  ownerId?: string;
  ownerName?: string;
  logoUrl?: string;
  description?: string;
  address: PharmacyAddress;
  contact: PharmacyContact;
  timings: StoreTiming[];
  homeDeliveryAvailable: boolean;
  homeDeliveryNote?: string;
  status: PharmacyStatus;
  profileCompletion: number;
  mandatoryInfoComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyOwnerDTO {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  address?: string;
  pharmacyIds: string[];
  pharmacies?: Array<{ id: string; name: string; slug: string; status: PharmacyStatus }>;
  isActive: boolean;
  createdAt: string;
}

export interface DrugLicenceDTO {
  id: string;
  pharmacyId: string;
  licenceNumber: string;
  licenceType: string;
  issuingAuthority: string;
  issueDate?: string;
  expiryDate?: string;
  documentId?: string;
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PharmacistDTO {
  id: string;
  pharmacyId: string;
  fullName: string;
  registrationNumber: string;
  registrationAuthority: string;
  qualification?: string;
  photoUrl?: string;
  documentId?: string;
  isPrimary: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyDocumentDTO {
  id: string;
  pharmacyId: string;
  uploadedByUserId: string;
  category: DocumentCategory;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  status: VerificationStatus;
  reviewedByUserId?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  createdAt: string;
}

export interface MedicineDTO {
  id: string;
  pharmacyId: string;
  name: string;
  brandName?: string;
  genericName?: string;
  manufacturer?: string;
  category?: string;
  availabilityStatus: AvailabilityStatus;
  lastUpdatedAt: string;
}

export interface WebsiteTemplateDTO {
  id: string;
  templateId: TemplateId;
  name: string;
  description: string;
  category: string;
  defaultPrimaryColor: string;
  defaultAccentColor: string;
  isEnabled: boolean;
  isFeatured: boolean;
  isDefault: boolean;
  supportedSections: string[];
  previewImageUrl?: string;
}

export interface WebsiteConfigurationDTO {
  id: string;
  pharmacyId: string;
  templateId: TemplateId;
  slug: string;
  customDomain?: string;
  primaryColor: string;
  accentColor?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  aboutText?: string;
  healthInfoText?: string;
  showHomeDelivery: boolean;
  showMedicines: boolean;
  showPharmacists: boolean;
  showLicence: boolean;
  status: WebsiteStatus;
  publicationRequestedAt?: string;
  lastPublishedAt?: string;
  activeBuildId?: string;
  updatedAt: string;
}

export interface WebsiteBuildDTO {
  id: string;
  pharmacyId: string;
  pharmacyName?: string;
  pharmacySlug?: string;
  websiteConfigId: string;
  buildNumber: number;
  templateId: TemplateId;
  status: BuildStatus;
  triggeredByUserId: string;
  outputDir?: string;
  artifactPath?: string;
  artifactSizeBytes?: number;
  logs: string[];
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  deployedUrl?: string;
  createdAt: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceDTO {
  id: string;
  pharmacyId: string;
  pharmacyName?: string;
  invoiceNumber: string;
  title: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: InvoiceStatus;
  dueDate: string;
  notes?: string;
  createdAt: string;
}

export interface PaymentDTO {
  id: string;
  invoiceId: string;
  pharmacyId: string;
  amount: number;
  method: PaymentMethod;
  referenceNumber?: string;
  paidAt: string;
  notes?: string;
  createdAt: string;
}

export interface ServicePricingDTO {
  websiteSetupFee: number;
  annualHostingMaintenanceFee: number;
  customDomainSetupFee: number;
  currency: string;
}

export interface SuperAdminDashboardDTO {
  totalPharmacies: number;
  activePharmacies: number;
  pendingPharmacies: number;
  publishedWebsites: number;
  websitesPendingPublication: number;
  totalRevenue: number;
  pendingPayments: number;
  recentPharmacies: PharmacyDTO[];
}

export interface OwnerDashboardDTO {
  pharmacy: PharmacyDTO;
  websiteStatus: WebsiteStatus;
  selectedTemplate: WebsiteTemplateDTO | null;
  profileCompletion: number;
  mandatoryInfoComplete: boolean;
  documentSummary: {
    total: number;
    verified: number;
    pending: number;
    rejected: number;
  };
  licenceCount: number;
  pharmacistCount: number;
  medicineCount: number;
  lastWebsiteUpdate?: string;
  websiteUrl: string;
  qrPayload: string;
}

export interface AuditLogDTO {
  id: string;
  actorUserId?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  pharmacyId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

/**
 * Sanitized public payload consumed by all 10 templates in apps/public-website.
 * Must NEVER contain private documents, owner credentials, or billing records.
 */
export interface PublicPharmacySiteData {
  pharmacy: {
    businessType?: BusinessType;
    clinical?: ClinicalProfile;
    rates?: ServiceRate[];
    id: string;
    name: string;
    slug: string;
    logoUrl?: string;
    tagline?: string;
    storeType?: StoreType;
    servesInPatients?: boolean;
    /** Most recent row edit, never a whole-list confirmation. */
    stockLastUpdatedAt?: string;
    stockConfirmation?: StockConfirmation;
    description?: string;
    address: PharmacyAddress;
    contact: PharmacyContact;
    registrations?: {
      gstNumber?: string;
      fssaiNumber?: string;
      shopEstablishmentNumber?: string;
      udyamNumber?: string;
      legalBusinessName?: string;
      businessEntityType?: BusinessEntityType;
    };
    timings: StoreTiming[];
    homeDeliveryAvailable: boolean;
    homeDeliveryNote?: string;
    licences: Array<{
      licenceNumber: string;
      licenceType: string;
      licenceHolderName?: string;
      issuingAuthority: string;
      issueDate?: string;
      expiryDate?: string;
      verificationStatus: VerificationStatus;
    }>;
    pharmacists: Array<{
      fullName: string;
      registrationNumber: string;
      registrationAuthority: string;
      qualification?: string;
      photoUrl?: string;
      isPrimary: boolean;
    }>;
    medicines: Array<{
      serialNumber?: number;
      units?: string;
      name: string;
      brandName?: string;
      genericName?: string;
      packing?: string;
      strength?: string;
      manufacturer?: string;
      category?: string;
      scheduleType?: MedicineSchedule;
      storageCondition?: string;
      availabilityStatus: AvailabilityStatus;
      totalUnits?: number;
      currentStock?: number;
      batchNo?: string;
      expiryDate?: string;
      ptr?: number;
      ptc?: number;
      mrp?: number;
      sellingPrice?: number;
      showOnWebsite?: boolean;
      imageUrl?: string;
      lastUpdatedAt: string;
    }>;
    featuredMedicines?: Array<{
      serialNumber?: number;
      units?: string;
      name: string;
      brandName?: string;
      genericName?: string;
      packing?: string;
      strength?: string;
      manufacturer?: string;
      category?: string;
      scheduleType?: MedicineSchedule;
      storageCondition?: string;
      availabilityStatus: AvailabilityStatus;
      totalUnits?: number;
      currentStock?: number;
      batchNo?: string;
      expiryDate?: string;
      ptr?: number;
      ptc?: number;
      mrp?: number;
      sellingPrice?: number;
      showOnWebsite?: boolean;
      imageUrl?: string;
      lastUpdatedAt: string;
    }>;
    medicineTotal?: number;
    medicineCounts?: PublicMedicineCounts;
    medicinesNextCursor?: string | null;
    medicinesPaginated?: boolean;
  };
  website: {
    templateId: TemplateId;
    primaryColor: string;
    accentColor: string;
    heroTitle: string;
    heroSubtitle: string;
    aboutText?: string;
    healthInfoText?: string;
    showHomeDelivery: boolean;
    showMedicines: boolean;
    showPharmacists: boolean;
    showLicence: boolean;
    medicineDisplayStyle?: MedicineDisplayStyle;
    hideOutOfStock?: boolean;
    status: WebsiteStatus;
    publicUrl: string;
  };
  missingDisclosures?: Array<{
    id: string;
    title: string;
    explanation: string;
  }>;
  generatedAt: string;
}

export interface PublicMedicineCounts {
  IN_STOCK: number;
  LOW_STOCK: number;
  OUT_OF_STOCK: number;
}

export type PublicMedicineItem = PublicPharmacySiteData['pharmacy']['medicines'][number];

export interface PublicMedicinePageDTO {
  items: PublicMedicineItem[];
  nextCursor: string | null;
  hasMore: boolean;
  totalMatching: number;
  totalListed: number;
  countsByStatus: PublicMedicineCounts;
  resolution: {
    host: string;
    siteKey: string;
    slug: string;
    templateId: TemplateId;
    publicUrl: string;
  };
}
