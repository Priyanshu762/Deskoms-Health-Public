import { useState, type ReactNode } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowUpRight, MapPin, Plus, UserRound } from 'lucide-react';
import { formatFullAddress, formatTelUrl, formatWhatsAppUrl, StoreRegistrationsBlock } from '../../../components/shared.js';
import type { TemplateProps } from '../../../types/index.js';

type Profile = TemplateProps['data']['pharmacy'];

function brand(value: string, fallback: string) {
  if (!/^#[0-9a-f]{6}$/i.test(value)) return fallback;
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  // Keep normal text legible on white and the pale hero background.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b <= 0.14 ? value : fallback;
}

function webUrl(value?: string) {
  if (!value || !/^https?:\/\//i.test(value) || /[\s\\<>]/.test(value)) return;
  try {
    const url = new URL(value);
    if (!url.username && !url.password) return value;
  } catch { return; }
}

function publicPhone(value?: string) {
  return value && /^\+?[\d -]+$/.test(value) && /^\d{10,15}$/.test(value.replace(/\D/g, '')) ? value : undefined;
}

function publicImage(src?: string) {
  if (!src || /\/(private|documents|authenticated)\//i.test(src)) return;
  if (/^\/images\/[\w.-]+$/i.test(src)) return src;
  if (/^\/uploads\/public\/[\w.-]+\.(png|jpe?g|webp)$/i.test(src)) {
    const api = import.meta.env.VITE_HOSTING_MODE === 'legacy' ? webUrl(import.meta.env.VITE_API_URL) : undefined;
    return api ? new URL(src, api).href : src;
  }
  return webUrl(src);
}

// Limit generated links and image requests to usable public values, including incomplete previews.
export function displayData(data: TemplateProps['data']): TemplateProps['data'] {
  const { pharmacy: p, website: w } = data;
  const email = p.contact.email?.trim();
  const review = p.stockConfirmation;
  const invalidDate = review?.lastConfirmedAt && !Number.isFinite(Date.parse(review.lastConfirmedAt));
  const defaults = ['Trusted pharmacy in ', 'Trusted pharmacy serving '].map(text => (text + p.address.city).trim());
  const whatsapp = publicPhone(p.contact.whatsapp)?.replace(/[^0-9]/g, '');
  return {
    ...data,
    website: {
      ...w, publicUrl: webUrl(w.publicUrl) ?? '', primaryColor: brand(w.primaryColor, '#1D4ED8'),
      heroSubtitle: defaults.includes(w.heroSubtitle?.trim() ?? '') ? '' : w.heroSubtitle,
    },
    pharmacy: {
      ...p, logoUrl: publicImage(p.logoUrl),
      stockConfirmation: invalidDate ? { ...review, lastConfirmedAt: undefined } : review,
      pharmacists: p.pharmacists.map(person => ({ ...person, photoUrl: publicImage(person.photoUrl) })),
      contact: {
        phone: publicPhone(p.contact.phone) ?? '',
        whatsapp: whatsapp?.length === 10 ? '91' + whatsapp : whatsapp ?? '',
        email: email && /^[^\s?&#@]+@[^\s?&#@]+\.[^\s?&#@]+$/.test(email) ? email : undefined,
      },
    },
  };
}

export function IdentityImage({ src, alt, logo = false }: { src?: string; alt: string; logo?: boolean }) {
  const [failed, setFailed] = useState<string>();
  const className = logo ? 'mb-logo' : 'mb-portrait';
  if (src && src !== failed) {
    return <img src={src} className={className} alt={alt} onError={() => setFailed(src)} />;
  }
  return <span className={className} aria-hidden>{logo ? <Plus size={26} strokeWidth={3} /> : <UserRound size={24} />}</span>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mb-field"><dt>{label}</dt><dd>{children || 'Not provided'}</dd></div>;
}

function date(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return;
  return new Date(value).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium' });
}

function Licence({ licence: l }: { licence: Profile['licences'][number] }) {
  return <dl className="mb-pair">
    <Field label="Drug licence">{l.licenceNumber}</Field>
    <Field label="Licence holder">{l.licenceHolderName}</Field>
    <Field label="Licence type">{l.licenceType}</Field>
    <Field label="Issuing authority">{l.issuingAuthority}</Field>
    {l.issueDate && <Field label="Issued">{date(l.issueDate)}</Field>}
    {l.expiryDate && <Field label="Valid until">{date(l.expiryDate)}</Field>}
    {l.verificationStatus === 'VERIFIED' && <Field label="Licence review">Verified</Field>}
  </dl>;
}

function Pharmacist({ person }: { person: Profile['pharmacists'][number] }) {
  return <div className="mb-person">
    <div className="mb-person-title">
      <IdentityImage src={person.photoUrl} alt={person.fullName} />
      <div>
        <strong>{person.fullName || 'Name not provided'}</strong>
        {person.qualification && <p>{person.qualification}</p>}
        {person.isPrimary && <p>Primary pharmacist</p>}
      </div>
    </div>
    <dl>
      <Field label="Registration number">{person.registrationNumber}</Field>
      <Field label="Registration authority">{person.registrationAuthority}</Field>
    </dl>
  </div>;
}

export function Details({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { phone, whatsapp, email } = p.contact;
  const address = p.address.state && p.address.pincode ? formatFullAddress(p.address)
    : [p.address.street, p.address.landmark, p.address.city, p.address.state, p.address.pincode].filter(Boolean).join(', ');
  const url = w.publicUrl;
  const about = [...new Set([p.tagline, p.description, w.aboutText].filter(copy => copy && copy !== w.heroSubtitle && copy !== w.heroTitle))];
  return <div className="mb-wrap mb-details">
    <div className="mb-grid" data-team={w.showPharmacists}>
      <section id="licence">
        <h2>Pharmacy information</h2>
        {w.showLicence && (p.licences.length ? p.licences.map((l, i) => <Licence key={i} licence={l} />)
          : <p>Licence details not provided.</p>)}
        <dl><Field label="Registered address">{address}</Field></dl>
        {p.timings.length > 0 && <>
          <h3>Opening hours</h3>
          <dl className="mb-times">{p.timings.map((time, i) => <div key={i}>
            <dt>{time.day}</dt><dd>{!time.isOpen ? 'Closed' : time.openTime && time.closeTime
              ? time.openTime + ' – ' + time.closeTime : 'Hours not provided'}</dd>
          </div>)}</dl>
        </>}
        <StoreRegistrationsBlock registrations={p.registrations} />
      </section>
      {w.showPharmacists && <section id="pharmacists">
        <h2>{p.pharmacists.length > 1 ? 'Registered pharmacists' : 'Registered pharmacist'}</h2>
        {p.pharmacists.length ? p.pharmacists.map((person, i) => <Pharmacist key={i} person={person} />)
          : <p>Pharmacist details not provided.</p>}
      </section>}
      <section id="contact">
        <h2>Contact &amp; website</h2>
        <dl>
          {phone && <Field label="Phone"><a href={formatTelUrl(phone)}>{phone}</a></Field>}
          {whatsapp && <Field label="WhatsApp"><a href={formatWhatsAppUrl(whatsapp, p.name)}
            target="_blank" rel="noopener noreferrer">{whatsapp} <ArrowUpRight size={14} /></a></Field>}
          {email && <Field label="Email"><a href={'mailto:' + email}>{email}</a></Field>}
        </dl>
        {p.address.street && p.address.city && <a className="mb-directions" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)}
          target="_blank" rel="noopener noreferrer"><MapPin size={16} /> Get directions</a>}
        {url && <div className="mb-qr">
          {new TextEncoder().encode(url).length <= 2000 && <QRCodeSVG value={url} size={88} level="M" marginSize={4} title={'Website QR for ' + p.name} />}
          <div><h3>Website</h3><a href={url}>{url}</a></div>
        </div>}
        {w.showHomeDelivery && p.homeDeliveryAvailable && <div className="mb-delivery">
          <h3>Home delivery available</h3>{p.homeDeliveryNote && <p>{p.homeDeliveryNote}</p>}
        </div>}
      </section>
    </div>
    {(about.length > 0 || w.healthInfoText) && <div className="mb-notes">
      {about.length > 0 && <section><h2>About the pharmacy</h2>{about.map((copy, i) => <p key={i}>{copy}</p>)}</section>}
      {w.healthInfoText && <section><h2>Health information</h2><p>{w.healthInfoText}</p></section>}
    </div>}
  </div>;
}
