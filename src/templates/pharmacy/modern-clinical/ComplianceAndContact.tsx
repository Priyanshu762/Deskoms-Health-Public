import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  formatFullAddress,
  formatTelUrl,
  formatWhatsAppUrl,
} from '../../../components/shared.js';
import { PublicFooterPageLinks } from '../../../components/PublicPageChrome.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import {
  IdentityMedia,
  formatIstDate,
  formatPharmacyType,
  summarizeStoreTimings,
} from './helpers.js';

export function PharmacyInfoSection({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();

  const showLicence = Boolean(w.showLicence || upPharmacy);
  const showPharmacists = Boolean(w.showPharmacists || upPharmacy);

  const address =
    p.address.state && p.address.pincode
      ? formatFullAddress(p.address)
      : [p.address.street, p.address.landmark, p.address.city, p.address.state, p.address.pincode]
          .filter(Boolean)
          .join(', ');

  const aboutParagraphs = [
    ...new Set(
      [p.tagline, p.description, w.aboutText]
        .map((copy) => copy?.trim())
        .filter((copy): copy is string =>
          Boolean(copy) &&
          copy !== w.heroSubtitle?.trim() &&
          copy !== w.heroTitle?.trim() &&
          copy !== p.name.trim(),
        ),
    ),
  ];

  const regs = p.registrations;
  const registrationRows = [
    regs?.legalBusinessName ? { label: 'Registered Entity', value: regs.legalBusinessName } : null,
    regs?.gstNumber ? { label: 'GSTIN', value: regs.gstNumber } : null,
    regs?.fssaiNumber ? { label: 'FSSAI Reg.', value: regs.fssaiNumber } : null,
    regs?.shopEstablishmentNumber
      ? { label: 'Shop / Trade Reg.', value: regs.shopEstablishmentNumber }
      : null,
  ].filter((x): x is { label: string; value: string } => Boolean(x));

  return (
    <section
      id="pharmacy-info"
      className="mc-section mc-editorial-band"
      aria-labelledby="mc-info-heading"
    >
      <div className="mc-wrap">
        <div className="mc-section-head">
          <div>
            <h2 id="mc-info-heading" className="mc-section-title">
              Pharmacy information &amp; disclosures
            </h2>
            <p className="mc-section-sub">
              Published pharmacy identity, drug licence details, and appointed pharmacist records.
            </p>
          </div>
        </div>

        <div className="mc-editorial-grid">
          {/* Left column: Identity, Address, Drug Licences & Entity Registrations */}
          <div id="licence-details" className="space-y-5">
            <div className="mc-kv-card">
              <dl className="mc-kv-list">
                <div className="mc-kv-pair">
                  <dt>Pharmacy Name</dt>
                  <dd>{p.name || 'Not provided'}</dd>
                </div>
                <div className="mc-kv-pair">
                  <dt>Pharmacy Type</dt>
                  <dd>{formatPharmacyType(p.storeType, p.servesInPatients)}</dd>
                </div>
                <div className="mc-kv-pair">
                  <dt>Premises Address</dt>
                  <dd>{address || 'Not provided'}</dd>
                </div>
                {registrationRows.map((row) => (
                  <div key={row.label} className="mc-kv-pair">
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>

              {showLicence && (
                <div className="mt-5 pt-5 border-t border-[var(--mc-line)]">
                  {p.licences.length > 0 ? (
                    p.licences.map((lic, idx) => {
                      const issued = formatIstDate(lic.issueDate);
                      const validUntil = formatIstDate(lic.expiryDate);
                      return (
                        <dl key={`${lic.licenceNumber}-${idx}`} className="mc-kv-list mc-licence-block">
                          <div className="mc-kv-pair">
                            <dt>Drug Licence</dt>
                            <dd>{lic.licenceNumber || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Licence Holder</dt>
                            <dd>{lic.licenceHolderName || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Licence Type</dt>
                            <dd>{lic.licenceType || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Issuing Authority</dt>
                            <dd>{lic.issuingAuthority || 'Not provided'}</dd>
                          </div>
                          {issued && (
                            <div className="mc-kv-pair">
                              <dt>Issue Date</dt>
                              <dd>{issued}</dd>
                            </div>
                          )}
                          {validUntil && (
                            <div className="mc-kv-pair">
                              <dt>Valid Until</dt>
                              <dd>{validUntil}</dd>
                            </div>
                          )}
                          {lic.verificationStatus === 'VERIFIED' && (
                            <div className="mc-kv-pair">
                              <dt>Document Check</dt>
                              <dd>Verified on portal</dd>
                            </div>
                          )}
                        </dl>
                      );
                    })
                  ) : (
                    <p className="text-sm text-[var(--mc-muted)]">
                      Drug licence details have not been provided.
                    </p>
                  )}
                </div>
              )}
            </div>

            {aboutParagraphs.length > 0 && (
              <div className="mc-prose-block">
                <h3>About {p.name}</h3>
                {aboutParagraphs.map((para, idx) => (
                  <p key={idx} className={idx > 0 ? 'mt-2' : undefined}>
                    {para}
                  </p>
                ))}
              </div>
            )}

            {w.healthInfoText?.trim() && (
              <div className="mc-prose-block">
                <h3>Health Information &amp; Patient Guidance</h3>
                <p>{w.healthInfoText.trim()}</p>
              </div>
            )}

            <p className="text-xs text-[var(--mc-muted)]">
              Statutory disclosures above reflect records supplied by {p.name} for public transparency.
            </p>
          </div>

          {/* Right column: Registered Pharmacist(s) */}
          <div id="pharmacist-details">
            {showPharmacists ? (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[var(--mc-ink)]">
                  {p.pharmacists.length > 1
                    ? 'Registered Pharmacists'
                    : 'Registered Pharmacist'}
                </h3>

                {p.pharmacists.length > 0 ? (
                  <div className="mc-pharmacist-list">
                    {p.pharmacists.map((person, idx) => (
                      <div key={`${person.registrationNumber}-${idx}`} className="mc-pharmacist-card">
                        <div className="mc-pharmacist-head">
                          <IdentityMedia
                            variant="pharmacist"
                            src={person.photoUrl}
                            alt={person.photoUrl ? person.fullName : ''}
                            className="mc-portrait"
                          />
                          <div className="min-w-0">
                            <p className="text-base font-bold text-[var(--mc-ink)]">
                              {person.fullName || 'Name not provided'}
                            </p>
                            {person.qualification && (
                              <p className="text-sm text-[var(--mc-muted)]">
                                {person.qualification}
                              </p>
                            )}
                            {person.isPrimary && (
                              <p className="text-xs font-semibold text-[var(--mc-brand)] mt-0.5">
                                Primary Supervising Pharmacist
                              </p>
                            )}
                          </div>
                        </div>

                        <dl className="mc-kv-list">
                          <div className="mc-kv-pair">
                            <dt>Registration No.</dt>
                            <dd>{person.registrationNumber || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Council / Authority</dt>
                            <dd>{person.registrationAuthority || 'Not provided'}</dd>
                          </div>
                        </dl>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mc-kv-card">
                    <p className="text-sm text-[var(--mc-muted)]">
                      Registered pharmacist details have not been provided yet.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mc-kv-card space-y-2">
                <h3 className="text-base font-bold text-[var(--mc-ink)]">Store Overview</h3>
                <p className="text-sm text-[var(--mc-muted)]">
                  Reach {p.name} using the contact details below for medicine queries or store hours.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactAndQrSection({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { navigatePage } = usePublicPage();

  const { phone, whatsapp, email } = p.contact;
  const address =
    p.address.state && p.address.pincode
      ? formatFullAddress(p.address)
      : [p.address.street, p.address.landmark, p.address.city, p.address.state, p.address.pincode]
          .filter(Boolean)
          .join(', ');
  const canGetDirections = Boolean(p.address.street && p.address.city);
  const publicUrl = w.publicUrl;
  const canRenderQr = Boolean(publicUrl && new TextEncoder().encode(publicUrl).length <= 2000);

  return (
    <section id="contact" className="mc-section" aria-labelledby="mc-contact-heading">
      <div className="mc-wrap">
        <div className="mc-section-head">
          <div>
            <h2 id="mc-contact-heading" className="mc-section-title">
              Contact, location &amp; website QR
            </h2>
            <p className="mc-section-sub">
              Reach the pharmacy counter, check store hours, or open directions.
            </p>
          </div>
        </div>

        <div className="mc-contact-grid">
          {/* Card 1: Direct Contact & Inquiry */}
          <div className="mc-contact-card">
            <h3>Direct Contact</h3>
            <dl className="mc-kv-list">
              {phone && (
                <div className="mc-kv-pair">
                  <dt>Phone</dt>
                  <dd>
                    <a href={formatTelUrl(phone)} className="mc-link-accent inline-flex items-center gap-1.5">
                      <Phone size={14} aria-hidden="true" />
                      <span>{phone}</span>
                    </a>
                  </dd>
                </div>
              )}
              {whatsapp && (
                <div className="mc-kv-pair">
                  <dt>WhatsApp</dt>
                  <dd>
                    <a
                      href={formatWhatsAppUrl(whatsapp, p.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mc-link-accent inline-flex items-center gap-1.5"
                    >
                      <MessageCircle size={14} aria-hidden="true" />
                      <span>{whatsapp}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              )}
              {email && (
                <div className="mc-kv-pair">
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${email}`} className="mc-link-accent inline-flex items-center gap-1.5">
                      <Mail size={14} aria-hidden="true" />
                      <span>{email}</span>
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-2 mt-auto flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigatePage('contact')}
                className="mc-btn-secondary w-full"
              >
                Send an Online Enquiry
              </button>
            </div>
          </div>

          {/* Card 2: Location & Opening Hours */}
          <div className="mc-contact-card">
            <h3>Location &amp; Opening Hours</h3>
            <div className="text-sm text-[var(--mc-muted)]">
              <p className="font-semibold text-[var(--mc-ink)]">{address || 'Address not provided'}</p>
              {canGetDirections && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-inline-link mt-2"
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>Get directions</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            {p.timings.length > 0 ? (
              <dl className="mc-timings-list pt-2 border-t border-[var(--mc-line)]">
                {p.timings.map((t) => (
                  <div key={t.day} className="mc-timings-row">
                    <dt className="font-semibold text-[var(--mc-ink)]">{t.day}</dt>
                    <dd className="text-[var(--mc-muted)] tabular-nums">
                      {!t.isOpen
                        ? 'Closed'
                        : t.openTime && t.closeTime
                          ? `${t.openTime} – ${t.closeTime}`
                          : 'Hours not provided'}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-[var(--mc-muted)] pt-2 border-t border-[var(--mc-line)]">
                Store opening hours have not been provided.
              </p>
            )}

            {w.showHomeDelivery && p.homeDeliveryAvailable && (
              <div className="rounded-lg bg-[var(--mc-sage-soft)] border border-[var(--mc-line)] px-3 py-2 text-xs text-[var(--mc-ink)]">
                <strong>Home Delivery Available</strong>
                {p.homeDeliveryNote ? ` — ${p.homeDeliveryNote}` : ''}
              </div>
            )}
          </div>

          {/* Card 3: Website URL & QR */}
          <div className="mc-contact-card">
            <h3>Website Link &amp; QR</h3>
            {publicUrl ? (
              <div className="mc-qr-box">
                {canRenderQr && (
                  <div className="mc-qr-frame">
                    <QRCodeSVG
                      value={publicUrl}
                      size={92}
                      level="M"
                      marginSize={2}
                      title={`Website QR code for ${p.name}`}
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--mc-muted)]">
                    Published Website
                  </p>
                  <a href={publicUrl} className="mc-link-accent block text-sm break-all">
                    {publicUrl}
                  </a>
                  <p className="text-xs text-[var(--mc-muted)]">
                    Scan to open this pharmacy&apos;s public website on a mobile phone.
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--mc-muted)]">
                Published website link will appear here once active.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterSection({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { currentPage, navigatePage, upPharmacy } = usePublicPage();

  const address =
    p.address.state && p.address.pincode
      ? formatFullAddress(p.address)
      : [p.address.street, p.address.landmark, p.address.city, p.address.state, p.address.pincode]
          .filter(Boolean)
          .join(', ');
  const showDirectory = Boolean(w.showMedicines || upPharmacy);
  const hoursSummary = summarizeStoreTimings(p.timings);

  const goSection = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (currentPage !== 'home') {
      event.preventDefault();
      navigatePage('home', sectionId);
    }
  };

  return (
    <footer className="mc-footer">
      <div className="mc-wrap">
        <div className="mc-footer-grid">
          <div className="space-y-1.5">
            <h3>{p.name || 'Pharmacy'}</h3>
            <p>{formatPharmacyType(p.storeType, p.servesInPatients)}</p>
            {address && <p>{address}</p>}
            {hoursSummary && <p>Hours: {hoursSummary}</p>}
          </div>

          <div>
            <h3>Sections</h3>
            <nav aria-label="Footer sections" className="mc-footer-links">
              {showDirectory && (
                <a href="#medicines" onClick={(e) => goSection(e, 'medicines')}>
                  Medicine Availability
                </a>
              )}
              <a href="#pharmacy-info" onClick={(e) => goSection(e, 'pharmacy-info')}>
                Pharmacy Information
              </a>
              <a href="#contact" onClick={(e) => goSection(e, 'contact')}>
                Contact &amp; Website QR
              </a>
            </nav>
          </div>

          <div>
            <h3>Contact &amp; Disclosures</h3>
            <div className="mc-footer-links">
              {p.contact.phone && (
                <a href={formatTelUrl(p.contact.phone)}>{p.contact.phone}</a>
              )}
              {p.contact.email && (
                <a href={`mailto:${p.contact.email}`}>{p.contact.email}</a>
              )}
              {w.publicUrl && (
                <a href={w.publicUrl} className="break-all">
                  {w.publicUrl}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mc-footer-bottom">
          <span>
            {p.name || 'Pharmacy'} · Powered by deskoms.com
          </span>
          <PublicFooterPageLinks dark />
        </div>
      </div>
    </footer>
  );
}
