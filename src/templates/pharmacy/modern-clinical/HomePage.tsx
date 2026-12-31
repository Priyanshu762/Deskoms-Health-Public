import { useRef } from 'react';
import {
  ArrowRight,
  Bike,
  ClipboardCheck,
  Clock,
  FileBadge2,
  HeartPulse,
  Leaf,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Pill,
  Search,
  UserCheck,
} from 'lucide-react';
import { AVAILABILITY_STATUSES } from '../../../shared/config.js';
import {
  availabilityLabel,
  formatMedicineMrp,
  formatTelUrl,
  formatWhatsAppUrl,
  stockConfirmationLabel,
} from '../../../components/shared.js';
import { usePublicMedicines } from '../../../engine/PublicStockContext.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import { PageLink } from './Layout.js';
import {
  IdentityMedia,
  formatAddressText,
  formatIstDate,
  formatPharmacyType,
  getStoreOpenStatus,
  safeStockGuidance,
  summarizeStoreTimings,
} from './helpers.js';

function medicineIcon(category?: string) {
  const cat = (category ?? '').toLowerCase();
  if (cat.includes('syrup') || cat.includes('gastro') || cat.includes('liquid')) {
    return <HeartPulse size={20} strokeWidth={1.7} aria-hidden="true" />;
  }
  return <Pill size={20} strokeWidth={1.7} aria-hidden="true" />;
}

