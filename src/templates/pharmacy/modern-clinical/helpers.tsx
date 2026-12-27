import { useState } from 'react';
import { Building2, UserRound } from 'lucide-react';
import { formatFullAddress, safeCloudinaryImage } from '../../../components/shared.js';
import type { PublicPharmacySiteData, StoreTiming } from '../../../shared/types.js';

export const TEMPLATE_03_DEFAULTS = {
  forest: '#154B3B',
  amber: '#D2A45E',
  ivory: '#FBF8F3',
  plum: '#3B1830',
  plumDeep: '#281020',
  teal: '#1D6B63',
  tealSoft: '#EBF3F1',
  sage: '#E6EFE8',
  charcoal: '#2E1826',
  hairline: '#E3DCD4',
} as const;

const STORE_TYPE_LABELS = {
  RETAIL: 'Retail Pharmacy',
  HOSPITAL: 'Hospital / In-Patient Pharmacy',
  WHOLESALE: 'Wholesale Pharmacy',
  BOTH: 'Retail & Wholesale Pharmacy',
} as const;

export function formatPharmacyType(storeType?: string, servesInPatients?: boolean): string {
  const base =
    storeType && storeType in STORE_TYPE_LABELS
      ? STORE_TYPE_LABELS[storeType as keyof typeof STORE_TYPE_LABELS]
      : 'Pharmacy';
  if (servesInPatients && storeType !== 'HOSPITAL') {
    return `${base} · In-Patient Supply`;
  }
  return base;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Ensures owner-supplied brand colors remain WCAG AA legible against light ivory
 * and white backgrounds; otherwise falls back cleanly to Deep Forest Green (#154B3B).
 */
export function accessibleBrandColor(
  value?: string,
  fallback: string = TEMPLATE_03_DEFAULTS.forest,
): string {
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return fallback;
  const lum = relativeLuminance(value);
  return lum <= 0.17 ? value : fallback;
}

export function safeAccentColor(
  value?: string,
  fallback: string = TEMPLATE_03_DEFAULTS.teal,
): string {
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return fallback;
  return relativeLuminance(value) <= 0.26 ? value : fallback;
}

export function safeWebUrl(value?: string): string {
  if (!value || !/^https?:\/\//i.test(value) || /[\s\\<>]/.test(value)) return '';
  try {
    const parsed = new URL(value);
    if (parsed.username || parsed.password) return '';
    return value;
  } catch {
    return '';
  }
}

export function safePublicPhone(value?: string): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');
  if (!/^\+?[\d -]+$/.test(value) || digits.length < 10 || digits.length > 15) return '';
  return value;
}

export function safePublicWhatsApp(value?: string): string {
  const clean = safePublicPhone(value).replace(/[^0-9]/g, '');
  if (!clean) return '';
  return clean.length === 10 ? `91${clean}` : clean;
}

export function safePublicEmail(value?: string): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed || !/^[^\s?&#@]+@[^\s?&#@]+\.[^\s?&#@]+$/.test(trimmed)) return undefined;
  return trimmed;
}

export function safePublicImage(src?: string): string | undefined {
  return safeCloudinaryImage(src);
}

export function formatIstDate(value?: string): string | undefined {
  if (!value || !Number.isFinite(Date.parse(value))) return undefined;
  return new Date(value).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function format12HourTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatAddressText(address: PublicPharmacySiteData['pharmacy']['address']): string {
  if (address.state && address.pincode) {
    return formatFullAddress(address);
  }
  return [address.street, address.landmark, address.city, address.state, address.pincode]
    .filter(Boolean)
    .join(', ');
}

export function summarizeStoreTimings(timings: StoreTiming[]): string {
  if (!timings.length) return '';
  const openDays = timings.filter((t) => t.isOpen && t.openTime && t.closeTime);
  if (openDays.length === 0) {
    return timings.every((t) => !t.isOpen) ? 'Closed on listed days' : '';
  }
  const first = openDays[0];
  const dayLabel =
    openDays.length === 7 ? 'Mon–Sun' : openDays.length === 6 ? '6 days/wk' : `${openDays.length} days/wk`;
  return `${dayLabel}: ${format12HourTime(first.openTime)} – ${format12HourTime(first.closeTime)}`;
}

export function getTodayIstName(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  } catch {
    return '';
  }
}

function toMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

export function getStoreOpenStatus(timings: StoreTiming[]): {
  label: string;
  isOpenNow: boolean | null;
  todayDay: string;
} {
  const todayDay = getTodayIstName();
  const todayTiming = timings.find((t) => t.day === todayDay);
  if (!todayTiming) return { label: '', isOpenNow: null, todayDay };
  if (!todayTiming.isOpen) return { label: 'Closed today', isOpenNow: false, todayDay };
  const openMin = toMinutes(todayTiming.openTime);
  const closeMin = toMinutes(todayTiming.closeTime);
  if (openMin === null || closeMin === null) {
    return { label: 'Open today', isOpenNow: true, todayDay };
  }
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }).formatToParts(new Date());
    const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const nowMin = hh * 60 + mm;
    const isOpenNow =
      closeMin > openMin
        ? nowMin >= openMin && nowMin < closeMin
        : nowMin >= openMin || nowMin < closeMin;
    return {
      label: isOpenNow
        ? `Open now · until ${format12HourTime(todayTiming.closeTime)}`
        : `Closed now · opens ${format12HourTime(todayTiming.openTime)}`,
      isOpenNow,
      todayDay,
    };
  } catch {
    return {
      label: `${format12HourTime(todayTiming.openTime)} – ${format12HourTime(todayTiming.closeTime)}`,
      isOpenNow: null,
      todayDay,
    };
  }
}

