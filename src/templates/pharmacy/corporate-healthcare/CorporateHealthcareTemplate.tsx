import {
  ContactButtons,
  formatFullAddress,
  formatStoreTypeLabel,
  formatTimingRange,
  MedicineSearchControls,
  MedicineStockTable,
  PharmacistAvatar,
  ShieldCheck,
  StoreQrBlock,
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

export function CorporateHealthcareTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      {/* Two-Tier Institutional Header */}
      <div className="bg-slate-950 text-slate-300 text-xs py-2 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-2">
          <span>
            {pharmacy.licences[0]
              ? `${formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)} (${pharmacy.licences[0].licenceNumber})`
              : formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
          </span>
          <span>
            Contact: {pharmacy.contact.phone} | WhatsApp: {pharmacy.contact.whatsapp}
          </span>
        </div>
      </div>
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {pharmacy.logoUrl ? (
              <img src={pharmacy.logoUrl} alt={pharmacy.name} className="h-10 w-10 rounded object-cover" />
            ) : null}
            <span className="text-xl font-bold tracking-tight text-slate-950">{pharmacy.name}</span>
          </div>
          <PublicNavLinks tone="light" compact />
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="light" />
      ) : (
        <>

      {/* Formal Corporate Banner Hero */}
      <section
        id="overview"
        style={{ backgroundColor: website.primaryColor }}
        className="text-white py-14 px-6"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" /> Quality Assured Healthcare Dispensing
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{website.heroTitle}</h1>
            <p className="text-slate-200 text-base max-w-2xl">{website.heroSubtitle}</p>
            <ContactButtons
              phone={pharmacy.contact.phone}
              whatsapp={pharmacy.contact.whatsapp}
              pharmacyName={pharmacy.name}
              primaryColor="#2563EB"
            />
          </div>
          <div className="lg:col-span-4 bg-white text-slate-900 rounded-xl p-6 space-y-3 shadow-lg">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Branch Information
            </p>
            <p className="text-sm font-medium">{formatFullAddress(pharmacy.address)}</p>
            {pharmacy.homeDeliveryAvailable && website.showHomeDelivery ? (
              <p className="text-xs text-blue-700 font-medium">
                Home Delivery: {pharmacy.homeDeliveryNote || 'Available'}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Formal Compliance & Pharmacist Tables */}
        <section id="credentials" className="grid lg:grid-cols-2 gap-8">
          {website.showLicence ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 font-semibold text-sm">
                Drug Licence Registrations
              </div>
              <div className="p-5 space-y-3 text-sm">
                {pharmacy.licences.map((l, idx) => (
                  <div key={idx} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                    <p className="font-semibold text-slate-900">{l.licenceNumber}</p>
                    <p className="text-xs text-slate-500">
                      {l.licenceType} • {l.issuingAuthority}
                      {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                    </p>
                  </div>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </div>
            </div>
          ) : null}

          {website.showPharmacists ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 font-semibold text-sm">
                Supervising Pharmacists
              </div>
              <div className="p-5 space-y-3 text-sm">
                {pharmacy.pharmacists.map((p, idx) => (
                  <div key={idx} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0 flex items-center gap-3">
                    <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0" />
                    <div>
                      <p className="font-semibold text-slate-900">{p.fullName}</p>
                      <p className="text-xs text-slate-500">
                        Reg: {p.registrationNumber} • {p.registrationAuthority}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* Medicine Catalog */}
        {website.showMedicines ? (
          <section id="catalog" className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-950">Medicine Availability Catalog</h2>
            <MedicineSearchControls
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              actions={<DownloadStockPdfButton stock={stock} tone="light" compact />}
            />
            <MedicineStockTable
              medicines={filtered}
              phone={pharmacy.contact.phone}
              storeType={pharmacy.storeType}
              servesInPatients={pharmacy.servesInPatients}
              stockConfirmation={pharmacy.stockConfirmation}
            />
            <InfiniteScrollSentinel stock={stock} tone="light" />
          </section>
        ) : null}

        {/* Hours & QR */}
        <section id="hours" className="grid lg:grid-cols-12 gap-8 items-center border-t border-slate-200 pt-10">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-2 text-sm">
            {pharmacy.timings.map((t) => (
              <div key={t.day} className="flex justify-between rounded-lg bg-slate-50 px-4 py-2">
                <span className="font-medium">{t.day}</span>
                <span className="text-slate-600">
                  {formatTimingRange(t)}
                </span>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
        </>
      )}

      <footer className="bg-slate-950 text-slate-400 py-10 px-6">
        <div className="max-w-7xl mx-auto grid sm:grid-cols-3 gap-6 text-xs">
          <div>
            <p className="font-bold text-white text-sm">{pharmacy.name}</p>
            <p className="mt-2">{formatFullAddress(pharmacy.address)}</p>
          </div>
          <div>
            <p className="font-bold text-white text-sm">Contacts</p>
            <p className="mt-2">Phone: {pharmacy.contact.phone}</p>
            <p>WhatsApp: {pharmacy.contact.whatsapp}</p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-white text-sm">Pages &amp; Regulatory</p>
            <div className="flex justify-start">
              <PublicFooterPageLinks dark />
            </div>
            <p className="mt-2">
              Prescription medications are dispensed strictly against valid medical prescriptions.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