export function HomePage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { navigatePage, upPharmacy } = usePublicPage();
  const stock = usePublicMedicines(p.medicines);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showMedicines = Boolean(w.showMedicines || upPharmacy);
  const showLicence = Boolean(w.showLicence || upPharmacy);
  const showPharmacists = Boolean(w.showPharmacists || upPharmacy);
  const showDelivery = Boolean(w.showHomeDelivery && p.homeDeliveryAvailable);

  const primaryLicence = p.licences[0];
  const primaryPharmacist = p.pharmacists.find((ph) => ph.isPrimary) ?? p.pharmacists[0];
  const review = p.stockConfirmation;
  const confirmedDate = formatIstDate(review?.lastConfirmedAt);
  const reviewAlert =
    !review?.lastConfirmedAt ||
    review.status === 'UNCONFIRMED' ||
    review.status === 'OVERDUE' ||
    review.status === 'DUE_SOON';

  const hoursSummary = summarizeStoreTimings(p.timings);
  const openStatus = getStoreOpenStatus(p.timings);
  const address = formatAddressText(p.address);
  const locationShort = [p.address.city, p.address.state].filter(Boolean).join(', ');
  const heroTitle = w.heroTitle?.trim() || p.name || 'Your neighbourhood pharmacy';
  const heroSubtitle = [w.heroSubtitle, p.tagline]
    .map((s) => s?.trim())
    .find((s) => Boolean(s) && s !== heroTitle);

  const aboutExcerpt = [w.aboutText, p.description, p.tagline]
    .map((s) => s?.trim())
    .find((s) => Boolean(s) && s !== heroTitle && s !== heroSubtitle);

  const visiblePool = stock.hideOutOfStock
    ? p.medicines.filter((m) => m.availabilityStatus !== 'OUT_OF_STOCK')
    : p.medicines;
  const featuredMedicines = visiblePool.slice(0, 4);
  const categories = [...new Set(visiblePool.map((m) => m.category?.trim()).filter(Boolean) as string[])].slice(0, 5);
  const guidancePreview = safeStockGuidance(w.healthInfoText)[0];

  const handleHeroSearch = (event: React.FormEvent) => {
    event.preventDefault();
    navigatePage('medicines');
  };

  return (
    <>
      {/* 1. Asymmetric Curved Ivory-to-Pharmacy Hero */}
      <section className="mc-hero" aria-labelledby="mc-hero-title">
        <div className="mc-hero-photo-wrap" aria-hidden="true">
          <img src="/images/pharmacy-hero-bg.jpg" alt="" className="mc-hero-photo" />
        </div>
        <div className="mc-hero-curve" aria-hidden="true" />

        <div className="mc-wrap mc-hero-inner">
          <div className="mc-hero-copy">
            <p className="mc-kicker">
              {p.name || 'Pharmacy'}
              {locationShort ? ` · ${locationShort}` : ''}
            </p>
            <h1 id="mc-hero-title">{heroTitle}</h1>
            {heroSubtitle && <p className="mc-hero-lead">{heroSubtitle}</p>}
            {!heroSubtitle && (
              <p className="mc-hero-lead">
                {formatPharmacyType(p.storeType, p.servesInPatients)}
                {locationShort ? ` in ${locationShort}` : ''}.
              </p>
            )}

            <div className="mc-hero-ctas">
              {showMedicines ? (
                <PageLink page="medicines" className="mc-btn-teal">
                  <Search size={16} aria-hidden="true" />
                  <span>Check medicine availability</span>
                </PageLink>
              ) : (
                <PageLink page="compliance" className="mc-btn-teal">
                  <FileBadge2 size={16} aria-hidden="true" />
                  <span>{upPharmacy ? 'View compliance details' : 'View disclosures'}</span>
                </PageLink>
              )}

              {p.contact.phone ? (
                <PageLink page="contact" className="mc-btn-outline">
                  <Phone size={15} aria-hidden="true" />
                  <span>Contact pharmacy</span>
                </PageLink>
              ) : (
                <PageLink page="contact" className="mc-btn-outline">
                  <span>Contact pharmacy</span>
                </PageLink>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Restrained Trust & Transparency Row */}
      <section className="mc-trust-band" aria-label="Key pharmacy disclosures">
        <div className="mc-wrap mc-trust-grid">
          {showLicence ? (
            <PageLink page="compliance" className="mc-trust-item">
              <FileBadge2 size={18} className="mc-trust-icon" aria-hidden="true" />
              <span>
                <strong>Drug licence</strong>{' '}
                <span>{primaryLicence?.licenceNumber || 'Not provided'}</span>
                {p.licences.length > 1 ? ` (+${p.licences.length - 1})` : ''}
              </span>
            </PageLink>
          ) : (
            <PageLink page="about" className="mc-trust-item">
              <FileBadge2 size={18} className="mc-trust-icon" aria-hidden="true" />
              <span>{formatPharmacyType(p.storeType, p.servesInPatients)}</span>
            </PageLink>
          )}

          <span className="mc-trust-sep" aria-hidden="true" />

          {showPharmacists ? (
            <PageLink page="pharmacists" className="mc-trust-item">
              <UserCheck size={18} className="mc-trust-icon" aria-hidden="true" />
              <span>
                <strong>Registered pharmacist</strong>{' '}
                <span>{primaryPharmacist?.fullName || 'Not provided'}</span>
              </span>
            </PageLink>
          ) : (
            <PageLink page="contact" className="mc-trust-item">
              <Clock size={18} className="mc-trust-icon" aria-hidden="true" />
              <span>{hoursSummary || 'See opening hours'}</span>
            </PageLink>
          )}

          <span className="mc-trust-sep" aria-hidden="true" />

          {showMedicines ? (
            <PageLink page="medicines" className="mc-trust-item" >
              <PackageCheck size={18} className="mc-trust-icon" aria-hidden="true" />
              <span data-alert={reviewAlert ? 'true' : undefined}>
                {confirmedDate
                  ? `Stock last confirmed ${confirmedDate}`
                  : review?.status === 'OVERDUE'
                    ? 'Weekly confirmation overdue'
                    : 'Stock list unconfirmed'}
              </span>
            </PageLink>
          ) : (
            <PageLink page="contact" className="mc-trust-item">
              <Phone size={18} className="mc-trust-icon" aria-hidden="true" />
              <span>{p.contact.phone || 'Contact pharmacy desk'}</span>
            </PageLink>
          )}
        </div>
      </section>

      {/* 3. Medicine Discovery Preview (links directly to /medicines keeping search state) */}
      {showMedicines && (
        <section className="mc-section" aria-labelledby="mc-home-meds-title">
          <div className="mc-wrap">
            <div className="mc-discovery-head">
              <h2 id="mc-home-meds-title">Find a medicine</h2>
              <form role="search" className="mc-discovery-search" onSubmit={handleHeroSearch}>
                <Search size={17} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="Search medicines"
                  value={stock.query}
                  onChange={(e) => stock.setQuery(e.target.value)}
                  placeholder="Search by medicine or generic name..."
                />
                <button type="submit" className="mc-btn-plum-sm">
                  Search
                </button>
              </form>
            </div>

            {categories.length > 0 && (
              <div className="mc-category-row" aria-label="Medicine categories">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className="mc-cat-pill"
                    onClick={() => {
                      stock.setQuery(cat);
                      navigatePage('medicines');
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {featuredMedicines.length > 0 ? (
              <div className="mc-featured-grid">
                {featuredMedicines.map((med, idx) => {
                  const displayName = med.brandName?.trim() || med.name;
                  return (
                    <button
                      key={`${med.name}-${idx}`}
                      type="button"
                      className="mc-featured-card"
                      onClick={() => {
                        stock.setQuery(med.genericName || med.name);
                        navigatePage('medicines');
                      }}
                    >
                      <span className="mc-featured-icon">{medicineIcon(med.category)}</span>
                      <div className="mc-featured-copy">
                        <strong>{displayName}</strong>
                        <span className="mc-featured-price">
                          {typeof med.mrp === 'number' && Number.isFinite(med.mrp)
                            ? formatMedicineMrp(med.mrp)
                            : 'MRP on enquiry'}
                        </span>
                        <span className="mc-status" data-state={med.availabilityStatus}>
                          {AVAILABILITY_STATUSES.includes(med.availabilityStatus)
                            ? availabilityLabel(med.availabilityStatus)
                            : 'Not provided'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mc-empty-note">
                No medicines have been listed yet. Contact {p.name} directly for availability.
              </div>
            )}

            <div className="mc-discovery-foot">
              <PageLink page="medicines" className="mc-editorial-link">
                <span>
                  Explore full medicine directory
                  {stock.totalListed > 0 ? ` (${stock.totalListed} listed)` : ''}
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </PageLink>
              <span className="mc-fresh-caption" data-alert={reviewAlert ? 'true' : undefined}>
                {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                  ? 'Weekly confirmation overdue'
                  : stockConfirmationLabel(review)}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* 4. Pharmacy Story, Services & Location Split */}
      <section className="mc-section mc-story-band" aria-label="About, services and location">
        <div className="mc-wrap mc-story-grid">
          <div className="mc-story-about">
            <img
              src="/images/pharmacy-hero-bg.jpg"
              alt="Generic pharmacy counter illustration"
              className="mc-story-thumb"
            />
            <div className="mc-story-copy">
              <h2>About {p.name || 'this pharmacy'}</h2>
              <p>
                {aboutExcerpt ||
                  `${p.name || 'This pharmacy'} is a ${formatPharmacyType(p.storeType, p.servesInPatients).toLowerCase()}${locationShort ? ` serving ${locationShort}` : ''}.`}
              </p>
              <PageLink page="about" className="mc-btn-outline-sm">
                <span>Learn more about us</span>
                <ArrowRight size={14} aria-hidden="true" />
              </PageLink>
            </div>
          </div>

          <div className="mc-story-services">
            <h2>Our Services</h2>
            <div className="mc-home-service-list">
              {showDelivery && (
                <div className="mc-home-service-row">
                  <span className="mc-service-icon" aria-hidden="true">
                    <Bike size={18} />
                  </span>
                  <div>
                    <strong>Home delivery</strong>
                    <span>{p.homeDeliveryNote || 'Available within local coverage area'}</span>
                  </div>
                </div>
              )}
              <div className="mc-home-service-row">
                <span className="mc-service-icon" aria-hidden="true">
                  <ClipboardCheck size={18} />
                </span>
                <div>
                  <strong>Prescription enquiries</strong>
                  <span>Share your prescription details to confirm availability before visiting</span>
                </div>
              </div>
            </div>
            <PageLink page="services" className="mc-editorial-link">
              <span>View all services</span>
              <ArrowRight size={14} aria-hidden="true" />
            </PageLink>
          </div>

          <div className="mc-location-card">
            <div className="mc-loc-row">
              <MapPin size={17} aria-hidden="true" />
              <div>
                <strong>Pharmacy Location</strong>
                <span>{address || 'Address not provided'}</span>
              </div>
            </div>
            {hoursSummary && (
              <div className="mc-loc-row">
                <Clock size={17} aria-hidden="true" />
                <div>
                  <strong>Hours</strong>
                  <span>{hoursSummary}</span>
                  {openStatus.label && <small>{openStatus.label}</small>}
                </div>
              </div>
            )}
            <PageLink page="contact" className="mc-editorial-link">
              <span>Directions &amp; weekly schedule</span>
              <ArrowRight size={14} aria-hidden="true" />
            </PageLink>
          </div>
        </div>
      </section>

      {/* 5 & 6. Pharmacist Preview + Patient Guidance Row */}
      <section className="mc-section mc-preview-pair" aria-label="Pharmacists and health advisory">
        <div className="mc-wrap mc-pair-grid">
          {showPharmacists && (
            <div className="mc-pair-card">
              <span className="mc-eyebrow">Supervised Dispensing</span>
              <h2>Meet our {p.pharmacists.length > 1 ? 'pharmacists' : 'pharmacist'}</h2>
              {primaryPharmacist ? (
                <div className="mc-home-ph">
                  <IdentityMedia
                    variant="pharmacist"
                    src={primaryPharmacist.photoUrl}
                    alt={primaryPharmacist.photoUrl ? primaryPharmacist.fullName : ''}
                    className="mc-portrait-sm"
                  />
                  <div className="min-w-0">
                    <strong>{primaryPharmacist.fullName || 'Name not provided'}</strong>
                    <span>
                      {[
                        primaryPharmacist.qualification,
                        primaryPharmacist.isPrimary ? 'Primary pharmacist' : '',
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Registered pharmacist'}
                    </span>
                    <small>Reg. {primaryPharmacist.registrationNumber || 'Not provided'}</small>
                  </div>
                </div>
              ) : (
                <p className="mc-muted-copy">
                  Pharmacist registration details have not been provided yet.
                </p>
              )}
              <PageLink page="pharmacists" className="mc-editorial-link">
                <span>
                  View all pharmacist records
                  {p.pharmacists.length > 0 ? ` (${p.pharmacists.length})` : ''}
                </span>
                <ArrowRight size={14} aria-hidden="true" />
              </PageLink>
            </div>
          )}

          <div className="mc-pair-card is-tinted">
            <span className="mc-eyebrow">
              <Leaf size={13} aria-hidden="true" /> Patient Guidance
            </span>
            <h2>{guidancePreview.title}</h2>
            <p className="mc-muted-copy">{guidancePreview.body}</p>
            <PageLink page="services" sectionId="patient-guidance" className="mc-editorial-link">
              <span>Read patient guidance</span>
              <ArrowRight size={14} aria-hidden="true" />
            </PageLink>
          </div>
        </div>
      </section>

      {/* 7. Final CTA Band */}
      <section className="mc-section mc-cta-band" aria-label="Contact pharmacy">
        <div className="mc-wrap mc-help-strip">
          <div className="mc-help-copy">
            <span className="mc-help-icon" aria-hidden="true">
              <Phone size={20} />
            </span>
            <div>
              <h2>Need help finding a medicine?</h2>
              <p>Check availability, alternatives, or place an enquiry with our pharmacy team.</p>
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
              <span>Contact</span>
            </PageLink>
          </div>
        </div>
      </section>
    </>
  );
}
