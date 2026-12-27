import * as React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Bike,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  HeartPulse,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import {
  availabilityBadgeClass,
  availabilityLabel,
  formatFullAddress,
  formatIstDate,
  formatStoreTypeLabel,
  formatTelUrl,
  formatTimingRange,
  formatWhatsAppUrl,
  licenceVerificationLabel,
  MedicineSearchControls,
  MedicineStockTable,
  PharmacistAvatar,
  stockConfirmationLabel,
  StoreRegistrationsBlock,
} from '../../../components/shared.js';
import {
  DownloadStockPdfButton,
  InfiniteScrollSentinel,
} from '../../../components/StockControls.js';
import { usePublicMedicines } from '../../../engine/PublicStockContext.js';
import {
  PublicFooterPageLinks,
  PublicSubpageContent,
} from '../../../components/PublicPageChrome.js';
import { ContactUsPage } from '../../../pages/ContactUsPage.js';
import { PUBLIC_PAGE_META, usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';

function storeInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'RX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function format12HourTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function summarizeTimings(timings: TemplateProps['data']['pharmacy']['timings']): {
  hoursLine: string;
  daysLine: string;
} {
  const openDays = timings.filter((t) => t.isOpen && t.openTime && t.closeTime);
  if (openDays.length === 0) {
    return {
      hoursLine: timings.some((t) => t.isOpen) ? 'Hours not provided' : 'Closed on listed days',
      daysLine: 'Check weekly schedule',
    };
  }
  const first = openDays[0];
  return {
    hoursLine: `${format12HourTime(first.openTime)} – ${format12HourTime(first.closeTime)}`,
    daysLine: openDays.length === 7 ? '(7 Days a Week)' : `(${openDays.length} Days a Week)`,
  };
}

