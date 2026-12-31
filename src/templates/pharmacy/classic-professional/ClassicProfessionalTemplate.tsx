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
  MedicineSearchControls,
  MedicineStockTable,
  PharmacistAvatar,
  StoreRegistrationsBlock,
} from '../../../components/shared.js';
import {
  DownloadStockPdfButton,
  InfiniteScrollSentinel,
} from '../../../components/StockControls.js';
import { usePublicMedicines } from '../../../engine/PublicStockContext.js';
import {
  PublicFooterPageLinks,
  PublicNavLinks,
  PublicSubpageContent,
} from '../../../components/PublicPageChrome.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';

function DefaultPharmacyLogoMark() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M15 4H25V13H34V23H25V32H15V23H6V13H15V4Z" fill="#16A34A" />
      <path d="M8 29C11 21 18 18 24 22C19 27 14 30 8 29Z" fill="#0E7C42" />
      <path d="M32 29C29 21 22 18 16 22C21 27 26 30 32 29Z" fill="#22C55E" />
    </svg>
  );
}

function MedicineBasketIllustration() {
  return (
    <svg width="92" height="76" viewBox="0 0 96 80" fill="none" aria-hidden="true" className="shrink-0">
      <ellipse cx="48" cy="70" rx="34" ry="5" fill="#EAD7BA" />
      <rect x="24" y="14" width="22" height="34" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="28" y="8" width="14" height="7" rx="2" fill="#94A3B8" />
      <rect x="24" y="25" width="22" height="10" fill="#BFDBFE" />
      <rect x="49" y="10" width="22" height="38" rx="4" fill="#D97706" />
      <rect x="53" y="4" width="14" height="6" rx="2" fill="#78350F" />
      <rect x="49" y="22" width="22" height="11" fill="#FEF3C7" />
      <rect x="64" y="24" width="20" height="24" rx="3" fill="#E2E8F0" stroke="#94A3B8" />
      <circle cx="70" cy="31" r="2.2" fill="#16A34A" />
      <circle cx="78" cy="31" r="2.2" fill="#16A34A" />
      <circle cx="70" cy="39" r="2.2" fill="#16A34A" />
      <circle cx="78" cy="39" r="2.2" fill="#16A34A" />
      <path d="M16 38H80L73 66H23L16 38Z" fill="#FACC15" stroke="#EAB308" strokeWidth="1.5" />
      <rect x="13" y="34" width="70" height="7" rx="3.5" fill="#FDE047" stroke="#EAB308" />
      <line x1="30" y1="45" x2="32" y2="61" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
      <line x1="48" y1="45" x2="48" y2="61" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
      <line x1="66" y1="45" x2="64" y2="61" stroke="#CA8A04" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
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

export function ClassicProfessionalTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const [licenceModalOpen, setLicenceModalOpen] = React.useState(false);
  const [pharmacistModalOpen, setPharmacistModalOpen] = React.useState(false);
  const [activeTipIdx, setActiveTipIdx] = React.useState(0);

  const primaryLicence = pharmacy.licences[0];
  const primaryPharmacist =
    pharmacy.pharmacists.find((p) => p.isPrimary) ?? pharmacy.pharmacists[0];
  const timingSummary = summarizeTimings(pharmacy.timings);
  const quickMedicines = (
    stock.hideOutOfStock
      ? pharmacy.medicines.filter((m) => m.availabilityStatus !== 'OUT_OF_STOCK')
      : pharmacy.medicines
  ).slice(0, 4);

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
  const heroNavy = website.primaryColor && website.primaryColor !== '#15803D'
    ? website.primaryColor
    : '#0A3568';

  const scrollToMedicineSearch = () => {
    document.getElementById('medicines')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => searchInputRef.current?.focus(), 300);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 font-sans">
      {/* Top White Navigation Bar */}
      <header className="bg-white border-b border-slate-200/75 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {pharmacy.logoUrl ? (
              <img
                src={pharmacy.logoUrl}
                alt={`${pharmacy.name} logo`}
                className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <DefaultPharmacyLogoMark />
            )}
            <h1 className="text-[16px] sm:text-[18px] font-extrabold tracking-tight text-[#0F172A] leading-[1.15] max-w-[190px]">
              {pharmacy.name}
            </h1>
            <span className="hidden lg:inline-block h-6 w-px bg-slate-200 mx-1" aria-hidden="true" />
            <span className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-slate-700" />
              {pharmacy.address.city}, {pharmacy.address.state}
            </span>
          </div>

          <div className="hidden md:block">
            <PublicNavLinks tone="classic" />
          </div>

          <a
            href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Message on WhatsApp</span>
          </a>
        </div>
        <div className="md:hidden border-t border-slate-100 px-4 py-2">
          <PublicNavLinks tone="classic" compact />
        </div>
      </header>

      <main id="top">
        {currentPage !== 'home' ? (
          <PublicSubpageContent data={data} page={currentPage} tone="light" />
        ) : (
          <>
        {/* Hero Banner with Photorealistic Interior Right + Double Diagonal Navy Left */}
        <section className="relative overflow-hidden bg-[#07264A] min-h-[340px] sm:min-h-[370px] flex items-center">
          <img
            src="/images/pharmacy-hero-bg.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />

          {/* Mobile subtle dark overlay */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-0"
            style={{
              background: `linear-gradient(105deg, #06254A 0%, ${heroNavy}E6 70%, ${heroNavy}88 100%)`,
            }}
          />

          {/* Desktop Double Diagonal Geometric Navy Cut */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              backgroundColor: 'rgba(11, 56, 108, 0.56)',
              clipPath: 'polygon(0 0, 62% 0, 49% 100%, 0 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0"
            style={{
              background: `linear-gradient(135deg, #06254A 0%, ${heroNavy} 100%)`,
              clipPath: 'polygon(0 0, 56% 0, 43% 100%, 0 100%)',
            }}
          />

          <div className="relative z-10 max-w-6xl w-full mx-auto px-4 pt-9 pb-16 sm:pt-11 sm:pb-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/25 px-3.5 py-1 text-xs font-medium text-blue-50 backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                {primaryLicence?.issuingAuthority || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-white leading-[1.12]">
                {website.heroTitle}
              </h2>

              <p className="text-base sm:text-lg text-blue-100 font-medium">
                {website.heroSubtitle || pharmacy.tagline}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs font-medium text-blue-50 max-w-lg">
                <span className="inline-flex items-center gap-1.5 leading-tight">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Genuine Medicines</span>
                </span>
                <span className="inline-flex items-center gap-1.5 leading-tight">
                  <BadgeCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Licensed Store</span>
                </span>
                <span className="inline-flex items-center gap-1.5 leading-tight">
                  <UserCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Qualified Pharmacist</span>
                </span>
                <span className="inline-flex items-center gap-1.5 leading-tight">
                  <ClipboardCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Updated Stock</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {website.showMedicines ? (
                  <button
                    type="button"
                    onClick={scrollToMedicineSearch}
                    className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-50 text-slate-900 px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm cursor-pointer transition-colors"
                  >
                    <Search className="h-4 w-4 text-slate-700" />
                    Search Medicine
                  </button>
                ) : null}

                {website.showHomeDelivery && pharmacy.homeDeliveryAvailable ? (
                  <a
                    href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <Bike className="h-4 w-4" />
                    Home Delivery
                  </a>
                ) : null}
              </div>
            </div>

            {/* Right Floating Store QR Card with Green Corner Brackets */}
            <div className="self-start lg:self-center">
              <div className="rounded-2xl bg-white p-4 shadow-2xl border border-slate-100 w-[178px] text-center space-y-2.5">
                <div className="relative inline-block p-2.5">
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#16A34A] rounded-tl-lg"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#16A34A] rounded-tr-lg"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#16A34A] rounded-bl-lg"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#16A34A] rounded-br-lg"
                  />
                  {website.publicUrl ? (
                    <QRCodeSVG value={website.publicUrl} size={114} level="M" />
                  ) : (
                    <div className="h-[114px] w-[114px] flex items-center justify-center rounded bg-slate-50 text-[11px] font-medium text-slate-500 px-2">
                      Domain pending
                    </div>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  Scan &amp; View
                  <br />
                  Store Details
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Floating Overlapping 5-Column Info Strip */}
        <section className="relative z-20 max-w-6xl mx-auto px-4 -mt-8">
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-md px-5 py-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center lg:divide-x lg:divide-slate-100">
            <div className="flex items-start gap-3">
              <span className="h-9 w-9 rounded-full bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4" />
              </span>
              <div className="text-xs leading-snug">
                <p className="font-bold text-slate-900">Store Timings</p>
                <p className="text-slate-600 mt-0.5">{timingSummary.hoursLine}</p>
                <p className="text-slate-500">{timingSummary.daysLine}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 lg:pl-4">
              <span className="h-9 w-9 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4" />
              </span>
              <div className="text-xs leading-snug">
                <p className="font-bold text-slate-900">Call Us</p>
                <a
                  href={formatTelUrl(pharmacy.contact.phone)}
                  className="text-slate-700 hover:text-[#16A34A] font-medium block mt-0.5"
                >
                  {pharmacy.contact.phone}
                </a>
                {pharmacy.contact.email ? (
                  <p className="text-slate-500 truncate max-w-[140px]">{pharmacy.contact.email}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-start gap-3 lg:pl-4">
              <span className="h-9 w-9 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </span>
              <div className="text-xs leading-snug">
                <p className="font-bold text-slate-900">Address</p>
                <p className="text-slate-600 mt-0.5">
                  {pharmacy.address.street}, {pharmacy.address.city}
                </p>
                <p className="text-slate-500">
                  {pharmacy.address.state} – {pharmacy.address.pincode}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 lg:pl-4">
              <span className="h-9 w-9 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
                <Bike className="h-4 w-4" />
              </span>
              <div className="text-xs leading-snug">
                <p className="font-bold text-slate-900">Home Delivery</p>
                <p className="text-slate-600 mt-0.5">
                  {pharmacy.homeDeliveryAvailable && website.showHomeDelivery
                    ? pharmacy.homeDeliveryNote || 'Available near store'
                    : 'Counter Pickup Available'}
                </p>
                <p className="text-slate-500">Order via WhatsApp</p>
              </div>
            </div>

            <div className="lg:pl-4">
              <div className="rounded-xl bg-[#EAF7EE] border border-[#C9E9D3] px-3.5 py-2.5 flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0" />
                <div className="text-xs leading-snug min-w-0">
                  <p className="font-bold text-slate-900 truncate">
                    {primaryLicence ? 'Licence Listed' : 'Licence Not Provided'}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">
                    {primaryLicence?.issuingAuthority ||
                      formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Card Feature Row: Drug Licence | Pharmacist Details | Check Medicine Availability */}
        <section className="max-w-6xl mx-auto px-4 pt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: Drug Licence Details */}
          {website.showLicence ? (
            <div
              id="licence"
              className="rounded-2xl border border-[#D4E4F7] bg-gradient-to-b from-[#EDF4FD] to-[#F7FAFF] p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-center gap-2">
                  <FileText className="h-5 w-5 text-[#1D4ED8]" />
                  <h3 className="text-[15px] font-bold text-slate-900">Drug Licence Details</h3>
                </div>

                {primaryLicence ? (
                  <div className="rounded-xl bg-white border border-slate-200/70 p-4 space-y-2 text-xs shadow-2xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Licence No.</span>
                      <span className="font-bold text-slate-900 text-right">
                        {primaryLicence.licenceNumber}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Holder</span>
                      <span className="font-bold text-slate-900 text-right">
                        {primaryLicence.licenceHolderName || 'Not provided'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Valid Upto</span>
                      <span className="font-bold text-slate-900 text-right">
                        {formatIstDate(primaryLicence.expiryDate)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Issued By</span>
                      <span className="font-bold text-slate-900 text-right">
                        {primaryLicence.issuingAuthority}
                      </span>
                    </div>
                    {pharmacy.registrations?.gstNumber ? (
                      <div className="flex justify-between gap-2 pt-1 border-t border-slate-100">
                        <span className="text-slate-500">GSTIN</span>
                        <span className="font-semibold text-slate-800 text-right">
                          {pharmacy.registrations.gstNumber}
                        </span>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-xl bg-white border border-slate-200/70 p-4 text-xs text-slate-500">
                    Licence details not provided.
                  </div>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setLicenceModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs cursor-pointer"
                >
                  View Licence <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Card 2: Pharmacist Details */}
          {website.showPharmacists ? (
            <div
              id="pharmacists"
              className="rounded-2xl border border-[#DFDCF8] bg-gradient-to-b from-[#F0EEFE] to-[#F8F7FF] p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#6D28D9]" />
                  <h3 className="text-[15px] font-bold text-slate-900">Pharmacist Details</h3>
                </div>

                {primaryPharmacist ? (
                  <div className="flex items-center gap-4 pt-1">
                    <PharmacistAvatar
                      photoUrl={primaryPharmacist.photoUrl}
                      fullName={primaryPharmacist.fullName}
                      className="h-24 w-24 rounded-xl object-cover border-2 border-white shadow-sm shrink-0 bg-white"
                    />
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-base font-bold text-slate-900 truncate">
                        {primaryPharmacist.fullName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {primaryPharmacist.qualification
                          ? `Registered Pharmacist (${primaryPharmacist.qualification})`
                          : 'Registered Pharmacist'}
                      </p>
                      <p className="text-xs text-slate-700">
                        Reg. No.:{' '}
                        <span className="font-bold text-slate-900">
                          {primaryPharmacist.registrationNumber}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setPharmacistModalOpen(true)}
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs cursor-pointer"
                      >
                        View Registration <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-white border border-slate-200/70 p-4 text-xs text-slate-500">
                    Registered supervising pharmacist details available in store.
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Card 3: Check Medicine Availability */}
          {website.showMedicines ? (
            <div className="rounded-2xl border border-[#CBEAD5] bg-gradient-to-b from-[#EAF8EE] to-[#F5FCF7] p-5 shadow-2xs flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <Search className="h-5 w-5 text-[#16A34A]" />
                  <h3 className="text-[15px] font-bold text-slate-900">
                    Check Medicine Availability
                  </h3>
                </div>

                <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search medicine (e.g. Paracetamol, Azithromycin)"
                    aria-label="Quick medicine availability search"
                    className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={scrollToMedicineSearch}
                    aria-label="Search medicines"
                    className="h-8 w-9 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>

                {quickMedicines.length > 0 ? (
                  <div className="flex flex-wrap justify-center gap-2">
                    {quickMedicines.map((med, idx) => (
                      <button
                        key={`${med.name}-${idx}`}
                        type="button"
                        onClick={() => setQuery(med.genericName || med.name)}
                        className="rounded-full border border-slate-200 bg-white hover:border-[#16A34A] hover:text-[#16A34A] px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-colors cursor-pointer"
                      >
                        {med.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {query.trim() ? (
                <div className="rounded-xl bg-white border border-emerald-200 p-3 space-y-1.5 text-xs">
                  {filtered.slice(0, 3).map((m, idx) => (
                    <div key={`${m.name}-${idx}`} className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800 truncate">
                        {m.brandName || m.name}
                        {m.packing ? ` (${m.packing})` : ''}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {typeof m.mrp === 'number' ? (
                          <span className="font-mono text-[11px] text-slate-600">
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
                    <p className="text-slate-500">Not listed online — ask directly on WhatsApp!</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>

        {/* Bottom 3-Part Row: Our Services | Order Medicines CTA | Health Tips */}
        <section
          id="services"
          className="max-w-6xl mx-auto px-4 pt-6 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          {/* Our Services */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-[17px] font-extrabold text-slate-900">Our Services</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-2.5">
              {[
                ...(website.showHomeDelivery && pharmacy.homeDeliveryAvailable
                  ? [{ label: 'Home Delivery', icon: <Bike className="h-5 w-5 text-[#16A34A]" />, bg: 'bg-emerald-50' }]
                  : []),
                { label: 'Prescription Support', icon: <ClipboardCheck className="h-5 w-5 text-[#1D4ED8]" />, bg: 'bg-blue-50' },
                { label: 'Generic Medicines', icon: <Pill className="h-5 w-5 text-[#D97706]" />, bg: 'bg-amber-50' },
                { label: 'Health & Wellness', icon: <HeartPulse className="h-5 w-5 text-[#E11D48]" />, bg: 'bg-rose-50' },
                { label: 'Medicine Guidance', icon: <Stethoscope className="h-5 w-5 text-[#16A34A]" />, bg: 'bg-emerald-50' },
              ].map((srv) => (
                <div
                  key={srv.label}
                  className="rounded-2xl bg-white border border-slate-200/75 p-3 text-center flex flex-col items-center justify-center gap-2 shadow-2xs"
                >
                  <span className={`h-10 w-10 rounded-xl ${srv.bg} flex items-center justify-center`}>
                    {srv.icon}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-800 leading-tight">
                    {srv.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Warm Peach WhatsApp Prescription Promo Card */}
          <div className="lg:col-span-4 rounded-2xl bg-gradient-to-r from-[#FDF1DE] to-[#FBE3C4] border border-[#F2D3AA] p-5 flex items-center gap-4 shadow-2xs">
            <MedicineBasketIllustration />
            <div className="space-y-2 min-w-0">
              <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                Order Your
                <br />
                Medicines Easily
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Send your prescription on WhatsApp &amp; get medicines at your doorstep.
              </p>
              <a
                href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Order on WhatsApp
              </a>
            </div>
          </div>

          {/* Health Tips Card */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <Leaf className="h-4 w-4 text-[#16A34A]" />
                Health Tips
              </div>
              <button
                type="button"
                onClick={() => setActiveTipIdx((i) => (i + 1) % healthTips.length)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                View All <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <img
                src="/images/health-tip-water.jpg"
                alt="Health tip hydration"
                className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 leading-snug">{currentTip.title}</p>
                <p className="text-[11px] text-slate-600 leading-snug">{currentTip.body}</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {healthTips.slice(0, 4).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Show health tip ${idx + 1}`}
                  onClick={() => setActiveTipIdx(idx)}
                  className={`h-1.5 w-1.5 rounded-full transition-colors cursor-pointer ${
                    idx === activeTipIdx % Math.min(4, healthTips.length)
                      ? 'bg-slate-800'
                      : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Below-Fold Interactive Medicine Stock Directory */}
        {website.showMedicines ? (
          <section id="medicines" className="max-w-6xl mx-auto px-4 pb-8">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Complete Medicine Directory</h3>
                  <p className="text-xs text-slate-500">
                    Search available medicines or filter by stock status before visiting or ordering.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-[#0E7C42]">
                    {stock.totalMatching} Medicines
                  </span>
                  <DownloadStockPdfButton stock={stock} tone="light" compact />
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
              />
              <InfiniteScrollSentinel stock={stock} tone="light" />
            </div>
          </section>
        ) : null}

        {/* Below-Fold Store About & Weekly Timings */}
        <section id="about" className="max-w-6xl mx-auto px-4 pb-8 grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 space-y-3 shadow-2xs">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E7C42]">
              <Award className="h-4 w-4" /> About {pharmacy.name}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {website.aboutText ||
                pharmacy.description ||
                `${pharmacy.name} is a ${formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients).toLowerCase()} serving ${[pharmacy.address.city, pharmacy.address.state].filter(Boolean).join(', ')}.`}
            </p>
            <StoreRegistrationsBlock registrations={pharmacy.registrations} />
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 space-y-3 shadow-2xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1D4ED8]" /> Weekly Store Timings
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="py-2 flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{t.day}</span>
                  <span className={t.isOpen ? 'text-slate-600' : 'text-red-600 font-medium'}>
                    {t.isOpen && t.openTime && t.closeTime
                      ? `${format12HourTime(t.openTime)} – ${format12HourTime(t.closeTime)}`
                      : formatTimingRange(t)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer id="contact" className="bg-[#06254A] text-slate-300 py-10 px-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2">
            <p className="font-bold text-white text-base">{pharmacy.name}</p>
            <p className="text-slate-300">{formatFullAddress(pharmacy.address)}</p>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-white text-sm">Contact Details</p>
            <p>Phone: {pharmacy.contact.phone}</p>
            <p>WhatsApp: {pharmacy.contact.whatsapp}</p>
            {pharmacy.contact.email ? <p>Email: {pharmacy.contact.email}</p> : null}
          </div>
          <div className="space-y-2">
            <p className="font-bold text-white text-sm">Pages &amp; Regulatory</p>
            <div className="flex justify-start">
              <PublicFooterPageLinks dark />
            </div>
            <p className="text-slate-400 leading-relaxed pt-1">
              Medicines are dispensed strictly against valid prescriptions where required by law.
            </p>
          </div>
        </div>
      </footer>

      {/* Drug Licence & Statutory Modal */}
      {licenceModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setLicenceModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-slate-900">
                Drug Licences &amp; Registrations — {pharmacy.name}
              </h4>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setLicenceModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {pharmacy.licences.map((lic, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                  <p className="font-bold text-slate-900">{lic.licenceNumber}</p>
                  <p className="text-slate-600">{lic.licenceType}</p>
                  <p className="text-slate-600">
                    Licence Holder: {lic.licenceHolderName || 'Not provided'}
                  </p>
                  <p className="text-slate-500">Issued By: {lic.issuingAuthority}</p>
                  <p className="text-slate-500">Valid Upto: {formatIstDate(lic.expiryDate)}</p>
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setPharmacistModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-slate-900">
                Registered Pharmacists — {pharmacy.name}
              </h4>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPharmacistModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
              {pharmacy.pharmacists.map((ph, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                  <p className="font-bold text-slate-900">
                    {ph.fullName} {ph.isPrimary ? '• Primary' : ''}
                  </p>
                  <p className="text-slate-600">Reg. No.: {ph.registrationNumber}</p>
                  <p className="text-slate-500">Authority: {ph.registrationAuthority}</p>
                  {ph.qualification ? (
                    <p className="text-slate-500">Qualification: {ph.qualification}</p>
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
