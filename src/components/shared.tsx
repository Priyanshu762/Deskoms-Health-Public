import * as React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Phone, MessageCircle, Search, ShieldCheck, Clock, MapPin, X } from 'lucide-react';
import { isHospitalOrInPatient, type StoreType } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';

export function formatStoreTypeLabel(storeType?: StoreType, servesInPatients?: boolean): string {
  if (storeType === 'HOSPITAL') return 'Hospital / In-Patient Pharmacy';
  if (storeType === 'WHOLESALE') return 'Licensed Wholesale Pharmacy';
  if (storeType === 'BOTH') {
    return servesInPatients
      ? 'Retail, Wholesale & In-Patient Pharmacy'
      : 'Retail & Wholesale Pharmacy';
  }
  return servesInPatients ? 'Retail & In-Patient Pharmacy' : 'Licensed Retail Pharmacy';
}

export function stockConfirmationLabel(review?: PublicPharmacySiteData['pharmacy']['stockConfirmation']) {
  if (!review?.lastConfirmedAt || review.status === 'UNCONFIRMED') {
    return 'Stock list unconfirmed. Check availability with the pharmacy.';
  }
  const time = new Date(review.lastConfirmedAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
  });
  const notice = review.status === 'OVERDUE' ? 'Weekly confirmation overdue. Check availability with the pharmacy. ' : '';
  return notice + 'Entire list last confirmed ' + time + ' IST';
}

