import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  HeartPulse,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { AVAILABILITY_STATUSES, isHospitalOrInPatient } from '../../../shared/config.js';
import {
  availabilityLabel,
  formatMedicineMrp,
  formatTelUrl,
  formatWhatsAppUrl,
  stockConfirmationLabel,
} from '../../../components/shared.js';
import {
  DownloadStockPdfButton,
  InfiniteScrollSentinel,
} from '../../../components/StockControls.js';
import { usePublicMedicines } from '../../../engine/PublicStockContext.js';
import type { TemplateProps } from '../../../types/index.js';

type Entry = TemplateProps['data']['pharmacy']['medicines'][number];

function price(value?: number) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? formatMedicineMrp(value) : '—';
}

function format12HourTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function summarizeTimings(timings: TemplateProps['data']['pharmacy']['timings']) {
  const openDays = timings.filter((t) => t.isOpen && t.openTime && t.closeTime);
  if (openDays.length === 0) {
    return {
      hoursLine: timings.some((t) => t.isOpen) ? 'Hours not provided' : 'Closed on listed days',
      daysLine: 'Check weekly schedule',
    };
  }
  const first = openDays[0];
  return {
    hoursLine: `${format12HourTime(first.openTime)} – ${format12HourTime(first.closeTime)}`,
    daysLine: openDays.length === 7 ? '(7 Days a Week)' : `(${openDays.length} Days a Week)`,
  };
}

function StockRow({ item, hospital }: { item: Entry; hospital: boolean }) {
  const status = item.availabilityStatus;
  const name = item.brandName || item.name;
  return (
    <tr>
      <th scope="row" className="mb-name">
        <strong>{name || 'Name not provided'}</strong>
        {hospital && !item.brandName?.trim() && <small>Brand not provided</small>}
        {item.name && item.name !== name && <small>Medicine: {item.name}</small>}
        {(item.genericName || hospital) && <small>Generic: {item.genericName || '—'}</small>}
        {(item.strength || item.scheduleType || item.category) && (
          <small>
            {[item.strength, item.scheduleType?.replace('SCHEDULE_', 'Schedule '), item.category]
              .filter(Boolean)
              .join(' · ')}
          </small>
        )}
        {item.storageCondition && <small>Storage: {item.storageCondition}</small>}
      </th>
      <td className="mb-pack">
        <span className="mb-cell-label">Pack</span>
        {item.packing || '—'}
        {(item.units || item.totalUnits != null) && (
          <small>
            {[item.units, item.totalUnits != null ? item.totalUnits + ' units' : '']
              .filter(Boolean)
              .join(' · ')}
          </small>
        )}
        {item.serialNumber != null && <small>Serial no. {item.serialNumber}</small>}
      </td>
      <td className="mb-availability">
        <span className="mb-pill" data-state={status}>
          {AVAILABILITY_STATUSES.includes(status) ? availabilityLabel(status) : 'Not provided'}
        </span>
        {hospital && <small>Quantity: {item.currentStock ?? '—'}</small>}
      </td>
      {hospital && (
        <>
          <td className="mb-maker">
            <span className="mb-cell-label">Manufacturer</span>
            {item.manufacturer || '—'}
            <small>Batch: {item.batchNo || '—'}</small>
            <small>Expiry: {item.expiryDate || '—'}</small>
          </td>
          <td className="mb-money">
            <span className="mb-cell-label">Purchase (PTR)</span>
            {price(item.ptr)}
          </td>
          <td className="mb-money">
            <span className="mb-cell-label">Sale (PTC)</span>
            {price(item.ptc)}
          </td>
        </>
      )}
      <td className="mb-money mb-mrp">
        <span className="mb-cell-label">MRP</span>
        {price(item.mrp)}
      </td>
    </tr>
  );
}