export function sanitizeSiteForTemplate03(
  data: PublicPharmacySiteData,
): PublicPharmacySiteData {
  const { pharmacy: p, website: w } = data;
  const review = p.stockConfirmation;
  const invalidConfirmationDate =
    review?.lastConfirmedAt && !Number.isFinite(Date.parse(review.lastConfirmedAt));
  const genericDefaults = [
    'Trusted pharmacy in ',
    'Trusted pharmacy serving ',
    'Trusted neighbourhood medical store in ',
  ].map((prefix) => `${prefix}${p.address.city}`.trim());

  const safePrimary = accessibleBrandColor(w.primaryColor, TEMPLATE_03_DEFAULTS.plum);
  const safeAccent = safeAccentColor(w.accentColor, TEMPLATE_03_DEFAULTS.teal);

  return {
    ...data,
    website: {
      ...w,
      publicUrl: safeWebUrl(w.publicUrl),
      primaryColor: safePrimary,
      accentColor: safeAccent,
      heroSubtitle: genericDefaults.includes(w.heroSubtitle?.trim() ?? '') ? '' : w.heroSubtitle,
    },
    pharmacy: {
      ...p,
      logoUrl: safePublicImage(p.logoUrl),
      stockConfirmation: invalidConfirmationDate
        ? { ...review, lastConfirmedAt: undefined }
        : review,
      pharmacists: p.pharmacists.map((person) => ({
        ...person,
        photoUrl: safePublicImage(person.photoUrl),
      })),
      contact: {
        phone: safePublicPhone(p.contact.phone),
        whatsapp: safePublicWhatsApp(p.contact.whatsapp),
        email: safePublicEmail(p.contact.email),
      },
    },
  };
}

export function resolveTemplate03Palette(website: PublicPharmacySiteData['website']) {
  const useDefaultEditorial =
    !website.primaryColor ||
    website.primaryColor.toLowerCase() === TEMPLATE_03_DEFAULTS.forest.toLowerCase() ||
    website.primaryColor.toLowerCase() === TEMPLATE_03_DEFAULTS.plum.toLowerCase();
  return {
    plum: useDefaultEditorial ? TEMPLATE_03_DEFAULTS.plum : accessibleBrandColor(website.primaryColor, TEMPLATE_03_DEFAULTS.plum),
    teal: safeAccentColor(
      website.accentColor?.toLowerCase() === TEMPLATE_03_DEFAULTS.amber.toLowerCase()
        ? TEMPLATE_03_DEFAULTS.teal
        : website.accentColor,
      TEMPLATE_03_DEFAULTS.teal,
    ),
  };
}

export function IdentityMedia({
  src,
  alt,
  className,
  variant,
}: {
  src?: string;
  alt: string;
  className: string;
  variant: 'logo' | 'pharmacist';
}) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <span className={className} aria-hidden="true">
      {variant === 'logo' ? (
        <Building2 size={22} strokeWidth={1.8} />
      ) : (
        <UserRound size={30} strokeWidth={1.6} />
      )}
    </span>
  );
}

export function PharmacyCrossMark({ className = '' }: { className?: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12.5 3.5H19.5V12.5H28.5V19.5H19.5V28.5H12.5V19.5H3.5V12.5H12.5V3.5Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function safeStockGuidance(healthInfoText?: string): Array<{ title: string; body: string }> {
  const items: Array<{ title: string; body: string }> = [];
  if (healthInfoText?.trim()) {
    items.push({ title: 'Pharmacy Health Advisory', body: healthInfoText.trim() });
  }
  items.push(
    {
      title: 'Follow your prescription carefully',
      body: 'Take prescription medicines strictly as advised by a registered medical practitioner or pharmacist.',
    },
    {
      title: 'Verify seal, batch & expiry',
      body: 'Before using any medicine pack, inspect the outer seal, storage label, and printed expiry date.',
    },
    {
      title: 'Store medicines safely',
      body: 'Keep medicines in a cool, dry place away from direct sunlight and out of reach of children.',
    },
    {
      title: 'Share current medicines & allergies',
      body: 'Let the dispensing pharmacist know about ongoing medications or allergies to avoid interactions.',
    },
  );
  return items;
}
