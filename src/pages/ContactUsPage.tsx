import * as React from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { createContactInquirySchema } from '../shared/validators.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import {
  formatFullAddress,
  formatTelUrl,
  formatTimingRange,
  formatWhatsAppUrl,
  StoreQrBlock,
} from '../components/shared.js';
import { submitPharmacyContactInquiry } from '../services/pharmacy-data.js';
import { usePublicPage } from '../engine/PublicRouterContext.js';

const SUBJECT_SUGGESTIONS = [
  'Medicine Availability Enquiry',
  'Home Delivery Request',
  'Prescription Assistance',
  'Store Hours / Location',
  'General Feedback',
];

export function ContactInquiryFormCard({
  data,
  tone = 'light',
}: {
  data: PublicPharmacySiteData;
  tone?: 'light' | 'dark' | 'warm';
}) {
  const { pharmacy, website } = data;
  const { isPreviewMode } = usePublicPage();
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';

  const [visitorName, setVisitorName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [subject, setSubject] = React.useState(SUBJECT_SUGGESTIONS[0]);
  const [message, setMessage] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = React.useState<{ id: string; createdAt: string } | null>(
    null,
  );

  const cardClass = isDark
    ? 'rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 text-slate-200'
    : isWarm
      ? 'rounded-2xl border border-amber-900/15 bg-white p-5 sm:p-6 text-stone-800 shadow-2xs'
      : 'rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 text-slate-800 shadow-2xs';

  const inputClass = isDark
    ? 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40'
    : 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#0E7C42]';

  const headingText = isDark ? 'text-white' : isWarm ? 'text-amber-950' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : isWarm ? 'text-stone-500' : 'text-slate-600';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});
    if (isPreviewMode) {
      setSubmitError('Inquiry submission is disabled in Preview Mode.');
      return;
    }

    const parsed = createContactInquirySchema.safeParse({
      visitorName,
      phone,
      email,
      subject,
      message,
    });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitPharmacyContactInquiry(parsed.data, data);
      setSubmittedRecord(result);
      setVisitorName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to send inquiry right now. Please call or WhatsApp the store directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`${cardClass} space-y-5`}>
      <div className="space-y-1">
        <h2 className={`text-xl font-bold ${headingText}`}>Send Us an Inquiry</h2>
        <p className={`text-xs sm:text-sm ${mutedText}`}>
          Messages submitted here go directly to {pharmacy.name}&apos;s Pharmacy Client Panel for
          quick follow-up.
        </p>
      </div>

      {isPreviewMode ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Preview Mode: Live inquiry submission activates once this website is published and mapped
          in Super Admin.
        </div>
      ) : null}

      {submittedRecord ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3"
        >
          <CheckCircle2 className="h-10 w-10 text-[#16A34A] mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Inquiry Sent to {pharmacy.name}</h3>
            <p className="text-xs text-slate-600">
              Reference ID: <span className="font-mono font-semibold">{submittedRecord.id}</span>.
              Our pharmacy team will reach back on your phone number shortly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedRecord(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-white px-4 py-2 text-xs font-semibold text-[#0E7C42] hover:bg-emerald-50 cursor-pointer"
          >
            Send Another Inquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {submitError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {submitError}
            </div>
          ) : null}

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="inq-name" className="block text-xs font-semibold">
                Your Name <span className="text-red-500">*</span>
              </label>
              <input
                id="inq-name"
                type="text"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Saurabh Tiwari"
                className={inputClass}
              />
              {fieldErrors.visitorName ? (
                <p className="text-[11px] text-red-600">{fieldErrors.visitorName}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inq-phone" className="block text-xs font-semibold">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                id="inq-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98390 12345"
                className={inputClass}
              />
              {fieldErrors.phone ? (
                <p className="text-[11px] text-red-600">{fieldErrors.phone}</p>
              ) : null}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="inq-email" className="block text-xs font-semibold">
                Email <span className={`font-normal ${mutedText}`}>(Optional)</span>
              </label>
              <input
                id="inq-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
              {fieldErrors.email ? (
                <p className="text-[11px] text-red-600">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inq-subject" className="block text-xs font-semibold">
                Enquiry Topic
              </label>
              <select
                id="inq-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={inputClass}
              >
                {SUBJECT_SUGGESTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="inq-message" className="block text-xs font-semibold">
              Message / Medicine Details <span className="text-red-500">*</span>
            </label>
            <textarea
              id="inq-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about medicine availability, home delivery area, or store timing..."
              className={inputClass}
            />
            {fieldErrors.message ? (
              <p className="text-[11px] text-red-600">{fieldErrors.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting || isPreviewMode}
            style={{ backgroundColor: website.primaryColor }}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="h-4 w-4" />
            {isPreviewMode
              ? 'Disabled in Preview Mode'
              : submitting
                ? 'Sending Inquiry...'
                : 'Submit Inquiry'}
          </button>
        </form>
      )}
    </div>
  );
}

export function ContactUsPage({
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

  const cardClass = isDark
    ? 'rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 text-slate-200'
    : isWarm
      ? 'rounded-2xl border border-amber-900/15 bg-white p-5 sm:p-6 text-stone-800 shadow-2xs'
      : 'rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 text-slate-800 shadow-2xs';

  const headingText = isDark ? 'text-white' : isWarm ? 'text-amber-950' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : isWarm ? 'text-stone-500' : 'text-slate-600';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-6">
      <div className={minimalBlue ? "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" : "grid lg:grid-cols-12 gap-6 items-start"}>
        {/* Left: Store Contact Details, Hours & QR */}
        <div className="lg:col-span-5 space-y-5">
          <div className={`${cardClass} space-y-4`}>
            <div>
              <h1 className={`text-2xl font-extrabold tracking-tight ${headingText}`}>
                Contact {pharmacy.name}
              </h1>
              <p className={`text-xs sm:text-sm ${mutedText} mt-1`}>
                {minimalBlue ? 'Contact the pharmacy or send an enquiry below.'
                  : 'Visit our licensed pharmacy premises, call directly, or send an online enquiry to our pharmacy desk.'}
              </p>
            </div>

            <div className="space-y-3 text-sm pt-1">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#16A34A] shrink-0 mt-1" />
                <div>
                  <p className={`font-semibold text-xs uppercase tracking-wider ${mutedText}`}>
                    {minimalBlue ? 'Pharmacy address' : 'Licensed Premises Address'}
                  </p>
                  <p className="mt-0.5">{formatFullAddress(pharmacy.address)}</p>
                </div>
              </div>

              {(!minimalBlue || pharmacy.contact.phone) && <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-1" />
                <div>
                  <p className={`font-semibold text-xs uppercase tracking-wider ${mutedText}`}>
                    Phone
                  </p>
                  <a
                    href={formatTelUrl(pharmacy.contact.phone)}
                    className="font-semibold hover:underline"
                  >
                    {pharmacy.contact.phone}
                  </a>
                </div>
              </div>}

              {pharmacy.contact.email ? (
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#6D28D9] shrink-0 mt-1" />
                  <div>
                    <p className={`font-semibold text-xs uppercase tracking-wider ${mutedText}`}>
                      Email
                    </p>
                    <a href={`mailto:${pharmacy.contact.email}`} className="hover:underline">
                      {pharmacy.contact.email}
                    </a>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {(!minimalBlue || pharmacy.contact.phone) && <a
                href={formatTelUrl(pharmacy.contact.phone)}
                style={{ backgroundColor: website.primaryColor }}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-90"
              >
                <Phone className="h-3.5 w-3.5" />
                Call Store
              </a>}
              {(!minimalBlue || pharmacy.contact.whatsapp) && <a
                href={formatWhatsAppUrl(pharmacy.contact.whatsapp, pharmacy.name)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] px-4 py-2 text-xs font-semibold text-white shadow-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Store
              </a>}
            </div>
          </div>

          <div className={`${cardClass} space-y-3`}>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#16A34A]" />
              <h2 className={`text-sm font-bold ${headingText}`}>Opening Hours</h2>
            </div>
            <div className="space-y-1.5 text-xs">
              {pharmacy.timings.map((t) => (
                <div
                  key={t.day}
                  className="flex justify-between py-1 border-b border-slate-200/60 last:border-0"
                >
                  <span className="font-medium">{t.day}</span>
                  <span className={mutedText}>{formatTimingRange(t)}</span>
                </div>
              ))}
            </div>
          </div>

          {(!minimalBlue || (website.publicUrl && new TextEncoder().encode(website.publicUrl).length <= 2000)) && (
            <StoreQrBlock url={website.publicUrl} pharmacyName={pharmacy.name} dark={isDark} />
          )}
        </div>

        {/* Right: Contact Us Inquiry Form -> Routes to Pharmacy Owner Client Panel */}
        <div className="lg:col-span-7">
          <ContactInquiryFormCard data={data} tone={tone} />
        </div>
      </div>
    </div>
  );
}