export function Directory({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const hospital = isHospitalOrInPatient(p.storeType, p.servesInPatients);
  const stock = usePublicMedicines(p.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const results = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  const review = p.stockConfirmation;
  const warning = !review?.lastConfirmedAt || review.status === 'UNCONFIRMED' || review.status === 'OVERDUE';
  const customTitle = w.heroTitle?.trim() && w.heroTitle.trim() !== p.name.trim();
  const primaryLicence = p.licences[0];
  const timingSummary = summarizeTimings(p.timings);
  const showDelivery = Boolean(w.showHomeDelivery && p.homeDeliveryAvailable);
  const phone = p.contact.phone;
  const whatsapp = p.contact.whatsapp;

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

  const services = [
    ...(showDelivery ? [{ label: 'Home Delivery', icon: Bike }] : []),
    { label: 'Prescription Support', icon: ClipboardCheck },
    { label: 'Generic Medicines', icon: Pill },
    { label: 'Health & Wellness', icon: HeartPulse },
    { label: 'Medicine Guidance', icon: Stethoscope },
  ];

  const clear = () => {
    setQuery('');
    setStatusFilter('ALL');
    search.current?.focus();
  };

  return (
    <>
      {/* Full Pharmacy-First Minimal Blue Hero */}
      <section className="mb-hero" aria-labelledby="mb-headline">
        <img
          src="/images/pharmacy-hero-bg.jpg"
          alt=""
          aria-hidden="true"
          className="mb-hero-bg"
        />
        <div className="mb-hero-overlay" aria-hidden="true" />
        <div className="mb-wrap mb-hero-grid">
          <div className="mb-hero-main">
            <span className="mb-kicker">
              <ShieldCheck size={14} aria-hidden="true" />
              {w.showLicence && primaryLicence?.issuingAuthority
                ? primaryLicence.issuingAuthority
                : w.showMedicines
                  ? 'Public medicine directory'
                  : 'Pharmacy information'}
            </span>
            <h1 id="mb-headline">
              {customTitle
                ? w.heroTitle
                : p.name || (w.showMedicines ? 'Find medicines at your local pharmacy.' : 'Pharmacy details')}
            </h1>
            <p className="mb-lead">
              {w.heroSubtitle ||
                (w.showMedicines
                  ? 'Look up medicines and view the latest published stock before visiting.'
                  : p.tagline)}
            </p>

            <div className="mb-trust-pills">
              <span>
                <CheckCircle2 size={14} aria-hidden="true" /> Genuine Medicines
              </span>
              {w.showLicence && (
                <span>
                  <BadgeCheck size={14} aria-hidden="true" /> Licence Listed
                </span>
              )}
              {w.showPharmacists && (
                <span>
                  <UserCheck size={14} aria-hidden="true" /> Qualified Pharmacist
                </span>
              )}
              {w.showMedicines && (
                <span>
                  <ClipboardCheck size={14} aria-hidden="true" /> Stock Directory
                </span>
              )}
            </div>

            {w.showMedicines && (
              <>
                <form
                  role="search"
                  className="mb-search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    results.current?.focus({ preventScroll: true });
                    results.current?.scrollIntoView({ block: 'start' });
                  }}
                >
                  <Search aria-hidden size={20} />
                  <input
                    ref={search}
                    type="search"
                    aria-label="Search medicines"
                    value={query}
                    placeholder="Medicine, brand or generic name"
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  {query && (
                    <button type="button" aria-label="Clear search" onClick={clear}>
                      <X size={17} />
                    </button>
                  )}
                  <button className="mb-submit" type="submit">
                    Search
                  </button>
                </form>
                <p className="mb-fresh" data-alert={warning || review?.status === 'DUE_SOON'}>
                  {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                    ? 'Weekly confirmation overdue. Check availability with the pharmacy.'
                    : stockConfirmationLabel(review)}
                  {review?.lastConfirmedAt && review.status === 'DUE_SOON' && ' · Review due within 24 hours'}
                </p>
              </>
            )}

            <div className="mb-hero-ctas">
              {whatsapp && (
                <a
                  href={formatWhatsAppUrl(whatsapp, p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-cta-wa"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Order on WhatsApp
                </a>
              )}
              <a href="#mb-contact-form" className="mb-cta-outline">
                Send Enquiry
              </a>
              {phone && (
                <a href={formatTelUrl(phone)} className="mb-cta-outline">
                  <Phone size={15} aria-hidden="true" />
                  {phone}
                </a>
              )}
            </div>
          </div>

          <aside aria-label="Quick pharmacy summary">
            <span className="mb-icon">
              <Plus size={27} strokeWidth={3} />
            </span>
            <h2>Know before you visit.</h2>
            <p>
              {w.showMedicines && w.showLicence && w.showPharmacists
                ? 'Stock, licence and pharmacist information in one place.'
                : 'Find pharmacy details and contact information in one place.'}
            </p>
            <dl className="mb-aside-list">
              <div>
                <dt>Location</dt>
                <dd>{[p.address.city, p.address.state].filter(Boolean).join(', ') || 'See details below'}</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{timingSummary.hoursLine}</dd>
              </div>
              {showDelivery && (
                <div>
                  <dt>Delivery</dt>
                  <dd>{p.homeDeliveryNote || 'Available locally'}</dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </section>

      {/* Overlapping 5-Column Info Strip (matching Template 1) */}
      <section className="mb-wrap mb-strip-wrap" aria-label="Key store summary">
        <div className="mb-info-strip">
          <div className="mb-strip-item">
            <span className="mb-strip-icon">
              <Clock size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>Store Timings</strong>
              <span>{timingSummary.hoursLine}</span>
              <small>{timingSummary.daysLine}</small>
            </div>
          </div>

          <div className="mb-strip-item">
            <span className="mb-strip-icon is-green">
              <Phone size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>Call Us</strong>
              {phone ? (
                <a href={formatTelUrl(phone)}>{phone}</a>
              ) : (
                <span>Not provided</span>
              )}
              {p.contact.email && <small>{p.contact.email}</small>}
            </div>
          </div>

          <div className="mb-strip-item">
            <span className="mb-strip-icon">
              <MapPin size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>Address</strong>
              <span>{[p.address.street, p.address.city].filter(Boolean).join(', ') || 'Not provided'}</span>
              <small>{[p.address.state, p.address.pincode].filter(Boolean).join(' – ')}</small>
            </div>
          </div>

          <div className="mb-strip-item">
            <span className="mb-strip-icon is-green">
              <Bike size={16} aria-hidden="true" />
            </span>
            <div>
              <strong>{showDelivery ? 'Home Delivery' : 'Counter Pickup'}</strong>
              <span>
                {showDelivery
                  ? p.homeDeliveryNote || 'Available near store'
                  : 'Visit store during opening hours'}
              </span>
              {whatsapp && <small>Order on WhatsApp</small>}
            </div>
          </div>

          <div className="mb-strip-badge">
            <ShieldCheck size={19} aria-hidden="true" />
            <div>
              <strong>
                {w.showLicence
                  ? primaryLicence
                    ? 'Licence Listed'
                    : 'Licence Pending'
                  : 'Store Information'}
              </strong>
              <small>
                {w.showLicence && primaryLicence?.issuingAuthority
                  ? primaryLicence.issuingAuthority
                  : 'Direct pharmacy desk'}
              </small>
            </div>
          </div>
        </div>
      </section>

      {/* Services | Order Medicines CTA | Interactive Health Tips */}
      <section className="mb-wrap mb-care-band" aria-label="Services and health tips">
        <div className="mb-care-grid">
          <div className="mb-care-card">
            <h2 className="mb-care-title">Our Services</h2>
            <div className="mb-service-grid">
              {services.map((srv) => {
                const Icon = srv.icon;
                return (
                  <div key={srv.label} className="mb-service-tile">
                    <span className="mb-service-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <span>{srv.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-care-promo">
            <div>
              <p className="mb-promo-kicker">Quick Counter Support</p>
              <h2>Order Medicines Easily</h2>
              <p className="mb-promo-copy">
                {showDelivery && p.homeDeliveryNote
                  ? `${p.homeDeliveryNote}. Send your prescription or stock query directly to our store.`
                  : 'Send your prescription or ask about medicine availability directly.'}
              </p>
            </div>
            <div className="mb-promo-actions">
              {whatsapp && (
                <a
                  href={formatWhatsAppUrl(whatsapp, p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-cta-wa"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  Order on WhatsApp
                </a>
              )}
              <a href="#mb-contact-form" className="mb-promo-link">
                Send Enquiry
              </a>
            </div>
          </div>

          <div className="mb-care-card">
            <div className="mb-tips-head">
              <h2 className="mb-care-title">
                <Leaf size={15} aria-hidden="true" /> Health Tips
              </h2>
              <button
                type="button"
                className="mb-tip-next"
                onClick={() => setActiveTipIdx((i) => (i + 1) % healthTips.length)}
              >
                Next <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
            <div className="mb-tip-body">
              <img src="/images/health-tip-water.jpg" alt="Hydration health tip" />
              <div>
                <strong>{currentTip.title}</strong>
                <p>{currentTip.body}</p>
              </div>
            </div>
            <div className="mb-tip-dots">
              {healthTips.slice(0, 4).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Show health tip ${idx + 1}`}
                  onClick={() => setActiveTipIdx(idx)}
                  className={idx === activeTipIdx % Math.min(4, healthTips.length) ? 'is-active' : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Medicine Directory */}
      {w.showMedicines && (
        <section id="medicines" className="mb-wrap mb-directory" aria-labelledby="mb-directory-title">
          <div className="mb-directory-head">
            <div>
              <h2 id="mb-directory-title" ref={results} tabIndex={-1}>
                Medicine directory
              </h2>
              <p role="status">
                {query || statusFilter !== 'ALL'
                  ? stock.totalMatching + ' of ' + stock.totalListed + ' medicines'
                  : stock.totalListed + ' medicines in published inventory.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter medicines by availability"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Availability</option>
                {AVAILABILITY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {availabilityLabel(s)}
                  </option>
                ))}
              </select>
              <DownloadStockPdfButton stock={stock} tone="light" compact />
            </div>
          </div>
          {filtered.length ? (
            <table className={hospital ? 'mb-hospital' : 'mb-retail'} aria-labelledby="mb-directory-title">
              <thead>
                <tr>
                  <th scope="col">Medicine / Generic</th>
                  <th scope="col">Pack</th>
                  <th scope="col">Stock</th>
                  {hospital && (
                    <>
                      <th scope="col">Manufacturer</th>
                      <th scope="col" className="mb-money">
                        Purchase
                        <br />
                        (PTR)
                      </th>
                      <th scope="col" className="mb-money">
                        Sale
                        <br />
                        (PTC)
                      </th>
                    </>
                  )}
                  <th scope="col" className="mb-money">
                    MRP
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <StockRow key={i} item={item} hospital={hospital} />
                ))}
              </tbody>
            </table>
          ) : (
            <div className="mb-empty">
              {p.medicines.length ? (
                <>
                  No medicines matched your search. <button onClick={clear}>Clear filters</button>
                </>
              ) : (
                'No medicines have been listed yet.'
              )}
            </div>
          )}
          <InfiniteScrollSentinel stock={stock} tone="light" />
          <p className="mb-fine">
            Availability may change. Contact the pharmacy to confirm current stock. A dash means the value was not provided.
          </p>
        </section>
      )}
    </>
  );
}
