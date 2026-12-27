import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Building2,
  ClipboardCheck,
  Clock,
  FileBadge2,
  HeartPulse,
  Leaf,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  formatTelUrl,
  formatTimingRange,
  formatWhatsAppUrl,
  getRegistrationItems,
  licenceVerificationLabel,
  stockConfirmationLabel,
} from '../../../components/shared.js';
import { ContactInquiryFormCard } from '../../../pages/ContactUsPage.js';
import { PrivacyPolicyPage } from '../../../pages/PrivacyPolicyPage.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import { InnerPageHero, PageLink } from './Layout.js';
import {
  IdentityMedia,
  formatAddressText,
  formatIstDate,
  formatPharmacyType,
  getStoreOpenStatus,
  safeStockGuidance,
} from './helpers.js';

function WebsiteQrBlock({
  url,
  pharmacyName,
  isPreviewMode,
}: {
  url: string;
  pharmacyName: string;
  isPreviewMode: boolean;
}) {
  if (isPreviewMode) {
    return (
      <div className="mc-qr-placeholder">
        <span>Preview mode — live QR activates once published.</span>
      </div>
    );
  }
  if (!url) {
    return (
      <p className="mc-muted-copy">
        Published website link and QR will appear here once the domain is active.
      </p>
    );
  }
  const canRenderQr = new TextEncoder().encode(url).length <= 2000;
  return (
    <div className="mc-qr-box">
      {canRenderQr && (
        <div className="mc-qr-frame">
          <QRCodeSVG
            value={url}
            size={88}
            level="M"
            marginSize={2}
            title={`Website QR code for ${pharmacyName}`}
          />
        </div>
      )}
      <div className="mc-qr-meta">
        <span className="mc-eyebrow">Published Website</span>
        <a href={url} className="mc-editorial-link break-all">
          <span>{url}</span>
        </a>
        <small>Scan to open this pharmacy&apos;s public website on mobile.</small>
      </div>
    </div>
  );
}