function getIstWeekday(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: 'Asia/Kolkata',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function PremiumPharmacyTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage, navigatePage, upPharmacy } = usePublicPage();

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [licenceModalOpen, setLicenceModalOpen] = React.useState(false);
  const [pharmacistModalOpen, setPharmacistModalOpen] = React.useState(false);
  const [activeTipIdx, setActiveTipIdx] = React.useState(0);

  const primaryColor = website.primaryColor || '#1E293B';
  const accentColor = website.accentColor || '#B45309';
  const primaryLicence = pharmacy.licences[0];
  const primaryPharmacist =
    pharmacy.pharmacists.find((p) => p.isPrimary) ?? pharmacy.pharmacists[0];
  const timingSummary = summarizeTimings(pharmacy.timings);
  const todayName = getIstWeekday();
  const todayTiming = pharmacy.timings.find((t) => t.day === todayName) ?? pharmacy.timings[0];
  const quickMedicines = pharmacy.medicines.slice(0, 4);
  const stockReview = stockConfirmationLabel(pharmacy.stockConfirmation);
  const storeTypeLabel = formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients);

  const healthTips = React.useMemo(() => {
    const tips: Array<{ title: string; body: string }> = [];
    if (website.healthInfoText) {
      tips.push({ title: 'Store Health Advisory', body: website.healthInfoText });
    }
    tips.push(
      {
        title: 'Use medicines only as prescribed',
        body: 'Avoid self-medication and consult a qualified pharmacist.',
      },
      {
        title: 'Check expiry & batch details',
        body: 'Always inspect blister pack seals and store medicines cleanly.',
      },
      {
        title: 'Complete your full course',
        body: 'Finish prescribed antibiotics even if symptoms improve early.',
      },
      {
        title: 'Drink adequate pure water',
        body: 'Take oral tablets with a full glass of water unless advised otherwise.',
      },
    );
    return tips;
  }, [website.healthInfoText]);

  const currentTip = healthTips[activeTipIdx % healthTips.length];

  const scrollToMedicineSearch = () => {
    document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => searchInputRef.current?.focus(), 300);
  };

  const activeSubpageMeta =
    currentPage === 'compliance'
      ? {
          eyebrow: upPharmacy ? 'UPFSDA Regulatory Disclosures' : 'Statutory Pharmacy Disclosures',
          title: upPharmacy
            ? 'Compliance & Public Disclosures'
            : 'Pharmacy Licences & Disclosures',
          subtitle: `Verified drug licences, appointed pharmacist credentials, and stock records for ${pharmacy.name}.`,
        }
      : currentPage === 'privacy-policy'
        ? {
            eyebrow: 'Patient Trust & Data Care',
            title: 'Privacy Policy',
            subtitle: `How ${pharmacy.name} collects, protects, and handles enquiry and prescription communications.`,
          }
        : {
            eyebrow: 'Direct Pharmacy Desk',
            title: `Contact ${pharmacy.name}`,
            subtitle:
              'Reach our licensed dispensary directly by phone, WhatsApp, or online enquiry for stock checks and care guidance.',
          };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 font-editorial-body flex flex-col">
      {/* Sticky Obsidian-Trimmed Editorial Masthead */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/80 shadow-[0_1px_12px_rgba(30,41,59,0.04)]">
        {/* Top Heritage Utility Strip */}
        <div
          style={{ backgroundColor: primaryColor, borderBottomColor: `${accentColor}66` }}
          className="text-stone-200 border-b text-[11px]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {website.showLicence && primaryLicence?.licenceNumber ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-200">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  Lic. {primaryLicence.licenceNumber}
                </span>
              ) : null}
              <span className="hidden sm:inline-flex items-center gap-1.5 text-stone-300">
                {storeTypeLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {pharmacy.address.city ? (
                <span className="hidden sm:inline-flex items-center gap-1 text-stone-300">
                  <MapPin className="h-3 w-3 shrink-0 text-amber-300" />
                  {pharmacy.address.city}, {pharmacy.address.state}
                </span>
              ) : null}
              {pharmacy.contact.phone ? (
                <a
                  href={formatTelUrl(pharmacy.contact.phone)}
                  className="inline-flex items-center gap-1 font-semibold text-white hover:text-amber-200 transition-colors"
                >
                  <Phone className="h-3 w-3 shrink-0" />
                  {pharmacy.contact.phone}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigatePage('home')}
            className="flex items-center gap-3 text-left group cursor-pointer min-w-0"
          >
            {pharmacy.logoUrl ? (
              <img
                src={pharmacy.logoUrl}
                alt={`${pharmacy.name} logo`}
                className="h-11 w-11 rounded-full object-cover border-2 shadow-xs shrink-0"
                style={{ borderColor: `${accentColor}55` }}
              />
            ) : (
              <div
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `inset 0 0 0 1px ${accentColor}88`,
                }}
                className="h-11 w-11 rounded-full flex items-center justify-center shrink-0 text-amber-200 font-editorial text-sm font-semibold tracking-wider"
                aria-hidden="true"
              >
                {storeInitials(pharmacy.name)}
              </div>
            )}
            <div className="leading-tight min-w-0">
              <p className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-stone-900 group-hover:text-stone-700 transition-colors truncate">
                {pharmacy.name}
              </p>
              <p className="text-[11px] uppercase tracking-[0.15em] text-stone-500 mt-0.5 truncate">
                {pharmacy.address.city
                  ? `${pharmacy.address.city} · ${storeTypeLabel}`
                  : storeTypeLabel}
              </p>
            </div>
          </button>

          <nav
            aria-label="Website page navigation"
            className="hidden md:flex items-center gap-5 text-[13px]"
          >
            {PUBLIC_PAGE_META.map((item) => {
              const active = currentPage === item.page;
              const label =
                item.page === 'compliance' && !upPharmacy ? 'Pharmacy disclosures' : item.label;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => navigatePage(item.page)}
                  aria-current={active ? 'page' : undefined}
                  style={
                    active ? { borderBottomColor: accentColor, color: primaryColor } : undefined
                  }
                  className={`px-1 py-1.5 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold'
                      : 'border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300 font-medium'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {pharmacy.contact.whatsapp ? (
            <a
              href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors shrink-0"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Message on WhatsApp</span>
            </a>
          ) : null}
        </div>

        {/* Mobile Page Nav */}
        <div className="md:hidden border-t border-stone-200/70 px-4 py-2 flex flex-wrap items-center gap-1.5">
          {PUBLIC_PAGE_META.map((item) => {
            const active = currentPage === item.page;
            const label =
              item.page === 'compliance' && !upPharmacy ? 'Pharmacy disclosures' : item.label;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => navigatePage(item.page)}
                aria-current={active ? 'page' : undefined}
                style={active ? { backgroundColor: primaryColor, color: '#fff' } : undefined}
                className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                  active ? '' : 'text-stone-700 hover:bg-stone-200/70'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <main id="top" className="flex-1">
        {currentPage !== 'home' ? (
          <>
            {/* Editorial Subpage Hero Banner */}
            <section
              style={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, #0F172A 100%)`,
              }}
              className="relative overflow-hidden text-white border-b border-stone-200"
            >
              <div
                style={{
                  background: `radial-gradient(circle at 85% 20%, ${accentColor}38, transparent 55%)`,
                }}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              />
              <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
                    <button
                      type="button"
                      onClick={() => navigatePage('home')}
                      className="hover:underline cursor-pointer text-stone-300"
                    >
                      Home
                    </button>
                    <span className="text-stone-500">/</span>
                    <span>{activeSubpageMeta.eyebrow}</span>
                  </div>
                  <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                    {activeSubpageMeta.title}
                  </h1>
                  <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
                    {activeSubpageMeta.subtitle}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {website.showLicence && primaryLicence?.licenceNumber ? (
                    <div className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs px-4 py-2.5 text-xs">
                      <p className="uppercase tracking-[0.14em] text-amber-200/90 text-[10px]">
                        Licence No.
                      </p>
                      <p className="font-semibold text-white mt-0.5">
                        {primaryLicence.licenceNumber}
                      </p>
                    </div>
                  ) : null}
                  {todayTiming ? (
                    <div className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-xs px-4 py-2.5 text-xs">
                      <p className="uppercase tracking-[0.14em] text-amber-200/90 text-[10px]">
                        {todayTiming.day} Hours
                      </p>
                      <p className="font-semibold text-white mt-0.5">
                        {formatTimingRange(todayTiming)}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </section>

            <div className="py-4 sm:py-6">
              <PublicSubpageContent data={data} page={currentPage} tone="warm" />
            </div>
          </>
        ) : (
          <>
            {/* Flagship Photorealistic Editorial Hero + Floating Gold-Bracketed QR */}
            <section className="relative overflow-hidden min-h-[380px] sm:min-h-[420px] flex items-center bg-[#0F172A]">
              <img
                src="/images/pharmacy-hero-bg.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-right opacity-55"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(108deg, ${primaryColor}F5 0%, ${primaryColor}DC 52%, #0F172A99 100%)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 85% 15%, ${accentColor}38, transparent 52%)`,
                }}
              />

              <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-22 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-2xl space-y-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-amber-300/35 px-3.5 py-1 text-[11px] uppercase tracking-[0.18em] font-semibold text-amber-200 backdrop-blur-xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    {primaryLicence?.issuingAuthority || storeTypeLabel}
                  </span>

                  <h1 className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-white leading-[1.1]">
                    {website.heroTitle || pharmacy.name}
                  </h1>

                  <p className="text-base sm:text-lg text-stone-200 leading-relaxed max-w-xl">
                    {website.heroSubtitle || pharmacy.tagline || pharmacy.description}
                  </p>

                  {/* 4 Trust Indicators (matching Template 1) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs font-medium text-stone-100 max-w-xl">
                    <span className="inline-flex items-center gap-1.5 leading-tight">
                      <CheckCircle2 className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>Genuine Medicines</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 leading-tight">
                      <BadgeCheck className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>Licensed Store</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 leading-tight">
                      <UserCheck className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>Qualified Pharmacist</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 leading-tight">
                      <ClipboardCheck className="h-4 w-4 text-amber-300 shrink-0" />
                      <span>Updated Stock</span>
                    </span>
                  </div>

                  {/* Hero CTAs: Search Medicine + Home Delivery (WhatsApp) + Contact */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {website.showMedicines ? (
                      <button
                        type="button"
                        onClick={scrollToMedicineSearch}
                        className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-stone-100 text-stone-900 px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer transition-colors"
                      >
                        <Search className="h-4 w-4 text-stone-700" />
                        Search Medicine
                      </button>
                    ) : null}

                    {website.showHomeDelivery && pharmacy.homeDeliveryAvailable && pharmacy.contact.whatsapp ? (
                      <a
                        href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                        target="_blank"
                        rel="noreferrer"
                        style={{ backgroundColor: accentColor }}
                        className="inline-flex items-center gap-2 rounded-full hover:opacity-90 text-white px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm transition-opacity"
                      >
                        <Bike className="h-4 w-4" />
                        Home Delivery
                      </a>
                    ) : null}

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
                    >
                      Send Enquiry
                    </a>
                  </div>
                </div>

                {/* Right Gold-Bracketed Store QR Card */}
                <div className="self-start lg:self-center">
                  <div className="rounded-3xl bg-[#FAF9F6] p-5 shadow-2xl border border-amber-200/60 w-[190px] text-center space-y-2.5">
                    <div className="relative inline-block p-2.5">
                      <span
                        aria-hidden="true"
                        style={{ borderColor: accentColor }}
                        className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 rounded-tl-lg"
                      />
                      <span
                        aria-hidden="true"
                        style={{ borderColor: accentColor }}
                        className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 rounded-tr-lg"
                      />
                      <span
                        aria-hidden="true"
                        style={{ borderColor: accentColor }}
                        className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 rounded-bl-lg"
                      />
                      <span
                        aria-hidden="true"
                        style={{ borderColor: accentColor }}
                        className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 rounded-br-lg"
                      />
                      {website.publicUrl ? (
                        <QRCodeSVG value={website.publicUrl} size={118} level="M" />
                      ) : (
                        <div className="h-[118px] w-[118px] flex items-center justify-center rounded bg-stone-100 text-[11px] font-medium text-stone-500 px-2">
                          Domain pending
                        </div>
                      )}
                    </div>
                    <p className="font-editorial text-sm font-semibold text-stone-900 leading-tight">
                      Scan &amp; View
                      <br />
                      Store Details
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Floating 5-Column Editorial Info Strip (matching Template 1) */}
            <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 -mt-8">
              <div className="rounded-2xl bg-white border border-stone-200/90 shadow-lg px-5 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center lg:divide-x lg:divide-stone-100">
                <div className="flex items-start gap-3">
                  <span
                    style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
                    className="h-9 w-9 rounded-full flex items-center justify-center shrink-0"
                  >
                    <Clock className="h-4 w-4" />
                  </span>
                  <div className="text-xs leading-snug">
                    <p className="font-semibold text-stone-900">Store Timings</p>
                    <p className="text-stone-600 mt-0.5">{timingSummary.hoursLine}</p>
                    <p className="text-stone-500">{timingSummary.daysLine}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 lg:pl-4">
                  <span className="h-9 w-9 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div className="text-xs leading-snug min-w-0">
                    <p className="font-semibold text-stone-900">Call Us</p>
                    <a
                      href={formatTelUrl(pharmacy.contact.phone)}
                      className="text-stone-700 hover:text-amber-800 font-medium block mt-0.5"
                    >
                      {pharmacy.contact.phone}
                    </a>
                    {pharmacy.contact.email ? (
                      <p className="text-stone-500 truncate max-w-[140px]">
                        {pharmacy.contact.email}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-start gap-3 lg:pl-4">
                  <span
                    style={{ backgroundColor: `${primaryColor}12`, color: primaryColor }}
                    className="h-9 w-9 rounded-full flex items-center justify-center shrink-0"
                  >
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="text-xs leading-snug">
                    <p className="font-semibold text-stone-900">Address</p>
                    <p className="text-stone-600 mt-0.5">
                      {pharmacy.address.street}, {pharmacy.address.city}
                    </p>
                    <p className="text-stone-500">
                      {pharmacy.address.state} – {pharmacy.address.pincode}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 lg:pl-4">
                  <span
                    style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
                    className="h-9 w-9 rounded-full flex items-center justify-center shrink-0"
                  >
                    <Bike className="h-4 w-4" />
                  </span>
                  <div className="text-xs leading-snug">
                    <p className="font-semibold text-stone-900">Home Delivery</p>
                    <p className="text-stone-600 mt-0.5">
                      {pharmacy.homeDeliveryAvailable && website.showHomeDelivery
                        ? pharmacy.homeDeliveryNote || 'Available near store'
                        : 'Counter Pickup Available'}
                    </p>
                    <p className="text-stone-500">Order via WhatsApp</p>
                  </div>
                </div>

                <div className="lg:pl-4">
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5 flex items-center gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-amber-800 shrink-0" />
                    <div className="text-xs leading-snug min-w-0">
                      <p className="font-semibold text-stone-900 truncate">
                        {primaryLicence ? 'Licence Listed' : 'Licence Not Provided'}
                      </p>
                      <p className="text-[11px] text-stone-600 truncate">
                        {primaryLicence?.issuingAuthority || storeTypeLabel}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3-Card Feature Row: Drug Licence | Pharmacist Details | Quick Medicine Search */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Card 1: Drug Licence Details */}
              {website.showLicence ? (
                <div
                  id="licence"
                  className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-[0_6px_24px_-14px_rgba(30,41,59,0.1)] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5" style={{ color: accentColor }} />
                        <h2 className="font-editorial text-lg font-semibold text-stone-900">
                          Drug Licence Details
                        </h2>
                      </div>
                      {primaryLicence ? (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                          {licenceVerificationLabel(primaryLicence.verificationStatus)}
                        </span>
                      ) : null}
                    </div>

                    {primaryLicence ? (
                      <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200/70 p-4 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Licence No.</span>
                          <span className="font-semibold text-stone-900 text-right font-mono">
                            {primaryLicence.licenceNumber}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Holder</span>
                          <span className="font-semibold text-stone-900 text-right">
                            {primaryLicence.licenceHolderName || 'Not provided'}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Valid Upto</span>
                          <span className="font-semibold text-stone-900 text-right">
                            {formatIstDate(primaryLicence.expiryDate)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-stone-500">Issued By</span>
                          <span className="font-semibold text-stone-900 text-right">
                            {primaryLicence.issuingAuthority}
                          </span>
                        </div>
                        {pharmacy.registrations?.gstNumber ? (
                          <div className="flex justify-between gap-2 pt-1.5 border-t border-stone-200/70">
                            <span className="text-stone-500">GSTIN</span>
                            <span className="font-mono font-semibold text-stone-800 text-right">
                              {pharmacy.registrations.gstNumber}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200/70 p-4 text-xs text-stone-500">
                        Licence details not provided.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLicenceModalOpen(true)}
                    style={{ borderColor: `${primaryColor}33`, color: primaryColor }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    View Licence <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}

              {/* Card 2: Pharmacist Details */}
              {website.showPharmacists ? (
                <div
                  id="pharmacists"
                  className="rounded-3xl border border-stone-200/90 bg-white p-6 shadow-[0_6px_24px_-14px_rgba(30,41,59,0.1)] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-5 w-5" style={{ color: accentColor }} />
                        <h2 className="font-editorial text-lg font-semibold text-stone-900">
                          Pharmacist Details
                        </h2>
                      </div>
                      <span className="text-[11px] font-medium text-stone-500">
                        {pharmacy.pharmacists.length} Active
                      </span>
                    </div>

                    {primaryPharmacist ? (
                      <div className="flex items-center gap-4 pt-1">
                        <div
                          style={{ borderColor: accentColor }}
                          className="rounded-full p-0.5 border-2 shrink-0"
                        >
                          <PharmacistAvatar
                            photoUrl={primaryPharmacist.photoUrl}
                            fullName={primaryPharmacist.fullName}
                            className="h-22 w-22 rounded-full object-cover bg-stone-50"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-editorial text-lg font-semibold text-stone-900 truncate">
                            {primaryPharmacist.fullName}
                          </p>
                          <p
                            style={{ color: accentColor }}
                            className="text-xs font-semibold uppercase tracking-[0.1em]"
                          >
                            {primaryPharmacist.qualification
                              ? `Registered (${primaryPharmacist.qualification})`
                              : 'Registered Pharmacist'}
                          </p>
                          <p className="text-xs text-stone-600">
                            Reg. No.:{' '}
                            <span className="font-semibold text-stone-900">
                              {primaryPharmacist.registrationNumber}
                            </span>
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200/70 p-4 text-xs text-stone-500">
                        Registered supervising pharmacist details available in store.
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPharmacistModalOpen(true)}
                    style={{ borderColor: `${primaryColor}33`, color: primaryColor }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    View Registration <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}

              {/* Card 3: Check Medicine Availability */}
              {website.showMedicines ? (
                <div className="rounded-3xl border border-amber-900/15 bg-gradient-to-b from-amber-50/70 to-white p-6 shadow-[0_6px_24px_-14px_rgba(30,41,59,0.1)] flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-amber-900/10 pb-3">
                      <div className="flex items-center gap-2">
                        <Search className="h-5 w-5" style={{ color: accentColor }} />
                        <h2 className="font-editorial text-lg font-semibold text-stone-900">
                          Check Availability
                        </h2>
                      </div>
                      <span className="text-[11px] font-medium text-amber-900">
                        {stock.totalListed} Items
                      </span>
                    </div>

                    <div className="flex items-center rounded-full border border-stone-200 bg-white p-1 shadow-2xs">
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search medicine (e.g. Dolo, Azithral)"
                        aria-label="Quick medicine availability search"
                        className="flex-1 bg-transparent px-3.5 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={scrollToMedicineSearch}
                        aria-label="Search medicines"
                        style={{ backgroundColor: accentColor }}
                        className="h-8 w-9 rounded-full hover:opacity-90 text-white flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Search className="h-4 w-4" />
                      </button>
                    </div>

                    {quickMedicines.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {quickMedicines.map((med, idx) => (
                          <button
                            key={`${med.name}-${idx}`}
                            type="button"
                            onClick={() => setQuery(med.genericName || med.name)}
                            className="rounded-full border border-stone-200 bg-white hover:border-amber-700 hover:text-amber-900 px-3 py-1 text-xs font-medium text-stone-700 shadow-2xs transition-colors cursor-pointer"
                          >
                            {med.name}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {query.trim() ? (
                    <div className="rounded-2xl bg-white border border-amber-200 p-3 space-y-1.5 text-xs">
                      {filtered.slice(0, 3).map((m, idx) => (
                        <div
                          key={`${m.name}-${idx}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="font-medium text-stone-800 truncate">
                            {m.brandName || m.name}
                            {m.packing ? ` (${m.packing})` : ''}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {typeof m.mrp === 'number' ? (
                              <span className="font-mono text-[11px] text-stone-600">
                                ₹{m.mrp.toFixed(2)}
                              </span>
                            ) : null}
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${availabilityBadgeClass(
                                m.availabilityStatus,
                              )}`}
                            >
                              {availabilityLabel(m.availabilityStatus)}
                            </span>
                          </div>
                        </div>
                      ))}
                      {filtered.length === 0 ? (
                        <p className="text-stone-500">
                          Not listed online — ask directly on WhatsApp!
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500">{stockReview}</p>
                  )}
                </div>
              ) : null}
            </section>

            {/* 3-Part Editorial Row: Our Services | WhatsApp Order CTA | Health Tips Carousel */}
            <section
              id="services"
              className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
            >
              {/* Our Services */}
              <div className="lg:col-span-5 space-y-3">
                <p
                  style={{ color: accentColor }}
                  className="text-[11px] uppercase tracking-[0.2em] font-semibold"
                >
                  Care Pillars
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-stone-900">
                  Our Services
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 pt-1">
                  {[
                    ...(website.showHomeDelivery && pharmacy.homeDeliveryAvailable
                      ? [
                          {
                            label: 'Home Delivery',
                            icon: <Bike className="h-5 w-5" style={{ color: accentColor }} />,
                          },
                        ]
                      : []),
                    {
                      label: 'Prescription Support',
                      icon: <ClipboardCheck className="h-5 w-5" style={{ color: primaryColor }} />,
                    },
                    {
                      label: 'Generic Medicines',
                      icon: <Pill className="h-5 w-5" style={{ color: accentColor }} />,
                    },
                    {
                      label: 'Health & Wellness',
                      icon: <HeartPulse className="h-5 w-5 text-rose-700" />,
                    },
                    {
                      label: 'Medicine Guidance',
                      icon: <Stethoscope className="h-5 w-5 text-emerald-700" />,
                    },
                  ].map((srv) => (
                    <div
                      key={srv.label}
                      className="rounded-2xl bg-white border border-stone-200/80 p-3 text-center flex flex-col items-center justify-center gap-2 shadow-2xs hover:border-amber-700/30 transition-colors"
                    >
                      <span className="h-10 w-10 rounded-xl bg-[#FAF9F6] border border-stone-200/60 flex items-center justify-center">
                        {srv.icon}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-800 leading-tight">
                        {srv.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Obsidian + Gold WhatsApp Prescription Ordering Card */}
              <div
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 0%, #0F172A 100%)`,
                }}
                className="lg:col-span-4 rounded-3xl border border-amber-300/25 p-6 text-white flex flex-col justify-between gap-4 shadow-md"
              >
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
                    Express Ordering
                  </p>
                  <h3 className="font-editorial text-2xl font-semibold leading-snug">
                    Order Your Medicines on WhatsApp
                  </h3>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    Send your prescription directly to our registered dispensary desk for fast
                    confirmation and doorstep delivery.
                  </p>
                </div>
                {pharmacy.contact.whatsapp ? (
                  <a
                    href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors self-start"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Order on WhatsApp
                  </a>
                ) : null}
              </div>

              {/* Interactive Health Tips Card */}
              <div className="lg:col-span-3 rounded-3xl bg-white border border-stone-200/90 p-5 shadow-2xs flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 font-editorial font-semibold text-base text-stone-900">
                    <Leaf className="h-4 w-4" style={{ color: accentColor }} />
                    Health Tips
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTipIdx((i) => (i + 1) % healthTips.length)}
                    style={{ color: accentColor }}
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                  >
                    Next <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src="/images/health-tip-water.jpg"
                    alt="Health tip hydration"
                    className="h-16 w-16 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-stone-900 leading-snug">
                      {currentTip.title}
                    </p>
                    <p className="text-[11px] text-stone-600 leading-snug">{currentTip.body}</p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-1.5 pt-0.5">
                  {healthTips.slice(0, 4).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Show health tip ${idx + 1}`}
                      onClick={() => setActiveTipIdx(idx)}
                      style={
                        idx === activeTipIdx % Math.min(4, healthTips.length)
                          ? { backgroundColor: accentColor }
                          : undefined
                      }
                      className={`h-1.5 w-1.5 rounded-full transition-colors cursor-pointer ${
                        idx === activeTipIdx % Math.min(4, healthTips.length) ? '' : 'bg-stone-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Full Interactive Medicine Directory */}
            {website.showMedicines ? (
              <section id="medicines" className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
                <div className="rounded-[28px] bg-white border border-stone-200/90 p-6 sm:p-8 space-y-5 shadow-[0_8px_30px_-18px_rgba(30,41,59,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-100 pb-4">
                    <div className="space-y-1">
                      <p
                        style={{ color: accentColor }}
                        className="text-[11px] uppercase tracking-[0.2em] font-semibold"
                      >
                        Live Dispensary Catalog
                      </p>
                      <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900">
                        Complete Medicine Directory
                      </h2>
                      <p className="text-xs text-stone-500">
                        Search available medicines or filter by stock status before visiting or
                        ordering.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-stone-100 border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-800">
                        {stock.totalMatching} Medicines
                      </span>
                      <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-medium text-amber-900">
                        {stockReview}
                      </span>
                      <DownloadStockPdfButton
                        stock={stock}
                        tone="warm"
                        accentColor={accentColor}
                        compact
                      />
                    </div>
                  </div>

                  <MedicineSearchControls
                    query={query}
                    setQuery={setQuery}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                  />

                  <MedicineStockTable
                    medicines={filtered}
                    phone={pharmacy.contact.phone}
                    storeType={pharmacy.storeType}
                    servesInPatients={pharmacy.servesInPatients}
                    stockConfirmation={pharmacy.stockConfirmation}
                    tone="warm"
                  />
                  <InfiniteScrollSentinel stock={stock} tone="warm" />
                </div>
              </section>
            ) : null}

            {/* About, Statutory Registrations & Weekly Timings */}
            <section
              id="about"
              className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 grid lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-7 rounded-[28px] bg-white border border-stone-200/90 p-6 sm:p-8 space-y-4 shadow-2xs">
                <div
                  style={{ color: accentColor }}
                  className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]"
                >
                  <Award className="h-4 w-4" /> About {pharmacy.name}
                </div>
                <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                  {website.aboutText ||
                    pharmacy.description ||
                    `${pharmacy.name} is a ${storeTypeLabel.toLowerCase()} serving ${[pharmacy.address.city, pharmacy.address.state].filter(Boolean).join(', ')}.`}
                </p>
                {website.healthInfoText ? (
                  <div className="rounded-2xl border border-amber-900/15 bg-amber-50/60 p-4 flex items-start gap-3">
                    <HeartPulse
                      className="h-5 w-5 shrink-0 mt-0.5"
                      style={{ color: accentColor }}
                    />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-900">
                        Pharmacist Health Advisory
                      </p>
                      <p className="text-xs text-stone-700 mt-1 leading-relaxed">
                        {website.healthInfoText}
                      </p>
                    </div>
                  </div>
                ) : null}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </div>

              <div className="lg:col-span-5 rounded-[28px] bg-white border border-stone-200/90 p-6 sm:p-8 space-y-3 shadow-2xs">
                <h2 className="font-editorial text-xl font-semibold text-stone-900 flex items-center gap-2">
                  <Clock className="h-4 w-4" style={{ color: accentColor }} />
                  Weekly Store Timings
                </h2>
                <div className="divide-y divide-stone-100 text-xs">
                  {pharmacy.timings.map((t) => {
                    const isToday = t.day === todayName;
                    return (
                      <div
                        key={t.day}
                        className={`py-2.5 px-2.5 rounded-lg flex items-center justify-between ${
                          isToday ? 'bg-amber-50/80 font-semibold text-amber-950' : ''
                        }`}
                      >
                        <span className="font-semibold text-stone-800">
                          {t.day}
                          {isToday ? (
                            <span className="ml-2 text-[10px] uppercase tracking-wider text-amber-700">
                              Today
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={
                            t.isOpen ? 'text-stone-600' : 'text-red-600 font-medium'
                          }
                        >
                          {t.isOpen && t.openTime && t.closeTime
                            ? `${format12HourTime(t.openTime)} – ${format12HourTime(t.closeTime)}`
                            : formatTimingRange(t)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Full Registered Pharmacists Gallery (if multiple) */}
            {website.showPharmacists && pharmacy.pharmacists.length > 1 ? (
              <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 space-y-5">
                <div className="text-center max-w-xl mx-auto space-y-1">
                  <p
                    style={{ color: accentColor }}
                    className="text-[11px] uppercase tracking-[0.2em] font-semibold"
                  >
                    Supervised Dispensing Team
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900">
                    Meet Our Registered Pharmacists
                  </h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pharmacy.pharmacists.map((ph, idx) => (
                    <div
                      key={idx}
                      className="rounded-3xl bg-white border border-stone-200/90 p-6 text-center flex flex-col items-center shadow-2xs"
                    >
                      <div
                        style={{ borderColor: ph.isPrimary ? accentColor : '#E7E5E4' }}
                        className="relative rounded-full p-1 border-2 mb-3"
                      >
                        <PharmacistAvatar
                          photoUrl={ph.photoUrl}
                          fullName={ph.fullName}
                          className="h-20 w-20 rounded-full object-cover"
                        />
                        {ph.isPrimary ? (
                          <span
                            style={{ backgroundColor: accentColor }}
                            className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                          >
                            Primary
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-editorial text-lg font-semibold text-stone-900 mt-1">
                        {ph.fullName}
                      </h3>
                      {ph.qualification ? (
                        <p
                          style={{ color: accentColor }}
                          className="text-xs font-semibold uppercase tracking-[0.12em]"
                        >
                          {ph.qualification}
                        </p>
                      ) : null}
                      <p className="text-xs text-stone-600 mt-2">
                        Reg. No: <strong className="text-stone-900">{ph.registrationNumber}</strong>
                      </p>
                      <p className="text-[11px] text-stone-500">{ph.registrationAuthority}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Inline Contact Us Form + WhatsApp + QR (Home Page Section) */}
            <section id="contact" className="border-t border-stone-200/80 bg-white/60 py-12">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center space-y-2 mb-2">
                <p
                  style={{ color: accentColor }}
                  className="text-[11px] uppercase tracking-[0.22em] font-semibold"
                >
                  Direct Pharmacy Desk
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-stone-900">
                  Contact &amp; Online Enquiry
                </h2>
                <p className="text-sm text-stone-600 max-w-xl mx-auto">
                  Call, message on WhatsApp, or send an inquiry directly to our licensed pharmacy
                  panel.
                </p>
              </div>
              <ContactUsPage data={data} tone="warm" />
            </section>
          </>
        )}
      </main>

      {/* Multi-Column Obsidian Footer */}
      <footer
        style={{ backgroundColor: primaryColor }}
        className="text-stone-300 border-t border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              {pharmacy.logoUrl ? (
                <img
                  src={pharmacy.logoUrl}
                  alt={pharmacy.name}
                  className="h-9 w-9 rounded-full object-cover border border-amber-300/40"
                />
              ) : (
                <div
                  style={{ borderColor: `${accentColor}AA` }}
                  className="h-9 w-9 rounded-full border flex items-center justify-center text-amber-200 font-editorial text-xs font-semibold"
                  aria-hidden="true"
                >
                  {storeInitials(pharmacy.name)}
                </div>
              )}
              <p className="font-editorial text-base font-semibold text-white">{pharmacy.name}</p>
            </div>
            <p className="text-stone-300 leading-relaxed">{formatFullAddress(pharmacy.address)}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-amber-200 font-semibold mb-2">
              Contact Details
            </p>
            <p>Phone: {pharmacy.contact.phone}</p>
            {pharmacy.contact.whatsapp ? <p>WhatsApp: {pharmacy.contact.whatsapp}</p> : null}
            {pharmacy.contact.email ? <p>Email: {pharmacy.contact.email}</p> : null}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-amber-200 font-semibold">
              Pages &amp; Regulatory
            </p>
            <div className="flex justify-start">
              <PublicFooterPageLinks dark />
            </div>
            <p className="text-stone-400 leading-relaxed pt-1">
              Medicines are dispensed strictly against valid prescriptions where required by law.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 text-center text-[11px] text-stone-400">
            {pharmacy.name} · Powered by DeskOMS Healthcare
          </div>
        </div>
      </footer>

      {/* Drug Licence & Statutory Modal */}
      {licenceModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setLicenceModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FAF9F6] border border-stone-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <h4 className="font-editorial text-lg font-semibold text-stone-900">
                Drug Licences &amp; Registrations — {pharmacy.name}
              </h4>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLicenceModalOpen(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {pharmacy.licences.map((lic, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-200 bg-white p-4 text-xs space-y-1"
                >
                  <p className="font-mono font-bold text-stone-900">{lic.licenceNumber}</p>
                  <p className="text-stone-700 font-medium">{lic.licenceType}</p>
                  <p className="text-stone-600">
                    Licence Holder: {lic.licenceHolderName || 'Not provided'}
                  </p>
                  <p className="text-stone-500">Issued By: {lic.issuingAuthority}</p>
                  <p className="text-stone-500">Valid Upto: {formatIstDate(lic.expiryDate)}</p>
                </div>
              ))}
              <StoreRegistrationsBlock registrations={pharmacy.registrations} />
            </div>
          </div>
        </div>
      ) : null}

      {/* Registered Pharmacist Modal */}
      {pharmacistModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setPharmacistModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#FAF9F6] border border-stone-200 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <h4 className="font-editorial text-lg font-semibold text-stone-900">
                Registered Pharmacists — {pharmacy.name}
              </h4>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPharmacistModalOpen(false)}
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {pharmacy.pharmacists.map((ph, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-200 bg-white p-4 text-xs space-y-1"
                >
                  <p className="font-editorial text-sm font-semibold text-stone-900">
                    {ph.fullName} {ph.isPrimary ? '• Primary' : ''}
                  </p>
                  <p className="text-stone-700">Reg. No.: {ph.registrationNumber}</p>
                  <p className="text-stone-500">Authority: {ph.registrationAuthority}</p>
                  {ph.qualification ? (
                    <p className="text-stone-500">Qualification: {ph.qualification}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
