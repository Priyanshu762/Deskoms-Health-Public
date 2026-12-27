import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Bike,
  ClipboardCheck,
  Clock,
  HeartPulse,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Pill,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  formatTelUrl,
  formatWhatsAppUrl,
  stockConfirmationLabel,
} from '../../../components/shared.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import {
  IdentityMedia,
  formatIstDate,
  formatPharmacyType,
  summarizeStoreTimings,
} from './helpers.js';

export function HeaderAndHero({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { currentPage, navigatePage, upPharmacy } = usePublicPage();
  const [menuOpen, setMenuOpen] = useState(false);

  const phone = p.contact.phone;
  const whatsapp = p.contact.whatsapp;
  const locationShort = [p.address.city, p.address.state].filter(Boolean).join(', ');
  const fullLocation = [
    p.address.street,
    p.address.landmark,
    p.address.city,
    p.address.state,
    p.address.pincode,
  ]
    .filter(Boolean)
    .join(', ');
  const hoursSummary = summarizeStoreTimings(p.timings);
  const storeTypeLabel = formatPharmacyType(p.storeType, p.servesInPatients);
  const showDirectory = Boolean(w.showMedicines || upPharmacy);

  const navItems: Array<{ id: string; label: string }> = [
    ...(showDirectory ? [{ id: 'medicines', label: 'Medicines' }] : []),
    { id: 'pharmacy-info', label: 'Pharmacy Information' },
    { id: 'contact', label: 'Contact' },
  ];

  const heroDescription = [w.heroSubtitle, p.tagline, p.description]
    .map((s) => s?.trim())
    .find((s) => Boolean(s) && s !== p.name.trim() && s !== w.heroTitle?.trim());

  const heroTitleDistinct =
    w.heroTitle?.trim() && w.heroTitle.trim() !== p.name.trim() ? w.heroTitle.trim() : '';

  const showUtilityBar = Boolean(locationShort || hoursSummary || phone);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    setMenuOpen(false);
    if (currentPage !== 'home') {
      event.preventDefault();
      navigatePage('home', sectionId);
    }
  };

  return (
    <>
      {showUtilityBar && (
        <div className="mc-utility">
          <div className="mc-wrap mc-utility-inner">
            <div className="mc-utility-items">
              {locationShort && (
                <span className="mc-utility-item">
                  <MapPin size={14} aria-hidden="true" />
                  <span>{locationShort}</span>
                </span>
              )}
              {hoursSummary && (
                <span className="mc-utility-item">
                  <Clock size={14} aria-hidden="true" />
                  <span>Hours: {hoursSummary}</span>
                </span>
              )}
            </div>
            {phone && (
              <a href={formatTelUrl(phone)} className="mc-utility-item">
                <Phone size={14} aria-hidden="true" />
                <span>{phone}</span>
              </a>
            )}
          </div>
        </div>
      )}

      <header
        className="mc-header"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setMenuOpen(false);
        }}
      >
        <div className="mc-wrap mc-header-inner">
          <button
            type="button"
            className="mc-identity"
            onClick={() => {
              setMenuOpen(false);
              navigatePage('home');
            }}
          >
            <IdentityMedia
              variant="logo"
              src={p.logoUrl}
              alt=""
              className="mc-identity-logo"
            />
            <span className="mc-identity-text">
              <strong className="mc-identity-name">{p.name || 'Pharmacy'}</strong>
              <span className="mc-identity-sub">{storeTypeLabel}</span>
            </span>
          </button>

          <nav
            id="mc-primary-nav"
            aria-label="Primary sections"
            className="mc-nav"
            data-open={menuOpen}
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="mc-nav-link"
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mc-header-actions">
            {whatsapp && (
              <a
                href={formatWhatsAppUrl(whatsapp, p.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="mc-wa-btn"
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span className="mc-call-btn-label-full">WhatsApp</span>
                <span className="mc-call-btn-label-short">WA</span>
              </a>
            )}
            {phone && (
              <a href={formatTelUrl(phone)} className="mc-call-btn">
                <Phone size={16} aria-hidden="true" />
                <span className="mc-call-btn-label-full">Call Pharmacy</span>
                <span className="mc-call-btn-label-short">Call</span>
              </a>
            )}
            <button
              type="button"
              className="mc-menu-toggle"
              aria-controls="mc-primary-nav"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {currentPage === 'home' && (
        <>
          {/* B. Brand-forward split hero (~55/45 desktop) */}
          <section className="mc-hero" aria-labelledby="mc-hero-title">
            <div className="mc-wrap mc-hero-grid">
              <div>
                <p className="mc-kicker">{storeTypeLabel}</p>
                <h1 id="mc-hero-title">{p.name || 'Pharmacy'}</h1>
                {heroTitleDistinct && <p className="mc-hero-sub">{heroTitleDistinct}</p>}
                {fullLocation && (
                  <p className="mc-hero-loc">
                    <MapPin size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fullLocation}</span>
                  </p>
                )}
                {heroDescription && <p className="mc-hero-desc">{heroDescription}</p>}

                <div className="mc-hero-ctas">
                  {phone ? (
                    <a href={formatTelUrl(phone)} className="mc-btn-primary">
                      <Phone size={17} aria-hidden="true" />
                      <span>Call Pharmacy</span>
                    </a>
                  ) : (
                    <a href="#contact-form" className="mc-btn-primary">
                      <span>Contact Pharmacy</span>
                    </a>
                  )}

                  {whatsapp && (
                    <a
                      href={formatWhatsAppUrl(whatsapp, p.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mc-btn-wa"
                    >
                      <MessageCircle size={17} aria-hidden="true" />
                      <span>Message on WhatsApp</span>
                    </a>
                  )}

                  {showDirectory ? (
                    <a href="#medicines" className="mc-btn-secondary">
                      <span>View Medicines</span>
                      <ArrowDownRight size={17} aria-hidden="true" />
                    </a>
                  ) : (
                    <a href="#pharmacy-info" className="mc-btn-secondary">
                      <span>Pharmacy Information</span>
                      <ArrowDownRight size={17} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <aside className="mc-hero-panel" aria-label="Pharmacy identity overview">
                <div className="mc-hero-frame">
                  <div className="mc-hero-media">
                    <IdentityMedia
                      variant="logo"
                      src={p.logoUrl}
                      alt={p.logoUrl ? `${p.name} emblem` : ''}
                      className="mc-hero-logo-lg"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[var(--mc-muted)]">
                        {p.logoUrl ? 'Official Store Identity' : 'Pharmacy Premises'}
                      </p>
                      <p className="text-lg font-bold text-[var(--mc-ink)] leading-snug">
                        {p.name || 'Pharmacy'}
                      </p>
                      {locationShort && (
                        <p className="text-sm text-[var(--mc-muted)]">{locationShort}</p>
                      )}
                    </div>
                  </div>
                  <div className="mc-hero-frame-meta">
                    <div>
                      <strong>Category:</strong> {storeTypeLabel}
                    </div>
                    {hoursSummary && (
                      <div>
                        <strong>Store Hours:</strong> {hoursSummary}
                      </div>
                    )}
                    {phone && (
                      <div>
                        <strong>Phone Desk:</strong> {phone}
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </section>

          {/* C. Lightweight Trust & Disclosure Strip */}
          <TrustAndDisclosureStrip data={data} />

          {/* D. Services, WhatsApp Prescription Order & Health Tips */}
          <ServicesAndCareBand data={data} />
        </>
      )}
    </>
  );
}

function ServicesAndCareBand({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  const healthTips = useMemo(() => {
    const tips: Array<{ title: string; body: string }> = [];
    if (w.healthInfoText?.trim()) {
      tips.push({ title: 'Store Health Advisory', body: w.healthInfoText.trim() });
    }
    tips.push(
      {
        title: 'Use medicines only as prescribed',
        body: 'Avoid self-medication and consult a qualified pharmacist.',
      },
      {
        title: 'Check expiry & batch details',
        body: 'Always inspect blister pack seals and store medicines cleanly.',
      },
      {
        title: 'Complete your full course',
        body: 'Finish prescribed antibiotics even if symptoms improve early.',
      },
      {
        title: 'Drink adequate pure water',
        body: 'Take oral tablets with a full glass of water unless advised otherwise.',
      },
    );
    return tips;
  }, [w.healthInfoText]);

  const currentTip = healthTips[activeTipIdx % healthTips.length];
  const showDelivery = Boolean(w.showHomeDelivery && p.homeDeliveryAvailable);

  const services = [
    ...(showDelivery ? [{ label: 'Home Delivery', icon: Bike }] : []),
    { label: 'Prescription Support', icon: ClipboardCheck },
    { label: 'Generic Medicines', icon: Pill },
    { label: 'Health & Wellness', icon: HeartPulse },
    { label: 'Medicine Guidance', icon: Stethoscope },
  ];

  return (
    <section id="services" className="mc-care-band" aria-label="Services, WhatsApp ordering and health tips">
      <div className="mc-wrap mc-care-grid">
        <div className="mc-care-card">
          <h2 className="mc-care-title">Our Services</h2>
          <div className="mc-service-grid">
            {services.map((srv) => {
              const Icon = srv.icon;
              return (
                <div key={srv.label} className="mc-service-tile">
                  <span className="mc-service-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="mc-service-label">{srv.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mc-care-promo">
          <div className="space-y-2">
            <p className="mc-care-kicker">Direct Pharmacy Desk</p>
            <h3 className="mc-care-promo-title">Order Medicines Easily</h3>
            <p className="mc-care-promo-copy">
              {showDelivery && p.homeDeliveryNote
                ? `${p.homeDeliveryNote}. Share your prescription or enquiry directly with our counter.`
                : 'Share your prescription or ask about stock availability directly with our pharmacist.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.contact.whatsapp ? (
              <a
                href={formatWhatsAppUrl(p.contact.whatsapp, p.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="mc-btn-wa"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Order on WhatsApp</span>
              </a>
            ) : null}
            <a href="#contact-form" className="mc-care-outline-btn">
              Send Enquiry
            </a>
          </div>
        </div>

        <div className="mc-care-card">
          <div className="flex items-center justify-between gap-2">
            <h3 className="mc-care-title inline-flex items-center gap-1.5">
              <Leaf size={16} className="text-[var(--mc-brand)]" aria-hidden="true" />
              Health Tips
            </h3>
            <button
              type="button"
              onClick={() => setActiveTipIdx((i) => (i + 1) % healthTips.length)}
              className="mc-inline-link"
            >
              Next <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <img
              src="/images/health-tip-water.jpg"
              alt="Health tip hydration"
              className="h-16 w-16 rounded-xl object-cover border border-[var(--mc-line)] shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-bold text-[var(--mc-ink)] leading-snug">
                {currentTip.title}
              </p>
              <p className="text-xs text-[var(--mc-muted)] leading-snug">{currentTip.body}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-3">
            {healthTips.slice(0, 4).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Show health tip ${idx + 1}`}
                onClick={() => setActiveTipIdx(idx)}
                className={`mc-tip-dot ${
                  idx === activeTipIdx % Math.min(4, healthTips.length) ? 'is-active' : ''
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustAndDisclosureStrip({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();

  const showLicence = Boolean(w.showLicence || upPharmacy);
  const showPharmacists = Boolean(w.showPharmacists || upPharmacy);
  const showMedicines = Boolean(w.showMedicines || upPharmacy);

  const primaryLicence = p.licences[0];
  const primaryPharmacist = p.pharmacists.find((ph) => ph.isPrimary) ?? p.pharmacists[0];
  const review = p.stockConfirmation;
  const confirmedDate = formatIstDate(review?.lastConfirmedAt);
  const reviewAlert =
    !review?.lastConfirmedAt ||
    review.status === 'UNCONFIRMED' ||
    review.status === 'OVERDUE' ||
    review.status === 'DUE_SOON';

  const licenceStatusText = primaryLicence
    ? primaryLicence.verificationStatus === 'VERIFIED'
      ? `Verified${primaryLicence.issuingAuthority ? ` · ${primaryLicence.issuingAuthority}` : ''}`
      : `Verification pending${primaryLicence.issuingAuthority ? ` · ${primaryLicence.issuingAuthority}` : ''}`
    : 'Not provided';

  return (
    <section className="mc-trust-band" aria-label="Key store disclosures">
      <div className="mc-wrap mc-trust-grid">
        <div className="mc-trust-item">
          <span className="mc-trust-label">Drug Licence</span>
          {showLicence ? (
            <>
              <span className="mc-trust-value">
                {primaryLicence?.licenceNumber || 'Not provided'}
              </span>
              <span className="mc-trust-note" data-alert={!primaryLicence}>
                {licenceStatusText}
                {p.licences.length > 1 ? ` (+${p.licences.length - 1} more)` : ''}
              </span>
              <a href="#licence-details" className="mc-inline-link">
                Licence details
              </a>
            </>
          ) : (
            <>
              <span className="mc-trust-value">Store Registration</span>
              <span className="mc-trust-note">{formatPharmacyType(p.storeType, p.servesInPatients)}</span>
              <a href="#licence-details" className="mc-inline-link">
                Store information
              </a>
            </>
          )}
        </div>

        <div className="mc-trust-item">
          <span className="mc-trust-label">Registered Pharmacist</span>
          {showPharmacists ? (
            <>
              <span className="mc-trust-value">
                {primaryPharmacist?.fullName || 'Not provided'}
              </span>
              <span className="mc-trust-note" data-alert={!primaryPharmacist}>
                {primaryPharmacist?.registrationNumber
                  ? `Reg. ${primaryPharmacist.registrationNumber}`
                  : 'Registration not provided'}
                {p.pharmacists.length > 1 ? ` (+${p.pharmacists.length - 1} more)` : ''}
              </span>
              <a href="#pharmacist-details" className="mc-inline-link">
                Pharmacist details
              </a>
            </>
          ) : (
            <>
              <span className="mc-trust-value">{p.address.city || 'Licensed Store'}</span>
              <span className="mc-trust-note">
                {p.timings.length > 0 ? summarizeStoreTimings(p.timings) : 'View hours & contact'}
              </span>
              <a href="#contact" className="mc-inline-link">
                Store hours &amp; contact
              </a>
            </>
          )}
        </div>

        <div className="mc-trust-item">
          <span className="mc-trust-label">Stock Confirmation</span>
          {showMedicines ? (
            <>
              <span className="mc-trust-value">
                {confirmedDate
                  ? `Confirmed ${confirmedDate} IST`
                  : review?.status === 'OVERDUE'
                    ? 'Confirmation overdue'
                    : 'Not yet confirmed'}
              </span>
              <span className="mc-trust-note" data-alert={reviewAlert}>
                {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                  ? 'Weekly confirmation overdue'
                  : stockConfirmationLabel(review)}
              </span>
              <a href="#medicines" className="mc-inline-link">
                Browse directory ({p.medicines.length})
              </a>
            </>
          ) : (
            <>
              <span className="mc-trust-value">Direct Store Desk</span>
              <span className="mc-trust-note">
                {p.contact.phone ? `Call ${p.contact.phone} for enquiries` : 'Contact details below'}
              </span>
              <a href="#contact" className="mc-inline-link">
                Contact information
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
