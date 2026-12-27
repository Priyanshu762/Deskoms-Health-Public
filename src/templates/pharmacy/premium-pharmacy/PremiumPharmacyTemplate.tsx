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
  useMedicineSearch,
} from '../../../components/shared.js';
import {
  PublicFooterPageLinks,
  PublicNavLinks,
  PublicSubpageContent,
} from '../../../components/PublicPageChrome.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';

export function PremiumPharmacyTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const { query, setQuery, statusFilter, setStatusFilter, filtered } = useMedicineSearch(
    pharmacy.medicines,
  );
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* Editorial Masthead */}
      <header className="bg-stone-50 border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 py-6 text-center space-y-3">
          <div className="flex justify-center">
            {pharmacy.logoUrl ? (
              <img
                src={pharmacy.logoUrl}
                alt={pharmacy.name}
                className="h-12 w-12 rounded-full object-cover border border-stone-300"
              />
            ) : null}
          </div>
          <p className="font-serif text-2xl tracking-wide text-stone-900">{pharmacy.name}</p>
          <div className="flex justify-center">
            <PublicNavLinks tone="warm" compact />
          </div>
        </div>
      </header>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="warm" />
      ) : (
        <>

      {/* Framed Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div
          style={{ backgroundColor: website.primaryColor }}
          className="rounded-3xl p-8 sm:p-14 text-white grid lg:grid-cols-12 gap-8 items-center shadow-lg"
        >
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300 font-semibold">
              {pharmacy.tagline || formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl leading-tight">{website.heroTitle}</h1>
            <p className="text-stone-200 text-base leading-relaxed">{website.heroSubtitle}</p>
            <ContactButtons
              phone={pharmacy.contact.phone}
              whatsapp={pharmacy.contact.whatsapp}
              pharmacyName={pharmacy.name}
              primaryColor="#B45309"
            />
          </div>
          <div className="lg:col-span-5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-6 space-y-3 text-sm">
            <p className="font-serif text-lg text-amber-200">Visit Our Store</p>
            <p className="text-stone-100">{formatFullAddress(pharmacy.address)}</p>
            {pharmacy.homeDeliveryAvailable && website.showHomeDelivery ? (
              <p className="text-xs text-amber-200 pt-2 border-t border-white/15">
                Doorstep Delivery: {pharmacy.homeDeliveryNote || 'Available locally'}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-6 pb-16 space-y-16">
        {website.aboutText || pharmacy.description ? (
          <section id="about" className="max-w-3xl mx-auto text-center space-y-3">
            <h2 className="font-serif text-2xl text-stone-900">About {pharmacy.name}</h2>
            <p className="text-stone-600 leading-relaxed">
              {website.aboutText || pharmacy.description}
            </p>
          </section>
        ) : null}

        {website.showPharmacists && pharmacy.pharmacists.length > 0 ? (
          <section id="pharmacists" className="space-y-6">
            <h2 className="font-serif text-2xl text-stone-900 text-center">
              Qualified Pharmacists
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pharmacy.pharmacists.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-stone-200 p-6 text-center space-y-2 shadow-2xs"
                >
                  <PharmacistAvatar
                    photoUrl={p.photoUrl}
                    fullName={p.fullName}
                    className="h-16 w-16 rounded-full mx-auto object-cover border border-stone-200"
                  />
                  <p className="font-serif text-lg text-stone-900">{p.fullName}</p>
                  {p.qualification ? (
                    <p className="text-xs text-amber-700 font-medium">{p.qualification}</p>
                  ) : null}
                  <p className="text-xs text-stone-500">
                    Reg No: {p.registrationNumber} · {p.registrationAuthority}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {website.showMedicines ? (
          <section id="medicines" className="rounded-2xl bg-white border border-stone-200 p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl text-stone-900">Dispensary Stock</h2>
                <p className="text-sm text-stone-500">Live availability catalog</p>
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
          </section>
        ) : null}

        <section id="licence" className="grid md:grid-cols-2 gap-8 items-start">
          <div className="rounded-2xl bg-white border border-stone-200 p-6 space-y-3">
            <h3 className="font-serif text-xl">Licences & Hours</h3>
            {website.showLicence ? (
              <>
                {pharmacy.licences.map((l, idx) => (
                  <p key={idx} className="text-sm text-stone-700">
                    <strong>{l.licenceType}:</strong> {l.licenceNumber} ({l.issuingAuthority})
                    {l.licenceHolderName ? ` — Holder: ${l.licenceHolderName}` : ''}
                  </p>
                ))}
                <StoreRegistrationsBlock registrations={pharmacy.registrations} />
              </>
            ) : null}
            <div className="pt-3 border-t border-stone-100 space-y-1 text-xs text-stone-600">
              {pharmacy.timings.map((t) => (
                <div key={t.day} className="flex justify-between">
                  <span>{t.day}</span>
                  <span>{formatTimingRange(t)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex md:justify-end">
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
        </>
      )}

      <footer className="border-t border-stone-200 bg-white py-8 px-6 text-center text-xs text-stone-500 space-y-2">
        <p className="font-serif text-sm text-stone-800">{pharmacy.name}</p>
        <PublicFooterPageLinks />
        <p className="mt-1">{formatFullAddress(pharmacy.address)} · {pharmacy.contact.phone}</p>
      </footer>
    </div>
  );
}
