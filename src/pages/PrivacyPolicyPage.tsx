import { ShieldCheck } from 'lucide-react';
import type { PublicPharmacySiteData } from '../shared/types.js';
import { formatFullAddress } from '../components/shared.js';

export function PrivacyPolicyPage({
  data,
  minimalBlue = false,
  tone = 'light',
}: {
  data: PublicPharmacySiteData;
  minimalBlue?: boolean;
  tone?: 'light' | 'dark' | 'warm';
}) {
  const { pharmacy } = data;
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';

  const cardClass = isDark
    ? 'rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 text-slate-200'
    : isWarm
      ? 'rounded-2xl border border-amber-900/15 bg-white p-6 sm:p-8 text-stone-800 shadow-2xs'
      : 'rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 text-slate-800 shadow-2xs';

  const headingText = isDark ? 'text-white' : isWarm ? 'text-amber-950' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : isWarm ? 'text-stone-500' : 'text-slate-600';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      <section className={`${cardClass} space-y-6`}>
        <div className="space-y-2 border-b border-slate-200/60 pb-5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
              isDark
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-[#EAF7EE] border-[#C9E9D3] text-[#0E7C42]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy &amp; Data Protection Policy
          </span>
          <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${headingText}`}>
            Privacy Policy — {pharmacy.name}
          </h1>
          <p className={`text-xs ${mutedText}`}>
            Effective Date: {new Date(data.generatedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
            {' · '}Operated at {formatFullAddress(pharmacy.address)}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed">
          <div className="space-y-1.5">
            <h2 className={`text-base font-bold ${headingText}`}>1. Purpose of This Website</h2>
            <p className={mutedText}>
              This official pharmacy portal of <strong>{pharmacy.name}</strong> provides public
              regulatory disclosures (drug licences, supervising registered pharmacist details, and
              weekly stock updates) alongside store hours and contact channels. No public visitor
              account registration, online shopping cart, or payment card collection occurs on
              this website.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className={`text-base font-bold ${headingText}`}>
              2. Information Collected via Contact Us &amp; Prescription Enquiries
            </h2>
            <p className={mutedText}>
              When you submit the Contact Us inquiry form, we collect your name, phone number,
              optional email address, enquiry subject, and message strictly so our pharmacy staff
              can respond regarding medicine availability, store timings, or prescription support.
              {(!minimalBlue || pharmacy.contact.whatsapp) && <> If you choose to message us on WhatsApp, your communication is governed by your
              WhatsApp chat with {pharmacy.name} ({pharmacy.contact.whatsapp}).</>}
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className={`text-base font-bold ${headingText}`}>
              3. How Inquiry Information Is Stored &amp; Accessed
            </h2>
            <p className={mutedText}>
              Contact inquiries submitted on this site are routed exclusively into{' '}
              <strong>{pharmacy.name}&apos;s</strong> authorized Pharmacy Client Panel and are never
              shared with other pharmacies, sold to third parties, or used for unsolicited
              marketing.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className={`text-base font-bold ${headingText}`}>
              4. Private Regulatory Documents vs. Public Disclosures
            </h2>
            <p className={mutedText}>
              Only mandated public details—such as firm name, premises address, drug licence
              numbers, validity dates, pharmacist registration numbers/photographs, and weekly
              stock availability—are shown publicly. Underlying scanned licence PDFs, internal
              financial invoices, and owner account credentials remain private.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className={`text-base font-bold ${headingText}`}>
              5. Privacy Questions &amp; Store Contact Officer
            </h2>
            <p className={mutedText}>
              To request correction or deletion of a submitted contact inquiry, reach{' '}
              {minimalBlue ? <>
                <strong>{pharmacy.name}</strong> through the Contact Us page
                {pharmacy.contact.phone && <> or call {pharmacy.contact.phone}</>}
                {pharmacy.contact.email && <> or email {pharmacy.contact.email}</>}.
              </> : <>
              <strong>{pharmacy.name}</strong> at{' '}
              <span className="font-semibold">{pharmacy.contact.phone}</span>
              {pharmacy.contact.email ? (
                <>
                  {' '}or <span className="font-semibold">{pharmacy.contact.email}</span>
                </>
              ) : null}{' '}
              or visit our licensed premises at {formatFullAddress(pharmacy.address)}.
              </>}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
