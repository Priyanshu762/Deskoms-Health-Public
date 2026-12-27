import { useState } from 'react';
import { Building2, UserRound } from 'lucide-react';
import type { PublicPharmacySiteData } from '../../../shared/types.js';

export const TEMPLATE_03_DEFAULTS = {
  forest: '#154B3B',
  amber: '#D2A45E',
  ivory: '#F8F7F2',
  sage: '#E6EFE8',
  charcoal: '#202C27',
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
 * Ensures owner-supplied brand colors remain WCAG AA legible against light ivory (#F8F7F2)
 * and white backgrounds; otherwise falls back cleanly to Deep Forest Green (#154B3B).
 */
export function accessibleBrandColor(value?: string, fallback = TEMPLATE_03_DEFAULTS.forest): string {
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return fallback;
  const lum = relativeLuminance(value);
  // #F8F7F2 luminance is ~0.93. Contrast >= 4.5 requires foreground lum <= 0.17.
  return lum <= 0.17 ? value : fallback;
}

export function safeAccentColor(value?: string, fallback = TEMPLATE_03_DEFAULTS.amber): string {
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return fallback;
  return value;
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
  if (!src || /\/(private|documents|authenticated)\//i.test(src)) return undefined;
  if (/^\/images\/[\w.-]+$/i.test(src)) return src;
  if (/^\/uploads\/public\/[\w.-]+\.(png|jpe?g|webp)$/i.test(src)) {
    const api =
      import.meta.env.VITE_HOSTING_MODE === 'legacy'
        ? safeWebUrl(import.meta.env.VITE_API_URL)
        : '';
    return api ? new URL(src, api).href : src;
  }
  return safeWebUrl(src) || undefined;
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

export function sanitizeSiteForTemplate03(
  data: PublicPharmacySiteData,
): PublicPharmacySiteData {
  const { pharmacy: p, website: w } = data;
  const review = p.stockConfirmation;
  const invalidConfirmationDate =
    review?.lastConfirmedAt && !Number.isFinite(Date.parse(review.lastConfirmedAt));
  const genericDefaults = ['Trusted pharmacy in ', 'Trusted pharmacy serving '].map((prefix) =>
    `${prefix}${p.address.city}`.trim(),
  );

  return {
    ...data,
    website: {
      ...w,
      publicUrl: safeWebUrl(w.publicUrl),
      primaryColor: accessibleBrandColor(w.primaryColor),
      accentColor: safeAccentColor(w.accentColor),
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

export function summarizeStoreTimings(
  timings: PublicPharmacySiteData['pharmacy']['timings'],
): string {
  if (!timings.length) return '';
  const openDays = timings.filter((t) => t.isOpen && t.openTime && t.closeTime);
  if (openDays.length === 0) {
    return timings.every((t) => !t.isOpen) ? 'Closed on listed days' : '';
  }
  const first = openDays[0];
  return `${first.openTime} – ${first.closeTime} (${openDays.length}d/wk)`;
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
        <Building2 className="h-5 w-5" />
      ) : (
        <UserRound className="h-6 w-6" />
      )}
    </span>
  );
}