export function safeCloudinaryImage(src?: string): string | undefined {
  if (!src || /[<>\s\\]|\/(private|documents|authenticated)\//i.test(src)) return undefined;
  if (/^\/images\/[\w.-]+\.(png|jpe?g|webp)$/i.test(src)) return src;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(src)) return undefined;
  try {
    const parsed = new URL(src);
    if (
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === 'res.cloudinary.com' &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.href;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function PharmacistAvatar({
  photoUrl,
  fullName,
  className = 'h-12 w-12 rounded-xl object-cover border border-slate-200 shrink-0 bg-white',
}: {
  photoUrl?: string;
  fullName: string;
  className?: string;
}) {
  return (
    <img
      src={safeCloudinaryImage(photoUrl) || '/images/pharmacist-default.jpg'}
      alt={fullName}
      className={className}
    />
  );
}

const ENTITY_TYPE_LABELS: Record<string, string> = {
  PROPRIETORSHIP: 'Proprietorship',
  PARTNERSHIP: 'Partnership Firm',
  LLP: 'LLP',
  PRIVATE_LIMITED: 'Private Limited',
  OTHER: 'Other',
};

export function getRegistrationItems(
  registrations?: PublicPharmacySiteData['pharmacy']['registrations'],
): Array<{ label: string; value: string }> {
  if (!registrations) return [];
  return [
    registrations.legalBusinessName
      ? { label: 'Registered Entity', value: registrations.legalBusinessName }
      : null,
    registrations.businessEntityType
      ? {
          label: 'Entity Type',
          value: ENTITY_TYPE_LABELS[registrations.businessEntityType] ?? registrations.businessEntityType,
        }
      : null,
    registrations.gstNumber ? { label: 'GSTIN', value: registrations.gstNumber } : null,
    registrations.fssaiNumber ? { label: 'FSSAI Reg.', value: registrations.fssaiNumber } : null,
    registrations.shopEstablishmentNumber
      ? { label: 'Shop / Trade Reg.', value: registrations.shopEstablishmentNumber }
      : null,
    registrations.udyamNumber ? { label: 'Udyam / MSME Reg.', value: registrations.udyamNumber } : null,
  ].filter((x): x is { label: string; value: string } => Boolean(x));
}

export function StoreRegistrationsBlock({
  registrations,
  dark = false,
}: {
  registrations?: PublicPharmacySiteData['pharmacy']['registrations'];
  dark?: boolean;
}) {
  const items = getRegistrationItems(registrations);
  if (items.length === 0) return null;

  return (
    <div
      className={`mt-3 rounded-lg border px-3 py-2.5 text-xs grid sm:grid-cols-2 gap-x-4 gap-y-1.5 ${
        dark
          ? 'border-slate-800 bg-slate-950/70 text-slate-300'
          : 'border-slate-200/80 bg-slate-50/70 text-slate-700'
      }`}
    >
      {items.map((item) => (
        <div key={item.label} className="truncate">
          <span className="opacity-70">{item.label}: </span>
          <span className="font-medium">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export function useMedicineSearch(medicines: PublicPharmacySiteData['pharmacy']['medicines']) {
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      if (statusFilter !== 'ALL' && m.availabilityStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.brandName?.toLowerCase().includes(q) ?? false) ||
        (m.genericName?.toLowerCase().includes(q) ?? false) ||
        (m.strength?.toLowerCase().includes(q) ?? false) ||
        (m.category?.toLowerCase().includes(q) ?? false) ||
        (m.storageCondition?.toLowerCase().includes(q) ?? false) ||
        (m.packing?.toLowerCase().includes(q) ?? false) ||
        (m.units?.toLowerCase().includes(q) ?? false) ||
        (m.batchNo?.toLowerCase().includes(q) ?? false) ||
        (m.manufacturer?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [medicines, query, statusFilter]);

  return { query, setQuery, statusFilter, setStatusFilter, filtered };
}

export function formatMedicineMrp(mrp?: number): string {
  if (typeof mrp !== 'number' || Number.isNaN(mrp)) return '—';
  return `₹${mrp.toFixed(2)}`;
}

export function formatIstDate(iso?: string, fallback = 'Not provided'): string {
  if (!iso || !Number.isFinite(Date.parse(iso))) return fallback;
  return new Date(iso).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimingRange(timing: {
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
}): string {
  if (!timing.isOpen) return 'Closed';
  if (!timing.openTime || !timing.closeTime) return 'Hours not provided';
  return `${timing.openTime} – ${timing.closeTime}`;
}

export function licenceVerificationLabel(status?: string): string {
  if (status === 'VERIFIED') return 'Verified';
  if (status === 'REJECTED') return 'Rejected';
  return 'Pending review';
}

export function formatWhatsAppUrl(whatsapp: string, pharmacyName: string): string {
  const rawDigits = whatsapp.replace(/[^0-9]/g, '');
  if (!rawDigits) return '';
  const digits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
  const text = encodeURIComponent(`Hello ${pharmacyName}, I would like to enquire about a medicine.`);
  return `https://wa.me/${digits}?text=${text}`;
}

export function formatTelUrl(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, '')}`;
}

export function formatFullAddress(address: PublicPharmacySiteData['pharmacy']['address']): string {
  const statePin = [address.state?.trim(), address.pincode?.trim()].filter(Boolean).join(' - ');
  return [address.street?.trim(), address.landmark?.trim(), address.city?.trim(), statePin]
    .filter(Boolean)
    .join(', ');
}

export function availabilityLabel(status: string): string {
  if (status === 'IN_STOCK') return 'In Stock';
  if (status === 'LOW_STOCK') return 'Low Stock';
  return 'Out of Stock';
}

export function availabilityBadgeClass(status: string): string {
  if (status === 'IN_STOCK') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'LOW_STOCK') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

export function StoreQrBlock({
  url,
  pharmacyName,
  dark = false,
}: {
  url: string;
  pharmacyName: string;
  dark?: boolean;
}) {
  if (!url) {
    return (
      <div
        className={`inline-flex items-center gap-4 rounded-xl border p-4 ${
          dark ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-75">Store Website QR</p>
          <p className="mt-1 text-sm font-medium truncate">{pharmacyName}</p>
          <p className="mt-0.5 text-xs opacity-70">Custom domain pending activation</p>
        </div>
      </div>
    );
  }
  return (
    <div
      className={`inline-flex items-center gap-4 rounded-xl border p-4 ${
        dark ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="rounded-lg bg-white p-2 shrink-0">
        <QRCodeSVG value={url} size={84} level="M" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-75">Scan Store QR</p>
        <p className="mt-1 text-sm font-medium truncate">{pharmacyName}</p>
        <p className="mt-0.5 text-xs opacity-70 break-all">{url}</p>
      </div>
    </div>
  );
}

export function ContactButtons({
  phone,
  whatsapp,
  pharmacyName,
  primaryColor,
}: {
  phone: string;
  whatsapp: string;
  pharmacyName: string;
  primaryColor: string;
}) {
  const hasPhone = Boolean(phone?.trim());
  const waUrl = formatWhatsAppUrl(whatsapp || '', pharmacyName);
  if (!hasPhone && !waUrl) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {hasPhone ? (
        <a
          href={formatTelUrl(phone)}
          style={{ backgroundColor: primaryColor }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-opacity hover:opacity-90"
        >
          <Phone className="h-4 w-4" />
          Call {phone}
        </a>
      ) : null}
      {waUrl ? (
        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp Store
        </a>
      ) : null}
    </div>
  );
}

export function MedicineSearchControls({
  query,
  setQuery,
  statusFilter,
  setStatusFilter,
  dark = false,
  actions,
}: {
  query: string;
  setQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  dark?: boolean;
  actions?: React.ReactNode;
}) {
  const hasFilters = Boolean(query.trim()) || statusFilter !== 'ALL';

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search medicine, brand, salt, or category..."
          aria-label="Search medicines"
          className={`w-full rounded-lg border pl-9 py-2 text-sm focus:outline-none focus:ring-2 ${
            query ? 'pr-9' : 'pr-3'
          } ${
            dark
              ? 'border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-400 focus:ring-cyan-500/40'
              : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-emerald-600/25 focus:border-[#0E7C42]'
          }`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear medicine search"
            className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 cursor-pointer ${
              dark
                ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter medicine availability"
          className={`flex-1 sm:flex-none rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
            dark
              ? 'border-slate-700 bg-slate-900 text-slate-100 focus:ring-cyan-500/40'
              : 'border-slate-200 bg-white text-slate-800 focus:ring-emerald-600/25 focus:border-[#0E7C42]'
          }`}
        >
          <option value="ALL">All Availability</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('ALL');
            }}
            className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              dark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Reset
          </button>
        ) : null}
        {actions}
      </div>
    </div>
  );
}

export function MedicineStockTable({
  medicines,
  phone,
  storeType,
  servesInPatients,
  stockConfirmation,
  tone = 'light',
}: {
  medicines: PublicPharmacySiteData['pharmacy']['medicines'];
  phone: string;
  storeType?: StoreType;
  servesInPatients?: boolean;
  stockConfirmation?: PublicPharmacySiteData['pharmacy']['stockConfirmation'];
  tone?: 'light' | 'dark' | 'warm';
}) {
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';
  const hospitalDisclosures = isHospitalOrInPatient(storeType, servesInPatients);
  const confirmation = stockConfirmationLabel(stockConfirmation);
  const warning = !stockConfirmation?.lastConfirmedAt || stockConfirmation.status === 'OVERDUE';

  if (medicines.length === 0) {
    return (
      <p
        className={`rounded-xl border border-dashed p-6 text-center text-sm ${
          isDark
            ? 'border-slate-700 text-slate-400'
            : isWarm
              ? 'border-amber-900/20 text-stone-500'
              : 'border-slate-200 text-slate-500'
        }`}
      >
        No medicines matched your search. Call or WhatsApp {phone} for immediate availability.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className={warning
          ? 'rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950'
          : isDark ? 'text-slate-300' : 'text-slate-600'}>{confirmation}</span>
        {hospitalDisclosures ? (
          <span
            className={`rounded-full px-2.5 py-0.5 font-medium border ${
              isDark
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            Hospital / In-Patient Disclosure (Manufacturer, PTR, PTC &amp; Batch)
          </span>
        ) : null}
      </div>

      {/* Desktop / Tablet Stock Register */}
      <div
        className={`hidden md:block overflow-x-auto rounded-xl border ${
          isDark
            ? 'border-slate-800 bg-slate-900/70'
            : isWarm
              ? 'border-amber-900/15 bg-white'
              : 'border-slate-200 bg-white'
        }`}
      >
        <table className="w-full text-left text-xs border-collapse">
          <thead
            className={`text-[11px] uppercase tracking-wider border-b ${
              isDark
                ? 'bg-slate-950 text-slate-400 border-slate-800'
                : isWarm
                  ? 'bg-stone-50 text-stone-600 border-amber-900/10'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            <tr>
              <th className="px-3 py-2.5">S.No.</th>
              <th className="px-3 py-2.5">Units</th>
              <th className="px-3 py-2.5">Brand Name</th>
              <th className="px-3 py-2.5">Generic Name</th>
              <th className="px-3 py-2.5">Packing</th>
              <th className="px-3 py-2.5">Availability</th>
              {hospitalDisclosures ? (
                <>
                  <th className="px-3 py-2.5">Manufacturer</th>
                  <th className="px-3 py-2.5 text-right">PTR</th>
                  <th className="px-3 py-2.5 text-right">PTC</th>
                  <th className="px-3 py-2.5 text-right">Stock</th>
                  <th className="px-3 py-2.5">Batch No.</th>
                  <th className="px-3 py-2.5">Expiry Dt.</th>
                </>
              ) : null}
              <th className="px-3 py-2.5 text-right">MRP</th>
            </tr>
          </thead>
          <tbody
            className={`divide-y ${
              isDark ? 'divide-slate-800' : isWarm ? 'divide-stone-100' : 'divide-slate-100'
            }`}
          >
            {medicines.map((m, i) => (
              <tr
                key={`${m.name}-${m.batchNo ?? i}-${i}`}
                className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/70'}
              >
                <td className={`px-3 py-2.5 font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {m.serialNumber ?? i + 1}
                </td>
                <td className={`px-3 py-2.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {m.units || '—'}
                </td>
                <td className={`px-3 py-2.5 font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>{hospitalDisclosures && !m.brandName?.trim()
                      ? 'Brand not provided · Medicine: ' + m.name : m.brandName || m.name}</span>
                    {m.strength && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {m.strength}
                      </span>
                    )}
                    {m.scheduleType && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          isDark
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {m.scheduleType.replace('SCHEDULE_', 'Sch ')}
                      </span>
                    )}
                  </div>
                  {(m.category || m.storageCondition) && (
                    <div className={`mt-0.5 text-[11px] font-normal ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {[m.category, m.storageCondition].filter(Boolean).join(' · ')}
                    </div>
                  )}
                </td>
                <td className={`px-3 py-2.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {m.genericName || '—'}
                </td>
                <td className={`px-3 py-2.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <div>{m.packing || '—'}</div>
                  {typeof m.totalUnits === 'number' && (
                    <div className={`text-[10px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {m.totalUnits} units
                    </div>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                      isDark
                        ? m.availabilityStatus === 'IN_STOCK'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : m.availabilityStatus === 'LOW_STOCK'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-red-500/15 text-red-300 border-red-500/30'
                        : availabilityBadgeClass(m.availabilityStatus)
                    }`}
                  >
                    {availabilityLabel(m.availabilityStatus)}
                  </span>
                </td>
                {hospitalDisclosures ? (
                  <>
                    <td className={`px-3 py-2.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {m.manufacturer || '—'}
                    </td>
                    <td className={`px-3 py-2.5 text-right font-mono ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {formatMedicineMrp(m.ptr)}
                    </td>
                    <td className={`px-3 py-2.5 text-right font-mono ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {formatMedicineMrp(m.ptc)}
                    </td>
                    <td className={`px-3 py-2.5 text-right font-mono ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                      {typeof m.currentStock === 'number' ? m.currentStock : '—'}
                    </td>
                    <td className={`px-3 py-2.5 font-mono ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {m.batchNo || '—'}
                    </td>
                    <td className={`px-3 py-2.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {m.expiryDate || '—'}
                    </td>
                  </>
                ) : null}
                <td className={`px-3 py-2.5 text-right font-mono font-semibold ${isDark ? 'text-emerald-300' : 'text-slate-900'}`}>
                  {formatMedicineMrp(m.mrp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Compact Stock Cards */}
      <div className="md:hidden space-y-2.5">
        {medicines.map((m, i) => (
          <div
            key={`${m.name}-${m.batchNo ?? i}-m-${i}`}
            className={`rounded-xl border p-3.5 space-y-2 text-xs ${
              isDark
                ? 'border-slate-800 bg-slate-900/80 text-slate-200'
                : isWarm
                  ? 'border-amber-900/15 bg-white text-stone-800'
                  : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0" style={hospitalDisclosures ? { overflowWrap: 'anywhere' } : undefined}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    #{m.serialNumber ?? i + 1} · {m.brandName || m.name}
                    {hospitalDisclosures && !m.brandName?.trim() && <span> · Brand not provided</span>}
                  </p>
                  {m.strength && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {m.strength}
                    </span>
                  )}
                  {m.scheduleType && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        isDark
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {m.scheduleType.replace('SCHEDULE_', 'Sch ')}
                    </span>
                  )}
                </div>
                {m.genericName || hospitalDisclosures ? (
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {m.genericName || 'Generic name not provided'}
                  </p>
                ) : null}
              </div>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                  isDark
                    ? m.availabilityStatus === 'IN_STOCK'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : m.availabilityStatus === 'LOW_STOCK'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        : 'bg-red-500/15 text-red-300 border-red-500/30'
                    : availabilityBadgeClass(m.availabilityStatus)
                }`}
              >
                {availabilityLabel(m.availabilityStatus)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] opacity-85"
              style={hospitalDisclosures ? { overflowWrap: 'anywhere' } : undefined}>
              <span>Units: {m.units || '—'}</span>
              <span>Packing: {m.packing || '—'}</span>
              {typeof m.totalUnits === 'number' && <span>Total Units: {m.totalUnits}</span>}
              {m.category && <span>Category: {m.category}</span>}
              {m.storageCondition && <span>Storage: {m.storageCondition}</span>}
              <span>MRP: {formatMedicineMrp(m.mrp)}</span>
              {hospitalDisclosures ? (
                <>
                  <span>Mfg: {m.manufacturer || '—'}</span>
                  <span>PTR: {formatMedicineMrp(m.ptr)}</span>
                  <span>PTC: {formatMedicineMrp(m.ptc)}</span>
                  <span>Stock: {typeof m.currentStock === 'number' ? m.currentStock : '—'}</span>
                  <span>Batch: {m.batchNo || '—'}</span>
                  <span>Expiry: {m.expiryDate || '—'}</span>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { ShieldCheck, Clock, MapPin, Phone, MessageCircle };
