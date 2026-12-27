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

export function DarkModernTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Glassmorphic Dark Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {pharmacy.logoUrl ? (
              <img src={pharmacy.logoUrl} alt={pharmacy.name} className="h-9 w-9 rounded-lg object-cover" />
            ) : (
              <div
                style={{ borderColor: website.primaryColor, color: website.primaryColor }}
                className="h-9 w-9 rounded-lg border flex items-center justify-center font-mono text-sm font-bold"
              >
                Rx
              </div>
            )}
            <span className="font-semibold tracking-tight text-white">{pharmacy.name}</span>
          </div>
          <PublicNavLinks tone="dark" compact />
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="dark" />
      ) : (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Dark Contrast Hero */}
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <span
              style={{ color: website.primaryColor }}
              className="text-xs font-mono uppercase tracking-widest"
            >
              // {pharmacy.address.city} • {pharmacy.tagline || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {website.heroTitle}
            </h1>
            <p className="text-slate-300 text-base max-w-2xl">{website.heroSubtitle}</p>
            <ContactButtons
              phone={pharmacy.contact.phone}
              whatsapp={pharmacy.contact.whatsapp}
              pharmacyName={pharmacy.name}
              primaryColor={website.primaryColor}
            />
          </div>
          <div className="lg:col-span-4 space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-sm">
            <p className="text-xs uppercase tracking-wider text-slate-400">Store Location</p>
            <p className="text-slate-200">{formatFullAddress(pharmacy.address)}</p>
            {website.showHomeDelivery && pharmacy.homeDeliveryAvailable ? (
              <p className="text-xs text-cyan-300 pt-2 border-t border-slate-800">
                Delivery: {pharmacy.homeDeliveryNote || 'Available'}
              </p>
            ) : null}
          </div>
        </section>

        {/* Dark Medicine Grid */}
        {website.showMedicines ? (
          <section id="stock" className="space-y-4">
            <h2 className="text-xl font-bold text-white">Medicine Availability</h2>
            <MedicineSearchControls
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              dark
              actions={<DownloadStockPdfButton stock={stock} tone="dark" compact />}
            />
            <MedicineStockTable
              medicines={filtered}
              phone={pharmacy.contact.phone}
              storeType={pharmacy.storeType}
              servesInPatients={pharmacy.servesInPatients}
              stockConfirmation={pharmacy.stockConfirmation}
              tone="dark"
            />
            <InfiniteScrollSentinel stock={stock} tone="dark" />
          </section>
        ) : null}

        {/* Team + Compliance + Timings */}
        <section id="team" className="grid lg:grid-cols-12 gap-6">
          <div id="compliance" className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            {website.showPharmacists ? (
              <div>
                <h3 className="text-base font-bold text-white mb-3">Registered Pharmacists</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {pharmacy.pharmacists.map((p, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm flex items-center gap-3">
                      <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-10 w-10 rounded-full object-cover border border-slate-700 shrink-0" />
                      <div>
                        <p className="font-semibold text-white">{p.fullName}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {p.registrationNumber} · {p.registrationAuthority}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {website.showLicence ? (
              <div>
                <h3 className="text-base font-bold text-white mb-2">Licences</h3>
                {pharmacy.licences.map((l, idx) => (
                  <p key={idx} className="text-xs text-slate-300">
                    {l.licenceType} — <span className="font-mono">{l.licenceNumber}</span> ({l.issuingAuthority})
                    {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                  </p>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} dark />
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-2 text-xs">
              <h3 className="text-base font-bold text-white mb-2">Operating Hours</h3>
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="flex justify-between text-slate-300 py-1 border-b border-slate-800 last:border-0">
                  <span>{t.day}</span>
                  <span>{formatTimingRange(t)}</span>
                </div>
              ))}
            </div>
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} dark />
          </div>
        </section>
      </main>
      )}

      <footer className="border-t border-slate-800 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <PublicFooterPageLinks dark />
        <p>{pharmacy.name} • {pharmacy.contact.phone} • {pharmacy.address.city}</p>
      </footer>
    </div>
  );
}
