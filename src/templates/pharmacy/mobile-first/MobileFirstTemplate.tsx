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

export function MobileFirstTemplate({ data }: TemplateProps) {
  const { pharmacy, website } = data;
  const stock = usePublicMedicines(pharmacy.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const { currentPage } = usePublicPage();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20 sm:pb-6 font-sans">
      {/* Compact App-Like Top Bar */}
      <header
        style={{ backgroundColor: website.primaryColor }}
        className="text-white px-4 py-4 shadow-sm"
      >
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {pharmacy.logoUrl ? (
              <img
                src={pharmacy.logoUrl}
                alt={pharmacy.name}
                className="h-10 w-10 rounded-xl object-cover bg-white shrink-0"
              />
            ) : null}
            <div className="min-w-0">
              <h1 className="font-bold text-base truncate">{pharmacy.name}</h1>
              <p className="text-xs text-white/80 truncate">
                {pharmacy.tagline || `${pharmacy.address.city} • ${formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}`}
              </p>
            </div>
          </div>
          <a
            href="#qr-pass"
            className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold shrink-0"
          >
            QR Card
          </a>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 px-4 py-2">
        <div className="max-w-3xl mx-auto">
          <PublicNavLinks tone="light" compact />
        </div>
      </div>

      {currentPage !== 'home' ? (
        <PublicSubpageContent data={data} page={currentPage} tone="light" />
      ) : (
        <main className="max-w-3xl mx-auto px-4 py-5 space-y-5">
        {/* Tap-Friendly Quick Hero */}
        <section className="rounded-2xl bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-950">{website.heroTitle}</h2>
          <p className="text-sm text-slate-600">{website.heroSubtitle}</p>
          <div className="grid grid-cols-2 gap-3">
            <a
              href={formatTelUrl(pharmacy.contact.phone)}
              style={{ backgroundColor: website.primaryColor }}
              className="flex flex-col items-center justify-center gap-1 rounded-xl p-3 text-white text-xs font-semibold"
            >
              <Phone className="h-5 w-5" />
              Tap to Call
            </a>
            <a
              href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-600 p-3 text-white text-xs font-semibold"
            >
              <MessageCircle className="h-5 w-5" />
              WhatsApp Order
            </a>
          </div>
        </section>

        {/* Compact Medicine Cards */}
        {website.showMedicines ? (
          <section id="medicines" className="rounded-2xl bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-base">Check Medicines</h3>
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

        {/* Horizontal Scrollable Pharmacists on Mobile */}
        {website.showPharmacists && pharmacy.pharmacists.length > 0 ? (
          <section className="space-y-2">
            <h3 className="font-bold text-sm px-1 text-slate-700">Registered Pharmacists</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {pharmacy.pharmacists.map((p, idx) => (
                <div
                  key={idx}
                  className="min-w-[230px] rounded-2xl bg-white p-4 shadow-xs border border-slate-200 shrink-0 flex items-center gap-3"
                >
                  <PharmacistAvatar photoUrl={p.photoUrl} fullName={p.fullName} className="h-11 w-11 rounded-full object-cover border border-slate-200 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">{p.fullName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Reg: {p.registrationNumber}</p>
                    <p className="text-xs text-slate-400">{p.registrationAuthority}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Timings, Licence, QR */}
        <section className="rounded-2xl bg-white p-5 shadow-xs space-y-4">
          <h3 className="font-bold text-base">Store Hours & Location</h3>
          <p className="text-xs text-slate-600">{formatFullAddress(pharmacy.address)}</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {pharmacy.timings.map((t) => (
              <div key={t.day} className="rounded-lg bg-slate-50 p-2">
                <span className="font-semibold block">{t.day}</span>
                <span className="text-slate-500">
                  {formatTimingRange(t)}
                </span>
              </div>
            ))}
          </div>
          {website.showLicence ? (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              {pharmacy.licences.map((l, i) => (
                <p key={i}>
                  Licence: <strong>{l.licenceNumber}</strong> ({l.licenceType})
                  {l.licenceHolderName ? ` • Holder: ${l.licenceHolderName}` : ''}
                </p>
              ))}
              <StoreRegistrationsBlock registrations={pharmacy.registrations} />
            </div>
          ) : null}
          <div id="qr-pass">
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} />
          </div>
        </section>
      </main>
      )}

      <footer className="max-w-3xl mx-auto px-4 py-4 text-center text-xs text-slate-500 space-y-2">
        <PublicFooterPageLinks />
        <p>{pharmacy.name} • {pharmacy.contact.phone}</p>
      </footer>

      {/* Sticky Thumb-Zone Bottom Bar on Mobile */}
      <div className="fixed bottom-0 inset-x-0 sm:hidden bg-white border-t border-slate-200 px-3 py-2 grid grid-cols-3 gap-2 z-40">
        <a
          href={formatTelUrl(pharmacy.contact.phone)}
          style={{ backgroundColor: website.primaryColor }}
          className="rounded-lg py-2 text-center text-xs font-bold text-white"
        >
          Call
        </a>
        <a
          href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-emerald-600 py-2 text-center text-xs font-bold text-white"
        >
          WhatsApp
        </a>
        <a
          href="#medicines"
          className="rounded-lg bg-slate-100 py-2 text-center text-xs font-bold text-slate-800"
        >
          Medicines
        </a>
      </div>
    </div>
  );
}
