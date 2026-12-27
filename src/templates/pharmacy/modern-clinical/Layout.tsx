import { useState, type ReactNode } from 'react';
import {
  ChevronRight,
  Clock,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { formatTelUrl, formatWhatsAppUrl } from '../../../components/shared.js';
import {
  EXTENDED_PUBLIC_PAGE_META,
  publicPagePath,
  usePublicPage,
  type PublicPage,
} from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import {
  IdentityMedia,
  PharmacyCrossMark,
  formatAddressText,
  formatPharmacyType,
  getStoreOpenStatus,
  summarizeStoreTimings,
} from './helpers.js';

export function useMc03NavItems(data: TemplateProps['data']) {
  const { website: w } = data;
  const { upPharmacy } = usePublicPage();
  const showMedicines = Boolean(w.showMedicines || upPharmacy);
  const showPharmacists = Boolean(w.showPharmacists || upPharmacy);

  return EXTENDED_PUBLIC_PAGE_META.filter((item) => {
    if (item.page === 'privacy-policy') return false;
    if (item.page === 'medicines' && !showMedicines) return false;
    if (item.page === 'pharmacists' && !showPharmacists) return false;
    return true;
  }).map((item) => ({
    ...item,
    label:
      item.page === 'compliance' && !upPharmacy ? 'Disclosures' : item.label,
  }));
}

export function PageLink({
  page,
  sectionId,
  className,
  children,
  onClick,
  ariaCurrent,
}: {
  page: PublicPage;
  sectionId?: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  ariaCurrent?: 'page';
}) {
  const { isPreviewMode, navigatePage } = usePublicPage();
  const href = isPreviewMode
    ? `?preview=1${page === 'home' ? '' : `&page=${page}`}${sectionId ? `#${sectionId}` : ''}`
    : `${publicPagePath(page, true)}${sectionId ? `#${sectionId}` : ''}`;

  return (
    <a
      href={href}
      className={className}
      aria-current={ariaCurrent}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        onClick?.();
        navigatePage(page, sectionId);
      }}
    >
      {children}
    </a>
  );
}

