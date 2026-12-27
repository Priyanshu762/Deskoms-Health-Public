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

export function AyurvedaWellnessTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 font-sans">
      {/* Heritage Apothecary Header */}
      <header className="border-b border-amber-900/15 bg-[#F5EFE6]">
        <div className="max-w-5xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {pharmacy.logoUrl ? (
              <img
                src={pharmacy.logoUrl}
                alt={pharmacy.name}
                className="h-11 w-11 rounded-full object-cover border border-amber-800/30"
              />
            ) : null}
            <div>
              <h1 className="font-serif text-xl font-bold text-amber-950">{pharmacy.name}</h1>
              <p className="text-xs text-amber-900/70">
                {pharmacy.tagline || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
              </p>
            </div>
          </div>
          <PublicNavLinks tone="warm" compact />
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="warm" />
      ) : (
        <main className="max-w-5xl mx-auto px-6 py-10 space-y-12">
        {/* Split Story Hero */}
        <section id="wellness" className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
              Trusted Care in {pharmacy.address.city}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-amber-950 leading-snug">
              {website.heroTitle}
            </h2>
            <p className="text-stone-700 text-base leading-relaxed">{website.heroSubtitle}</p>
            <ContactButtons
              phone={pharmacy.contact.phone}
              whatsapp={pharmacy.contact.whatsapp}
              pharmacyName={pharmacy.name}
              primaryColor={website.primaryColor}
            />
          </div>
          <div className="md:col-span-5 rounded-2xl border border-amber-900/15 bg-white p-6 space-y-3">
            <h3 className="font-serif text-lg text-amber-950">Store & Wellness Note</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              {website.healthInfoText ||
                website.aboutText ||
                pharmacy.description ||
                'Authentic prescription medicines, wellness formulations, and pharmacist guidance.'}
            </p>
            <p className="text-xs text-stone-500 pt-2 border-t border-stone-100">
              {formatFullAddress(pharmacy.address)}
            </p>
          </div>
        </section>

        {/* Botanical Divider + Medicine Directory */}
        {website.showMedicines ? (
          <section id="formulations" className="rounded-2xl border border-amber-900/15 bg-white p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-amber-950">Medicines & Formulations</h2>
            <MedicineSearchControls
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              actions={<DownloadStockPdfButton stock={stock} tone="warm" compact />}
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
          </section>
        ) : null}

        {/* Practitioners, Licence, Timings, QR */}
        <section id="practitioners" className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-amber-900/15 bg-white p-6 space-y-4">
            <h3 className="font-serif text-xl text-amber-950">Pharmacists & Licence</h3>
            {website.showPharmacists
              ? pharmacy.pharmacists.map((p, idx) => (
                  <div key={idx} className="text-sm border-b border-stone-100 pb-2.5 last:border-0 flex items-center gap-3">
                    <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-10 w-10 rounded-full object-cover border border-amber-900/20 shrink-0" />
                    <div>
                      <p className="font-semibold">{p.fullName}</p>
                      <p className="text-xs text-stone-500">
                        {p.registrationNumber} · {p.registrationAuthority}
                      </p>
                    </div>
                  </div>
                ))
              : null}
            {website.showLicence ? (
              <>
                {pharmacy.licences.map((l, idx) => (
                  <p key={idx} className="text-xs text-stone-600">
                    Licence {l.licenceNumber} ({l.licenceType}) — {l.issuingAuthority}
                    {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                  </p>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </>
            ) : null}
          </div>

          <div className="rounded-2xl border border-amber-900/15 bg-white p-6 space-y-4">
            <h3 className="font-serif text-xl text-amber-950">Timings & Store QR</h3>
            <div className="space-y-1 text-xs text-stone-600">
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="flex justify-between">
                  <span>{t.day}</span>
                  <span>{formatTimingRange(t)}</span>
                </div>
              ))}
            </div>
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
      )}

      <footer className="bg-[#EFE6D8] border-t border-amber-900/15 py-8 px-6 text-center text-xs text-amber-950/80 space-y-2">
        <PublicFooterPageLinks />
        <p>{pharmacy.name} • {formatFullAddress(pharmacy.address)} • {pharmacy.contact.phone}</p>
      </footer>
    </div>
  );
}
