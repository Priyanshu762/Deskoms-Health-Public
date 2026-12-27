import {
  BadgeCheck,
  Building2,
  CalendarClock,
  FileBadge2,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { stateCode } from '../shared/healthcare.js';
import { isHospitalOrInPatient } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import {
  stockConfirmationLabel,
  formatFullAddress,
  formatStoreTypeLabel,
  MedicineSearchControls,
  MedicineStockTable,
  PharmacistAvatar,
  StoreRegistrationsBlock,
  useMedicineSearch,
} from '../components/shared.js';

function formatComplianceDate(iso?: string, fallback = 'Verified on file'): string {
  if (!iso) return fallback;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return fallback;
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function ComplianceUpfsdaPage({
  data,
  minimalBlue = false,
  tone = 'light',
}: {
  data: PublicPharmacySiteData;
  minimalBlue?: boolean;
  tone?: 'light' | 'dark' | 'warm';
}) {
  const { pharmacy, website } = data;
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';
  const { query, setQuery, statusFilter, setStatusFilter, filtered } = useMedicineSearch(
    pharmacy.medicines,
  );
  const hospitalDisclosures = isHospitalOrInPatient(pharmacy.storeType, pharmacy.servesInPatients);

  const stockStats = {
    total: pharmacy.medicines.length,
    inStock: pharmacy.medicines.filter((m) => m.availabilityStatus === 'IN_STOCK').length,
    lowStock: pharmacy.medicines.filter((m) => m.availabilityStatus === 'LOW_STOCK').length,
    outOfStock: pharmacy.medicines.filter((m) => m.availabilityStatus === 'OUT_OF_STOCK').length,
  };

  const cardClass = isDark
    ? 'rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6'
    : isWarm
      ? 'rounded-2xl border border-amber-900/15 bg-white p-5 sm:p-6 shadow-2xs'
      : 'rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs';

  const mutedText = isDark ? 'text-slate-400' : isWarm ? 'text-stone-500' : 'text-slate-500';
  const headingText = isDark ? 'text-white' : isWarm ? 'text-amber-950' : 'text-slate-900';

  const hasOtherCredentials = Boolean(
    pharmacy.registrations?.legalBusinessName ||
      pharmacy.registrations?.gstNumber ||
      pharmacy.registrations?.fssaiNumber ||
      pharmacy.registrations?.shopEstablishmentNumber,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      {/* Compliance Header Banner */}
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                isDark
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-[#EAF7EE] border-[#C9E9D3] text-[#0E7C42]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {stateCode(pharmacy.address.state) === 'UP' ? 'Compliance UPFSDA & Statutory Pharmacy Disclosures' : 'Pharmacy disclosures'}
            </span>
            <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${headingText}`}>
              {pharmacy.name}
            </h1>
            <p className={`text-sm ${mutedText} flex flex-wrap items-center gap-x-4 gap-y-1`}>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-4 w-4 shrink-0" />
                {minimalBlue ? 'Pharmacy' : formatStoreTypeLabel(pharmacy.storeType, pharmacy.servesInPatients)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0" />
                {minimalBlue ? 'Premises' : 'Licensed Premises'}: {formatFullAddress(pharmacy.address)}
              </span>
            </p>
          </div>

          <div
            className={`rounded-xl border px-4 py-3 text-xs space-y-1 ${
              isDark
                ? 'border-slate-700 bg-slate-950 text-slate-300'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <p className="font-semibold uppercase tracking-wider text-[10px] opacity-75">
              Stock confirmation
            </p>
            <p className="font-bold text-sm flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 text-[#16A34A]" />
              {stockConfirmationLabel(pharmacy.stockConfirmation)}
            </p>
          </div>
        </div>
      </section>

      {/* Drug Licences (Form 20 / Form 21 & Validity) */}
      <section className={`${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-[#1D4ED8]" />
            <h2 className={`text-lg font-bold ${headingText}`}>
              Drug Licences (Form 20 / Form 21 &amp; Valid Upto)
            </h2>
          </div>
          <span className={`text-xs font-medium ${mutedText}`}>
            {pharmacy.licences.length} Licence Record(s)
          </span>
        </div>

        {pharmacy.licences.length === 0 ? (
          <p className={`text-sm ${mutedText}`}>
            {minimalBlue ? 'Licence details not provided.' : 'Drug licence records are maintained on premises for inspection.'}
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pharmacy.licences.map((lic, idx) => (
              <div
                key={`${lic.licenceNumber}-${idx}`}
                className={`rounded-xl border p-4 space-y-2.5 text-xs ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/70 text-slate-200'
                    : 'border-blue-100 bg-blue-50/40 text-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className={`text-sm font-extrabold ${headingText}`}>{lic.licenceNumber}</p>
                    <p className={mutedText}>{lic.licenceType}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      lic.verificationStatus === 'VERIFIED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {(!minimalBlue || lic.verificationStatus === 'VERIFIED') && <BadgeCheck className="h-3 w-3" />}
                    {lic.verificationStatus === 'VERIFIED' ? 'Verified' : 'Submitted'}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/60">
                  <div>
                    <span className={`block text-[11px] ${mutedText}`}>Valid Upto (Expiry)</span>
                    <span className="font-bold">
                      {formatComplianceDate(lic.expiryDate, minimalBlue ? 'Not provided' : 'Perpetual / Active')}
                    </span>
                  </div>
                  {lic.issueDate ? (
                    <div>
                      <span className={`block text-[11px] ${mutedText}`}>Issue Date</span>
                      <span className="font-semibold">{formatComplianceDate(lic.issueDate, minimalBlue ? 'Not provided' : undefined)}</span>
                    </div>
                  ) : null}
                  {lic.licenceHolderName ? (
                    <div>
                      <span className={`block text-[11px] ${mutedText}`}>Licence Holder</span>
                      <span className="font-semibold">{lic.licenceHolderName}</span>
                    </div>
                  ) : null}
                  <div>
                    <span className={`block text-[11px] ${mutedText}`}>Issuing Authority</span>
                    <span className="font-semibold">{lic.issuingAuthority}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Appointed Pharmacist(s) */}
      <section className={`${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#6D28D9]" />
            <h2 className={`text-lg font-bold ${headingText}`}>Appointed Registered Pharmacist(s)</h2>
          </div>
          <span className={`text-xs font-medium ${mutedText}`}>
            {pharmacy.pharmacists.length} Registered Pharmacist(s)
          </span>
        </div>

        {pharmacy.pharmacists.length === 0 ? (
          <p className={`text-sm ${mutedText}`}>
            {minimalBlue ? 'Pharmacist details not provided.' : 'Supervising registered pharmacist details are available at the store counter.'}
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {pharmacy.pharmacists.map((ph, idx) => (
              <div
                key={`${ph.registrationNumber}-${idx}`}
                className={`rounded-xl border p-4 flex items-center gap-4 ${
                  isDark
                    ? 'border-slate-800 bg-slate-950/70'
                    : 'border-violet-100 bg-violet-50/35'
                }`}
              >
                {(!minimalBlue || ph.photoUrl) && <PharmacistAvatar
                  photoUrl={ph.photoUrl}
                  fullName={ph.fullName}
                  className="h-20 w-20 rounded-xl object-cover border-2 border-white shadow-sm shrink-0 bg-white"
                />}
                <div className="min-w-0 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm font-bold ${headingText}`}>{ph.fullName}</p>
                    {ph.isPrimary ? (
                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-semibold">
                        Chief / Appointed
                      </span>
                    ) : null}
                  </div>
                  <p className={mutedText}>
                    {ph.qualification ? `${ph.qualification} • Registered Pharmacist` : 'Registered Pharmacist'}
                  </p>
                  <p>
                    <span className={mutedText}>Reg. No.: </span>
                    <span className="font-bold font-mono">{ph.registrationNumber}</span>
                  </p>
                  <p className={mutedText}>{ph.registrationAuthority}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Other Present Credentials (GSTIN, FSSAI, Shop & Establishment, Legal Entity) */}
      {hasOtherCredentials ? (
        <section className={`${cardClass} space-y-3`}>
          <h2 className={`text-lg font-bold ${headingText}`}>Other Statutory Credentials</h2>
          <p className={`text-xs ${mutedText}`}>
            Additional tax and statutory business registrations declared by {pharmacy.name}.
          </p>
          <StoreRegistrationsBlock registrations={pharmacy.registrations} dark={isDark} />
        </section>
      ) : null}

      {/* Weekly Stock Update + Full Stock Register */}
      <section className={`${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className={`text-lg font-bold ${headingText}`}>
              Medicine stock {hospitalDisclosures ? '& In-Patient Pricing Disclosures' : ''}
            </h2>
            <p className={`text-xs ${mutedText} mt-0.5`}>
              Availability can change between reviews. Contact the pharmacy before visiting.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-emerald-800">
              In Stock: {stockStats.inStock}
            </span>
            <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800">
              Low Stock: {stockStats.lowStock}
            </span>
            <span className="rounded-full bg-slate-100 border border-slate-200 px-3 py-1 font-semibold text-slate-700">
              Total Listed: {stockStats.total}
            </span>
          </div>
        </div>

        {website.showMedicines ? (
          <>
            <MedicineSearchControls
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              dark={isDark}
            />
            <MedicineStockTable
              medicines={filtered}
              phone={pharmacy.contact.phone}
              storeType={pharmacy.storeType}
              servesInPatients={pharmacy.servesInPatients}
              stockConfirmation={pharmacy.stockConfirmation}
              tone={tone}
            />
          </>
        ) : (
          <p className={`text-sm ${mutedText}`}>
            Medicine stock visibility is currently restricted; contact {pharmacy.contact.phone} for availability.
          </p>
        )}
      </section>
    </div>
  );
}
