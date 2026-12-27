import type { TEMPLATE_IDS } from '../src/shared/config.js';
import type { PublicPharmacySiteData } from '../src/shared/types.js';

export function makeSampleSite(
  templateId: (typeof TEMPLATE_IDS)[number],
  storeType: 'RETAIL' | 'HOSPITAL' = 'HOSPITAL',
): PublicPharmacySiteData {
  return {
    pharmacy: {
      id: '507f1f77bcf86cd799439099',
      name: 'Kashi Wellness Pharmacy',
      slug: 'kashi-wellness-pharmacy',
      tagline: 'Your Neighborhood Pharmacy for Genuine Medicines',
      storeType,
      servesInPatients: storeType === 'HOSPITAL',
      stockLastUpdatedAt: '2026-12-10T10:00:00.000Z',
      description: 'Serving neighbourhood families with genuine prescription medicines.',
      registrations: {
        legalBusinessName: 'Kashi Wellness Chemists Pvt Ltd',
        gstNumber: '09ABCDE1234F1Z5',
        fssaiNumber: '12345678901234',
        shopEstablishmentNumber: 'UP-SHP-VNS-101',
      },
      address: {
        street: 'C-21 Sigra Road',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        pincode: '221010',
      },
      contact: {
        phone: '+919876501234',
        whatsapp: '+919876501234',
        email: 'care@kashiwellness.in',
      },
      timings: [
        { day: 'Monday', isOpen: true, openTime: '08:30', closeTime: '22:00' },
        { day: 'Sunday', isOpen: false, openTime: '09:00', closeTime: '14:00' },
      ],
      homeDeliveryAvailable: true,
      homeDeliveryNote: 'Free within 3 km',
      licences: [
        {
          licenceNumber: 'UP-VNS-20B-9001',
          licenceType: 'Retail Drug Licence (Form 20 & Form 21)',
          licenceHolderName: 'Smt. Kavita Tiwari',
          issuingAuthority: 'UPFSDA Uttar Pradesh',
          issueDate: '2024-04-01T00:00:00.000Z',
          expiryDate: '2029-03-31T00:00:00.000Z',
          verificationStatus: 'VERIFIED',
        },
      ],
      pharmacists: [
        {
          fullName: 'Dr. Meera Tiwari',
          registrationNumber: 'UPPC-44120',
          registrationAuthority: 'UP Pharmacy Council',
          qualification: 'B.Pharm',
          photoUrl: '/images/pharmacist-default.jpg',
          isPrimary: true,
        },
      ],
      medicines: [
        {
          serialNumber: 1,
          units: 'Tablets',
          name: 'Dolo 650mg',
          brandName: 'Dolo 650mg',
          genericName: 'Paracetamol IP 650mg',
          packing: '1x15 Tabs',
          strength: '650mg',
          manufacturer: 'Micro Labs Ltd',
          category: 'Fever & Pain',
          scheduleType: 'OTC',
          storageCondition: 'Store below 25°C',
          availabilityStatus: 'IN_STOCK',
          totalUnits: 15,
          currentStock: 120,
          batchNo: 'DL2608A',
          expiryDate: '2028-03',
          ptr: 24.1,
          ptc: 30.5,
          mrp: 33.76,
          lastUpdatedAt: '2026-12-10T10:00:00.000Z',
        },
      ],
    },
    website: {
      templateId,
      primaryColor: '#15803D',
      accentColor: '#0F766E',
      heroTitle: 'Kashi Wellness Pharmacy',
      heroSubtitle: 'Genuine Medicines & Pharmacist Advice in Varanasi',
      showHomeDelivery: true,
      showMedicines: true,
      showPharmacists: true,
      showLicence: true,
      status: 'PUBLISHED',
      publicUrl: 'https://deskoms.com/kashi-wellness-pharmacy',
    },
    generatedAt: '2026-12-14T00:00:00.000Z',
  };
}
