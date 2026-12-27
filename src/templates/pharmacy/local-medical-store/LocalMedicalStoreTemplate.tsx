import {
  formatFullAddress,
  formatStoreTypeLabel,
  formatTelUrl,
  formatTimingRange,
  formatWhatsAppUrl,
  MedicineSearchControls,
  MedicineStockTable,
  MessageCircle,
  PharmacistAvatar,
  Phone,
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

export function LocalMedicalStoreTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-amber-50/30 text-slate-900 font-sans">
      {/* High-utility Neighborhood Action Header */}
      <header className="bg-white border-b-2 border-red-600 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {pharmacy.logoUrl ? (
              <img src={pharmacy.logoUrl} alt={pharmacy.name} className="h-10 w-10 rounded object-cover" />
            ) : null}
            <div>
              <h1 className="text-lg font-extrabold text-slate-950">{pharmacy.name}</h1>
              <p className="text-xs text-slate-600">
                {pharmacy.address.street}, {pharmacy.address.city}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PublicNavLinks tone="light" compact />
            <div className="flex items-center gap-2">
              <a
                href={formatTelUrl(pharmacy.contact.phone)}
                style={{ backgroundColor: website.primaryColor }}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold text-white"
              >
                <Phone className="h-3.5 w-3.5" /> Call Now
              </a>
              <a
                href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="light" />
      ) : (
        <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Search-first Neighborhood Hero */}
        <section className="rounded-xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 text-emerald-900 px-2.5 py-1 text-xs font-bold">
              ● {pharmacy.tagline || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
            </span>
            {website.showHomeDelivery && pharmacy.homeDeliveryAvailable ? (
              <span className="text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-1 rounded-md">
                Home Delivery Available
              </span>
            ) : null}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {website.heroTitle}
          </h2>
          <p className="text-sm text-slate-600">{website.heroSubtitle}</p>

          {website.showMedicines ? (
            <div className="pt-2 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Quick Medicine Check
              </p>
              <MedicineSearchControls
                query={query}
                setQuery={setQuery}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
              />
            </div>
          ) : null}
        </section>

        {/* High-density Medicine Table */}
        {website.showMedicines ? (
          <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
              <h3 className="font-bold text-sm text-slate-900">
                Store Medicine List ({stock.totalMatching})
              </h3>
              <DownloadStockPdfButton stock={stock} tone="light" compact />
            </div>
            <div className="p-4 space-y-3">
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

        {/* Hours + Pharmacists + Licence + QR */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-3">
            <h3 className="font-bold text-base">Opening Hours & Address</h3>
            <p className="text-sm text-slate-700">{formatFullAddress(pharmacy.address)}</p>
            <div className="space-y-1 text-xs">
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="flex justify-between py-1 border-b border-slate-100 last:border-0">
                  <span className="font-medium">{t.day}</span>
                  <span>{formatTimingRange(t)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
            {website.showPharmacists ? (
              <div>
                <h3 className="font-bold text-base mb-2">Pharmacists</h3>
                <div className="space-y-2">
                  {pharmacy.pharmacists.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-700">
                      <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-9 w-9 rounded-full object-cover border border-slate-200 shrink-0" />
                      <div>
                        <strong className="block text-slate-900">{p.fullName}</strong>
                        <span>Reg: {p.registrationNumber}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {website.showLicence ? (
              <div>
                <h3 className="font-bold text-base mb-1">Drug Licence</h3>
                {pharmacy.licences.map((l, idx) => (
                  <p key={idx} className="text-xs text-slate-600">
                    {l.licenceType}: {l.licenceNumber} ({l.issuingAuthority})
                    {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                  </p>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </div>
            ) : null}
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
      )}

      <footer className="bg-slate-900 text-slate-300 py-6 px-4 text-center text-xs space-y-2">
        <PublicFooterPageLinks dark />
        <p>{pharmacy.name} • Call {pharmacy.contact.phone} • {pharmacy.address.city}</p>
      </footer>
    </div>
  );
}