export function AboutPage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();
  const address = formatAddressText(p.address);
  const registrations = getRegistrationItems(p.registrations);
  const canGetDirections = Boolean(p.address.street && p.address.city);
  const paragraphs = [
    ...new Set(
      [p.tagline, p.description, w.aboutText]
        .map((c) => c?.trim())
        .filter((c): c is string => Boolean(c) && c !== p.name.trim()),
    ),
  ];

  return (
    <>
      <InnerPageHero
        pageLabel="About"
        title={`About ${p.name || 'the pharmacy'}`}
        subtitle={formatPharmacyType(p.storeType, p.servesInPatients)}
      />

      <section className="mc-section">
        <div className="mc-wrap mc-inner-grid">
          <article className="mc-card mc-prose">
            <span className="mc-card-badge">
              <Building2 size={14} aria-hidden="true" /> Pharmacy Story
            </span>
            <h2>{p.name || 'Pharmacy'}</h2>
            {paragraphs.length > 0 ? (
              paragraphs.map((text, idx) => <p key={idx}>{text}</p>)
            ) : (
              <p>
                {p.name || 'This pharmacy'} is a{' '}
                {formatPharmacyType(p.storeType, p.servesInPatients).toLowerCase()}
                {p.address.city ? ` located in ${p.address.city}` : ''}.
              </p>
            )}
            <div className="mc-card-actions">
              {(w.showPharmacists || upPharmacy) && (
                <PageLink page="pharmacists" className="mc-btn-outline-sm">
                  <span>Meet our pharmacists</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </PageLink>
              )}
              <PageLink page="compliance" className="mc-editorial-link">
                <span>{upPharmacy ? 'Compliance & licences' : 'Pharmacy disclosures'}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </PageLink>
            </div>
          </article>

          <aside className="mc-card">
            <span className="mc-card-badge">
              <MapPin size={14} aria-hidden="true" /> Business Identity
            </span>
            <dl className="mc-kv-list">
              <div className="mc-kv-pair">
                <dt>Pharmacy type</dt>
                <dd>{formatPharmacyType(p.storeType, p.servesInPatients)}</dd>
              </div>
              <div className="mc-kv-pair">
                <dt>Premises address</dt>
                <dd>{address || 'Not provided'}</dd>
              </div>
              {registrations.map((row) => (
                <div key={row.label} className="mc-kv-pair">
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            {canGetDirections && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mc-editorial-link mt-4"
              >
                <MapPin size={14} aria-hidden="true" />
                <span>Get directions</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

export function ServicesPage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const showDelivery = Boolean(w.showHomeDelivery && p.homeDeliveryAvailable);
  const guidance = safeStockGuidance(w.healthInfoText);

  const services = [
    ...(showDelivery
      ? [
          {
            title: 'Home Delivery',
            desc: p.homeDeliveryNote || 'Local home delivery is available. Call or message to confirm area coverage.',
            icon: Bike,
          },
        ]
      : []),
    {
      title: 'Prescription Enquiries',
      desc: 'Contact our counter before visiting to check whether your prescribed medicines are currently available.',
      icon: ClipboardCheck,
    },
    {
      title: 'Dispensing Guidance',
      desc: 'Speak with our dispensing pharmacist about dosage instructions, storage labels, and pack details.',
      icon: Stethoscope,
    },
    {
      title: 'Everyday Medicines & Wellness',
      desc: 'Browse published OTC, nutrition, and chronic-care medicine availability in our directory.',
      icon: Pill,
    },
  ];

  return (
    <>
      <InnerPageHero
        pageLabel="Services"
        title="Pharmacy services & guidance"
        subtitle="Practical dispensing support and verified service availability from our pharmacy team."
      />

      <section className="mc-section">
        <div className="mc-wrap space-y-8">
          <div className="mc-service-cards-grid">
            {services.map((srv) => {
              const Icon = srv.icon;
              return (
                <article key={srv.title} className="mc-card">
                  <span className="mc-service-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h2 className="mc-card-title">{srv.title}</h2>
                  <p className="mc-muted-copy">{srv.desc}</p>
                </article>
              );
            })}
          </div>

          <div className="mc-help-strip">
            <div className="mc-help-copy">
              <span className="mc-help-icon" aria-hidden="true">
                <HeartPulse size={20} />
              </span>
              <div>
                <h2>Have a prescription enquiry?</h2>
                <p>Reach out by phone, WhatsApp, or online enquiry to confirm stock and pickup timing.</p>
              </div>
            </div>
            <div className="mc-help-actions">
              {p.contact.phone && (
                <a href={formatTelUrl(p.contact.phone)} className="mc-btn-plum">
                  <Phone size={15} aria-hidden="true" />
                  <span>Call pharmacy</span>
                </a>
              )}
              {p.contact.whatsapp && (
                <a
                  href={formatWhatsAppUrl(p.contact.whatsapp, p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-btn-wa"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
              <PageLink page="contact" className="mc-btn-outline-sm">
                <span>Send enquiry</span>
              </PageLink>
            </div>
          </div>

          <section id="patient-guidance" className="mc-card">
            <span className="mc-card-badge">
              <Leaf size={14} aria-hidden="true" /> Patient Guidance &amp; Health Advisory
            </span>
            <h2 className="mc-card-title">Safe medicine practices</h2>
            <div className="mc-guidance-grid">
              {guidance.map((tip) => (
                <div key={tip.title} className="mc-guidance-item">
                  <strong>{tip.title}</strong>
                  <p>{tip.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </>
  );
}

export function PharmacistsPage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();
  const visible = Boolean(w.showPharmacists || upPharmacy);

  return (
    <>
      <InnerPageHero
        pageLabel="Pharmacists"
        title={p.pharmacists.length > 1 ? 'Registered pharmacists' : 'Registered pharmacist'}
        subtitle="Published qualification, registration number and council records supplied by the pharmacy."
      />

      <section className="mc-section">
        <div className="mc-wrap">
          {!visible ? (
            <div className="mc-empty-box">
              Pharmacist records are not published on this website. Contact {p.name} directly for details.
            </div>
          ) : p.pharmacists.length > 0 ? (
            <div className="mc-pharmacists-grid">
              {p.pharmacists.map((person, idx) => (
                <article
                  key={`${person.registrationNumber}-${idx}`}
                  className="mc-card mc-pharmacist-full"
                >
                  <div className="mc-ph-media">
                    <IdentityMedia
                      variant="pharmacist"
                      src={person.photoUrl}
                      alt={person.photoUrl ? person.fullName : ''}
                      className="mc-portrait mc-portrait-lg"
                    />
                    {!person.photoUrl && (
                      <small className="mc-photo-note">Photo not provided</small>
                    )}
                  </div>
                  <div className="mc-ph-info">
                    <div className="mc-ph-title-row">
                      <h2>{person.fullName || 'Name not provided'}</h2>
                      {person.isPrimary && (
                        <span className="mc-primary-badge">Primary pharmacist</span>
                      )}
                    </div>
                    <dl className="mc-kv-list">
                      <div className="mc-kv-pair">
                        <dt>Qualification</dt>
                        <dd>{person.qualification || 'Not provided'}</dd>
                      </div>
                      <div className="mc-kv-pair">
                        <dt>Registration no.</dt>
                        <dd>{person.registrationNumber || 'Not provided'}</dd>
                      </div>
                      <div className="mc-kv-pair">
                        <dt>Registering authority</dt>
                        <dd>{person.registrationAuthority || 'Not provided'}</dd>
                      </div>
                      <div className="mc-kv-pair">
                        <dt>Role</dt>
                        <dd>{person.isPrimary ? 'Primary pharmacist' : 'Registered pharmacist'}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mc-empty-box">
              Registered pharmacist details have not been provided yet.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function CompliancePage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { isPreviewMode, upPharmacy } = usePublicPage();

  const showLicence = Boolean(w.showLicence || upPharmacy);
  const showPharmacists = Boolean(w.showPharmacists || upPharmacy);
  const address = formatAddressText(p.address);
  const registrations = getRegistrationItems(p.registrations);
  const primaryPharmacist = p.pharmacists.find((ph) => ph.isPrimary) ?? p.pharmacists[0];
  const review = p.stockConfirmation;
  const confirmedDate = formatIstDate(review?.lastConfirmedAt);
  const nextDueDate = formatIstDate(review?.nextDueAt);

  return (
    <>
      <InnerPageHero
        pageLabel={upPharmacy ? 'Compliance' : 'Disclosures'}
        title={
          upPharmacy
            ? 'Pharmacy transparency & compliance'
            : 'Pharmacy disclosures & registrations'
        }
        subtitle="Published pharmacy details, drug licences and registered pharmacist information."
      />

      <section className="mc-section">
        <div className="mc-wrap mc-compliance-stack">
          <div className="mc-compliance-top-grid">
            {/* Left: Identity & All Drug Licences */}
            <article className="mc-card">
              <span className="mc-card-badge">
                <FileBadge2 size={14} aria-hidden="true" /> Pharmacy Identity &amp; Licence
              </span>
              <h2 className="mc-compliance-store">{p.name || 'Pharmacy'}</h2>
              <dl className="mc-kv-list">
                {p.registrations?.legalBusinessName && (
                  <div className="mc-kv-pair">
                    <dt>Legal business</dt>
                    <dd>{p.registrations.legalBusinessName}</dd>
                  </div>
                )}
                <div className="mc-kv-pair">
                  <dt>Pharmacy type</dt>
                  <dd>{formatPharmacyType(p.storeType, p.servesInPatients)}</dd>
                </div>
                <div className="mc-kv-pair">
                  <dt>Address</dt>
                  <dd>{address || 'Not provided'}</dd>
                </div>
              </dl>

              {showLicence && (
                <div className="mc-licences-stack">
                  {p.licences.length > 0 ? (
                    p.licences.map((lic, idx) => {
                      const issued = formatIstDate(lic.issueDate);
                      const validUntil = formatIstDate(lic.expiryDate);
                      return (
                        <dl key={`${lic.licenceNumber}-${idx}`} className="mc-kv-list mc-licence-item">
                          <div className="mc-kv-pair">
                            <dt>Drug licence no.</dt>
                            <dd>{lic.licenceNumber || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Licence type</dt>
                            <dd>{lic.licenceType || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Licence holder</dt>
                            <dd>{lic.licenceHolderName || 'Not provided'}</dd>
                          </div>
                          <div className="mc-kv-pair">
                            <dt>Issuing authority</dt>
                            <dd>{lic.issuingAuthority || 'Not provided'}</dd>
                          </div>
                          {issued && (
                            <div className="mc-kv-pair">
                              <dt>Issue date</dt>
                              <dd>{issued}</dd>
                            </div>
                          )}
                          {validUntil && (
                            <div className="mc-kv-pair">
                              <dt>Valid until</dt>
                              <dd>{validUntil}</dd>
                            </div>
                          )}
                          <div className="mc-kv-pair">
                            <dt>Verification status</dt>
                            <dd>{licenceVerificationLabel(lic.verificationStatus)}</dd>
                          </div>
                        </dl>
                      );
                    })
                  ) : (
                    <p className="mc-muted-copy">Drug licence details have not been provided.</p>
                  )}
                </div>
              )}
            </article>

            {/* Right: Registered Pharmacist Summary */}
            <article className="mc-card">
              <span className="mc-card-badge">
                <UserCheck size={14} aria-hidden="true" /> Registered Pharmacist
              </span>
              {!showPharmacists ? (
                <p className="mc-muted-copy">
                  Pharmacist records are not displayed on this website.
                </p>
              ) : primaryPharmacist ? (
                <>
                  <div className="mc-compliance-ph">
                    <div className="mc-ph-media">
                      <IdentityMedia
                        variant="pharmacist"
                        src={primaryPharmacist.photoUrl}
                        alt={primaryPharmacist.photoUrl ? primaryPharmacist.fullName : ''}
                        className="mc-portrait mc-portrait-lg"
                      />
                      {!primaryPharmacist.photoUrl && (
                        <small className="mc-photo-note">Photo not provided</small>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="mc-compliance-store">
                        {primaryPharmacist.fullName || 'Name not provided'}
                      </h2>
                      <dl className="mc-kv-list">
                        <div className="mc-kv-pair">
                          <dt>Qualification</dt>
                          <dd>{primaryPharmacist.qualification || 'Not provided'}</dd>
                        </div>
                        <div className="mc-kv-pair">
                          <dt>Registration no.</dt>
                          <dd>{primaryPharmacist.registrationNumber || 'Not provided'}</dd>
                        </div>
                        <div className="mc-kv-pair">
                          <dt>Registering authority</dt>
                          <dd>{primaryPharmacist.registrationAuthority || 'Not provided'}</dd>
                        </div>
                        <div className="mc-kv-pair">
                          <dt>Role</dt>
                          <dd>
                            {primaryPharmacist.isPrimary
                              ? 'Primary pharmacist'
                              : 'Registered pharmacist'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  {p.pharmacists.length > 1 && (
                    <div className="mt-4 pt-3 border-t border-[var(--mc-line)]">
                      <PageLink page="pharmacists" className="mc-editorial-link">
                        <span>View all {p.pharmacists.length} registered pharmacists</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </PageLink>
                    </div>
                  )}
                </>
              ) : (
                <p className="mc-muted-copy">
                  Registered pharmacist details have not been provided yet.
                </p>
              )}
            </article>
          </div>

          {/* Middle Registration Ribbon */}
          {registrations.length > 0 && (
            <div className="mc-reg-ribbon">
              {registrations.map((reg) => (
                <div key={reg.label} className="mc-reg-cell">
                  <span className="mc-reg-label">{reg.label}</span>
                  <strong>{reg.value}</strong>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Split: Weekly Stock Review + Contact & QR */}
          <div className="mc-compliance-bottom-grid">
            <div className="mc-card mc-review-card">
              <div className="mc-review-head">
                <ShieldCheck size={18} aria-hidden="true" />
                <h2>Weekly stock review</h2>
              </div>
              <div className="mc-review-stats">
                <div>
                  <span>Last confirmed</span>
                  <strong>{confirmedDate || 'Not yet confirmed'}</strong>
                </div>
                {nextDueDate && (
                  <div>
                    <span>Next review</span>
                    <strong>{nextDueDate}</strong>
                  </div>
                )}
              </div>
              <p className="mc-muted-copy">{stockConfirmationLabel(review)}</p>
              {(w.showMedicines || upPharmacy) && (
                <PageLink page="medicines" className="mc-editorial-link">
                  <span>Open medicine directory</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </PageLink>
              )}
            </div>

            <div className="mc-card">
              <div className="mc-review-head">
                <Phone size={18} aria-hidden="true" />
                <h2>Contact &amp; published website</h2>
              </div>
              <dl className="mc-kv-list mb-4">
                {p.contact.phone && (
                  <div className="mc-kv-pair">
                    <dt>Phone</dt>
                    <dd>
                      <a href={formatTelUrl(p.contact.phone)} className="mc-editorial-link">
                        {p.contact.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {w.publicUrl && (
                  <div className="mc-kv-pair">
                    <dt>Published website</dt>
                    <dd className="break-all">{w.publicUrl}</dd>
                  </div>
                )}
              </dl>
              <WebsiteQrBlock
                url={w.publicUrl}
                pharmacyName={p.name}
                isPreviewMode={isPreviewMode}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function ContactPage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { isPreviewMode } = usePublicPage();
  const address = formatAddressText(p.address);
  const canGetDirections = Boolean(p.address.street && p.address.city);
  const openStatus = getStoreOpenStatus(p.timings);

  return (
    <>
      <InnerPageHero
        pageLabel="Contact"
        title={`Contact ${p.name || 'the pharmacy'}`}
        subtitle="Call, message on WhatsApp, check weekly hours, or send an online enquiry."
      />

      <section id="contact" className="mc-section">
        <div className="mc-wrap mc-contact-page-grid">
          <div className="space-y-5">
            <article className="mc-card">
              <span className="mc-card-badge">
                <Phone size={14} aria-hidden="true" /> Direct Store Desk
              </span>
              <dl className="mc-kv-list">
                <div className="mc-kv-pair">
                  <dt>Address</dt>
                  <dd>{address || 'Not provided'}</dd>
                </div>
                {p.contact.phone && (
                  <div className="mc-kv-pair">
                    <dt>Phone</dt>
                    <dd>
                      <a href={formatTelUrl(p.contact.phone)} className="mc-editorial-link">
                        <Phone size={14} aria-hidden="true" />
                        <span>{p.contact.phone}</span>
                      </a>
                    </dd>
                  </div>
                )}
                {p.contact.whatsapp && (
                  <div className="mc-kv-pair">
                    <dt>WhatsApp</dt>
                    <dd>
                      <a
                        href={formatWhatsAppUrl(p.contact.whatsapp, p.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mc-editorial-link"
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        <span>{p.contact.whatsapp}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                )}
                {p.contact.email && (
                  <div className="mc-kv-pair">
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${p.contact.email}`} className="mc-editorial-link">
                        <Mail size={14} aria-hidden="true" />
                        <span>{p.contact.email}</span>
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mc-contact-actions">
                {p.contact.phone && (
                  <a href={formatTelUrl(p.contact.phone)} className="mc-btn-plum">
                    <Phone size={15} aria-hidden="true" />
                    <span>Call pharmacy</span>
                  </a>
                )}
                {p.contact.whatsapp && (
                  <a
                    href={formatWhatsAppUrl(p.contact.whatsapp, p.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mc-btn-wa"
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {canGetDirections && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mc-btn-outline-sm"
                  >
                    <MapPin size={14} aria-hidden="true" />
                    <span>Get directions</span>
                  </a>
                )}
              </div>
            </article>

            <article className="mc-card">
              <div className="mc-review-head">
                <Clock size={17} aria-hidden="true" />
                <h2>Opening hours</h2>
              </div>
              {openStatus.label && (
                <p
                  className="mc-open-pill"
                  data-open={openStatus.isOpenNow === null ? 'unknown' : String(openStatus.isOpenNow)}
                >
                  {openStatus.label}
                </p>
              )}
              {p.timings.length > 0 ? (
                <dl className="mc-timings-list">
                  {p.timings.map((t) => (
                    <div
                      key={t.day}
                      className="mc-timings-row"
                      data-today={t.day === openStatus.todayDay ? 'true' : undefined}
                    >
                      <dt>
                        {t.day}
                        {t.day === openStatus.todayDay ? ' (Today)' : ''}
                      </dt>
                      <dd>{formatTimingRange(t)}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mc-muted-copy">Opening hours have not been provided.</p>
              )}
            </article>

            <article className="mc-card">
              <WebsiteQrBlock
                url={w.publicUrl}
                pharmacyName={p.name}
                isPreviewMode={isPreviewMode}
              />
            </article>
          </div>

          <div id="contact-form" className="mc-form-shell">
            <ContactInquiryFormCard data={data} tone="warm" />
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage({ data }: TemplateProps) {
  return (
    <>
      <InnerPageHero
        pageLabel="Privacy Policy"
        title="Privacy policy"
        subtitle={`How ${data.pharmacy.name || 'this pharmacy'} handles visitor enquiries and public disclosures.`}
      />
      <div className="mc-privacy-wrap">
        <PrivacyPolicyPage data={data} minimalBlue tone="warm" />
      </div>
    </>
  );
}
