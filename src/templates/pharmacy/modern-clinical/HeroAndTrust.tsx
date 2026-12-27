import { useState } from 'react';
import { ArrowDownRight, Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { formatTelUrl, stockConfirmationLabel } from '../../../components/shared.js';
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
                    <a href="#contact" className="mc-btn-primary">
                      <span>Contact Pharmacy</span>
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
        </>
      )}
    </>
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
