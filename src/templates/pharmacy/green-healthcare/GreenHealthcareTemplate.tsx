import {
  ContactButtons,
  formatFullAddress,
  formatStoreTypeLabel,
  formatTimingRange,
  MedicineSearchControls,
  MedicineStockTable,
  PharmacistAvatar,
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

export function GreenHealthcareTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-emerald-50/40 text-slate-900 font-sans">
      {/* Floating Pill Header */}
      <header className="max-w-6xl mx-auto px-4 pt-5">
        <div className="rounded-full bg-white border border-emerald-100 shadow-xs px-5 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {pharmacy.logoUrl ? (
              <img src={pharmacy.logoUrl} alt={pharmacy.name} className="h-8 w-8 rounded-full object-cover" />
            ) : (
              <span
                style={{ backgroundColor: website.primaryColor }}
                className="h-8 w-8 rounded-full text-white flex items-center justify-center text-xs font-bold"
              >
                Rx
              </span>
            )}
            <span className="font-bold text-sm sm:text-base text-emerald-950">{pharmacy.name}</span>
          </div>
          <PublicNavLinks tone="light" compact />
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="light" />
      ) : (
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Organic Rounded Hero */}
        <section className="rounded-3xl bg-white border border-emerald-100 p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <span className="inline-block rounded-full bg-lime-100 text-lime-900 px-3 py-1 text-xs font-semibold">
              {pharmacy.tagline || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-emerald-950 tracking-tight">
              {website.heroTitle}
            </h1>
            <p className="text-slate-600 text-base">{website.heroSubtitle}</p>
            <ContactButtons
              phone={pharmacy.contact.phone}
              whatsapp={pharmacy.contact.whatsapp}
              pharmacyName={pharmacy.name}
              primaryColor={website.primaryColor}
            />
          </div>
          <div className="lg:col-span-4 rounded-2xl bg-emerald-50 p-5 space-y-3 text-sm">
            <p className="font-semibold text-emerald-950">Home Delivery & Care</p>
            <p className="text-emerald-900/80 text-xs">
              {pharmacy.homeDeliveryAvailable && website.showHomeDelivery
                ? pharmacy.homeDeliveryNote || 'Fast local doorstep delivery available.'
                : 'Walk-in counter open during listed store hours.'}
            </p>
            <p className="text-xs text-emerald-900/70">{formatFullAddress(pharmacy.address)}</p>
          </div>
        </section>

        {/* Medicines */}
        {website.showMedicines ? (
          <section id="medicines" className="rounded-3xl bg-white border border-emerald-100 p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-emerald-950">Available Medicines</h2>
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

        {/* Care Team & Hours */}
        <section id="care" className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-emerald-100 p-6 space-y-4">
            <h2 className="text-lg font-bold text-emerald-950">Pharmacists & Licence</h2>
            {website.showPharmacists
              ? pharmacy.pharmacists.map((p, i) => (
                  <div key={i} className="rounded-2xl bg-emerald-50/50 p-3.5 text-sm flex items-center gap-3">
                    <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-11 w-11 rounded-xl object-cover border border-emerald-200 shrink-0" />
                    <div>
                      <p className="font-semibold">{p.fullName}</p>
                      <p className="text-xs text-slate-600">
                        Reg: {p.registrationNumber} · {p.registrationAuthority}
                      </p>
                    </div>
                  </div>
                ))
              : null}
            {website.showLicence ? (
              <>
                {pharmacy.licences.map((l, i) => (
                  <p key={i} className="text-xs text-slate-600">
                    Licence {l.licenceNumber} ({l.licenceType}) — {l.issuingAuthority}
                    {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                  </p>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </>
            ) : null}
          </div>

          <div id="hours" className="rounded-3xl bg-white border border-emerald-100 p-6 space-y-4">
            <h2 className="text-lg font-bold text-emerald-950">Store Hours & QR</h2>
            <div className="space-y-1.5 text-sm">
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="flex justify-between">
                  <span className="text-slate-700">{t.day}</span>
                  <span className="text-slate-500">
                    {formatTimingRange(t)}
                  </span>
                </div>
              ))}
            </div>
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
      )}

      <footer className="max-w-6xl mx-auto px-4 pb-8 space-y-3">
        <PublicFooterPageLinks />
        <div
          style={{ backgroundColor: website.primaryColor }}
          className="rounded-3xl text-white p-6 flex flex-wrap justify-between gap-4 text-xs"
        >
          <span>{pharmacy.name} — {pharmacy.address.city}</span>
          <span>Call: {pharmacy.contact.phone} | WhatsApp: {pharmacy.contact.whatsapp}</span>
        </div>
      </footer>
    </div>
  );
}