export function EditorialHeader({ data }: TemplateProps) {
  const { pharmacy: p } = data;
  const { currentPage } = usePublicPage();
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = useMc03NavItems(data);

  const phone = p.contact.phone;
  const locationShort = [p.address.city, p.address.state].filter(Boolean).join(', ');
  const hoursSummary = summarizeStoreTimings(p.timings);
  const openStatus = getStoreOpenStatus(p.timings);
  const showUtilityBar = Boolean(locationShort || hoursSummary || phone);

  return (
    <>
      {showUtilityBar && (
        <div className="mc-utility">
          <div className="mc-wrap mc-utility-inner">
            <div className="mc-utility-items">
              {locationShort && (
                <span className="mc-utility-item">
                  <MapPin size={13} aria-hidden="true" />
                  <span>{locationShort}</span>
                </span>
              )}
              {hoursSummary && (
                <span className="mc-utility-item">
                  <Clock size={13} aria-hidden="true" />
                  <span>{hoursSummary}</span>
                </span>
              )}
              {openStatus.label && (
                <span
                  className="mc-utility-status"
                  data-open={openStatus.isOpenNow === null ? 'unknown' : String(openStatus.isOpenNow)}
                >
                  {openStatus.label}
                </span>
              )}
            </div>
            {phone && (
              <a href={formatTelUrl(phone)} className="mc-utility-phone">
                <Phone size={13} aria-hidden="true" />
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
          <PageLink
            page="home"
            className="mc-identity"
            onClick={() => setMenuOpen(false)}
          >
            {p.logoUrl ? (
              <IdentityMedia
                variant="logo"
                src={p.logoUrl}
                alt=""
                className="mc-identity-logo"
              />
            ) : (
              <span className="mc-identity-mark" aria-hidden="true">
                <PharmacyCrossMark />
              </span>
            )}
            <span className="mc-identity-divider" aria-hidden="true" />
            <span className="mc-identity-text">
              <strong className="mc-identity-name">{p.name || 'Pharmacy'}</strong>
              <span className="mc-identity-sub">{formatPharmacyType(p.storeType, p.servesInPatients)}</span>
            </span>
          </PageLink>

          <nav
            id="mc-primary-nav"
            aria-label="Primary website navigation"
            className="mc-nav"
            data-open={menuOpen}
          >
            {navItems.map((item, idx) => {
              const active = currentPage === item.page;
              return (
                <span key={item.page} className="mc-nav-item">
                  {idx > 0 && <span className="mc-nav-sep" aria-hidden="true" />}
                  <PageLink
                    page={item.page}
                    className="mc-nav-link"
                    ariaCurrent={active ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </PageLink>
                </span>
              );
            })}
          </nav>

          <div className="mc-header-actions">
            {phone ? (
              <a href={formatTelUrl(phone)} className="mc-header-cta">
                <Phone size={15} aria-hidden="true" />
                <span>Call</span>
              </a>
            ) : (
              <PageLink page="contact" className="mc-header-cta">
                <Phone size={15} aria-hidden="true" />
                <span>Contact</span>
              </PageLink>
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
    </>
  );
}

export function InnerPageHero({
  pageLabel,
  title,
  subtitle,
  meta,
}: {
  pageLabel: string;
  title: string;
  subtitle?: string;
  meta?: string;
}) {
  return (
    <section className="mc-page-hero">
      <img
        src="/images/pharmacy-hero-bg.jpg"
        alt=""
        aria-hidden="true"
        className="mc-page-hero-bg"
      />
      <div className="mc-page-hero-wash" aria-hidden="true" />
      <div className="mc-wrap mc-page-hero-inner">
        <nav aria-label="Breadcrumb" className="mc-breadcrumb">
          <PageLink page="home">Home</PageLink>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{pageLabel}</span>
        </nav>
        <h1>{title}</h1>
        {subtitle && <p className="mc-page-hero-sub">{subtitle}</p>}
        {meta && <p className="mc-page-hero-meta">{meta}</p>}
        <span className="mc-page-rule" aria-hidden="true" />
      </div>
    </section>
  );
}

export function EditorialFooter({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();
  const navItems = useMc03NavItems(data);

  const address = formatAddressText(p.address);
  const hoursSummary = summarizeStoreTimings(p.timings);

  return (
    <footer className="mc-footer">
      <div className="mc-wrap">
        <div className="mc-footer-grid">
          <div className="mc-footer-brand-col">
            <PageLink page="home" className="mc-footer-brand-link">
              {p.logoUrl ? (
                <IdentityMedia
                  variant="logo"
                  src={p.logoUrl}
                  alt=""
                  className="mc-footer-logo"
                />
              ) : (
                <span className="mc-footer-mark" aria-hidden="true">
                  <PharmacyCrossMark />
                </span>
              )}
              <div>
                <strong>{p.name || 'Pharmacy'}</strong>
                <span>{formatPharmacyType(p.storeType, p.servesInPatients)}</span>
              </div>
            </PageLink>
            {address && <p className="mc-footer-address">{address}</p>}
          </div>

          <div className="mc-footer-col">
            <h2>Quick Links</h2>
            <nav aria-label="Footer navigation" className="mc-footer-links-grid">
              {navItems.map((item) => (
                <PageLink key={item.page} page={item.page}>
                  {item.page === 'compliance' && upPharmacy ? 'Compliance' : item.label}
                </PageLink>
              ))}
              <PageLink page="privacy-policy">Privacy Policy</PageLink>
            </nav>
          </div>

          <div className="mc-footer-col">
            <h2>Visit &amp; Contact</h2>
            <div className="mc-footer-meta">
              {hoursSummary && (
                <span>
                  <Clock size={14} aria-hidden="true" />
                  {hoursSummary}
                </span>
              )}
              {p.contact.phone && (
                <a href={formatTelUrl(p.contact.phone)}>
                  <Phone size={14} aria-hidden="true" />
                  {p.contact.phone}
                </a>
              )}
              {p.contact.whatsapp && (
                <a
                  href={formatWhatsAppUrl(p.contact.whatsapp, p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={14} aria-hidden="true" />
                  WhatsApp: {p.contact.whatsapp}
                </a>
              )}
              {w.publicUrl && (
                <a href={w.publicUrl} className="mc-footer-url">
                  <Globe size={14} aria-hidden="true" />
                  <span>{w.publicUrl.replace(/^https?:\/\//i, '')}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mc-footer-bottom">
          <span>{p.name || 'Pharmacy'} · Powered by DeskOMS Healthcare</span>
          <PageLink page="privacy-policy">Privacy Policy</PageLink>
        </div>
      </div>
    </footer>
  );
}
