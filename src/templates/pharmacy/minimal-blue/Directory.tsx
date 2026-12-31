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
import { MedicineShowcase } from '../../../components/MedicineShowcase.js';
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
    daysLine: openDays.length === 7 ? 'Open 7 days a week' : `Open ${openDays.length} days a week`,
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
  const cityState = [p.address.city, p.address.state].filter(Boolean).join(', ');
  const fullShortAddress = [p.address.street, p.address.city].filter(Boolean).join(', ');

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
    ...(showDelivery ? [{ label: 'Home Delivery', desc: p.homeDeliveryNote || 'Local doorstep delivery', icon: Bike }] : []),
    { label: 'Prescription Support', desc: 'Checked by registered staff', icon: ClipboardCheck },
    { label: 'Generic & Branded', desc: 'Wide verified medicine range', icon: Pill },
    { label: 'Health & Wellness', desc: 'OTC, nutrition & daily care', icon: HeartPulse },
    { label: 'Medicine Guidance', desc: 'Dosage & storage advice', icon: Stethoscope },
  ];

  const clear = () => {
    setQuery('');
    setStatusFilter('ALL');
    search.current?.focus();
  };

  const jumpToDirectory = (status?: string) => {
    if (status) setStatusFilter(status);
    results.current?.scrollIntoView({ block: 'start' });
    results.current?.focus({ preventScroll: true });
  };

  return (
    <>
      {/* Daylight Swiss-Clinical Split Hero (distinct from Template 1 dark banner) */}
      <section className="mb-hero" aria-labelledby="mb-headline">
        <div className="mb-wrap mb-hero-grid">
          <div className="mb-hero-main">
            <span className="mb-kicker">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>
                {w.showLicence && primaryLicence?.issuingAuthority
                  ? primaryLicence.issuingAuthority
                  : w.showMedicines
                    ? 'Public medicine directory'
                    : 'Pharmacy information'}
              </span>
            </span>

            <h1 id="mb-headline">
              {customTitle
                ? w.heroTitle
                : p.name || (w.showMedicines ? 'Find medicines at your local pharmacy.' : 'Pharmacy details')}
            </h1>

            {(w.heroSubtitle || p.tagline) && (
              <p className="mb-lead">
                {w.heroSubtitle ||
                  (w.showMedicines
                    ? 'Search our live medicine directory and check store details before visiting.'
                    : p.tagline)}
              </p>
            )}

            {w.showMedicines && (
              <div className="mb-search-block">
                <form
                  role="search"
                  className="mb-search"
                  onSubmit={(event) => {
                    event.preventDefault();
                    jumpToDirectory();
                  }}
                >
                  <Search aria-hidden size={19} />
                  <input
                    ref={search}
                    type="search"
                    aria-label="Search medicines"
                    value={query}
                    placeholder="Search brand, generic name, strength or category..."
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

                <div className="mb-hero-meta-row">
                  <p className="mb-fresh" data-alert={warning || review?.status === 'DUE_SOON'}>
                    {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                      ? 'Weekly confirmation overdue. Check availability with the pharmacy.'
                      : stockConfirmationLabel(review)}
                    {review?.lastConfirmedAt && review.status === 'DUE_SOON' && ' · Review due within 24 hours'}
                  </p>
                </div>

                {stock.totalListed > 0 && (
                  <div className="mb-stock-chips" aria-label="Filter inventory by stock status">
                    <button
                      type="button"
                      className="mb-chip"
                      data-active={statusFilter === 'ALL'}
                      onClick={() => jumpToDirectory('ALL')}
                    >
                      <span>All listed</span>
                      <strong>{stock.totalListed}</strong>
                    </button>
                    <button
                      type="button"
                      className="mb-chip is-in"
                      data-active={statusFilter === 'IN_STOCK'}
                      onClick={() => jumpToDirectory('IN_STOCK')}
                    >
                      <span>In stock</span>
                      <strong>{stock.countsByStatus.IN_STOCK}</strong>
                    </button>
                    <button
                      type="button"
                      className="mb-chip is-low"
                      data-active={statusFilter === 'LOW_STOCK'}
                      onClick={() => jumpToDirectory('LOW_STOCK')}
                    >
                      <span>Low stock</span>
                      <strong>{stock.countsByStatus.LOW_STOCK}</strong>
                    </button>
                    {stock.countsByStatus.OUT_OF_STOCK > 0 && (
                      <button
                        type="button"
                        className="mb-chip is-out"
                        data-active={statusFilter === 'OUT_OF_STOCK'}
                        onClick={() => jumpToDirectory('OUT_OF_STOCK')}
                      >
                        <span>Out of stock</span>
                        <strong>{stock.countsByStatus.OUT_OF_STOCK}</strong>
                      </button>
                    )}
                  </div>
                )}
              </div>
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
              <a href="#mb-contact-form" className="mb-cta-secondary">
                Send Enquiry
              </a>
              {phone && (
                <a href={formatTelUrl(phone)} className="mb-cta-ghost">
                  <Phone size={15} aria-hidden="true" />
                  {phone}
                </a>
              )}
            </div>
          </div>

          {/* Right: Structured Daylight Store Snapshot Card (stacked labels — zero awkward wrapping) */}
          <aside className="mb-snapshot" aria-label="Quick pharmacy summary">
            <div className="mb-snapshot-photo">
              <img src="/images/pharmacy-hero-bg.jpg" alt="" aria-hidden="true" />
              <div className="mb-snapshot-tag">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{timingSummary.daysLine}</span>
              </div>
            </div>

            <div className="mb-snapshot-body">
              <div className="mb-snapshot-head">
                <div>
                  <h2>Know before you visit</h2>
                  <p>
                    {w.showMedicines && w.showLicence && w.showPharmacists
                      ? 'Stock, licence and pharmacist information in one place.'
                      : 'Key store details and contact information in one place.'}
                  </p>
                </div>
              </div>

              <dl className="mb-snapshot-grid">
                <div className="mb-stat-cell">
                  <dt>
                    <Clock size={13} aria-hidden="true" /> Opening Hours
                  </dt>
                  <dd>{timingSummary.hoursLine}</dd>
                </div>
                <div className="mb-stat-cell">
                  <dt>
                    <MapPin size={13} aria-hidden="true" /> Location
                  </dt>
                  <dd>{cityState || 'See details below'}</dd>
                </div>
                {showDelivery && (
                  <div className="mb-stat-cell is-full">
                    <dt>
                      <Bike size={13} aria-hidden="true" /> Home Delivery
                    </dt>
                    <dd>{p.homeDeliveryNote || 'Available locally'}</dd>
                  </div>
                )}
                {fullShortAddress && (
                  <div className="mb-stat-cell is-full">
                    <dt>Store Address</dt>
                    <dd>{fullShortAddress}</dd>
                  </div>
                )}
                {w.showLicence && (
                  <div className="mb-stat-cell">
                    <dt>
                      <BadgeCheck size={13} aria-hidden="true" /> Drug Licence
                    </dt>
                    <dd>{primaryLicence?.licenceNumber || 'Not provided'}</dd>
                  </div>
                )}
                {w.showPharmacists && (
                  <div className="mb-stat-cell">
                    <dt>
                      <UserCheck size={13} aria-hidden="true" /> Pharmacist
                    </dt>
                    <dd>
                      {p.pharmacists.length > 0
                        ? `${p.pharmacists.length} active on file`
                        : 'Not provided'}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Full-Width Hairline Services & Prescription Strip (distinct from Template 1 floating 5-col bar) */}
      <section className="mb-services-band" aria-label="Pharmacy services and quick ordering">
        <div className="mb-wrap mb-services-inner">
          <div className="mb-services-list-wrap">
            <div className="mb-section-eyebrow">Pharmacy Services</div>
            <div className="mb-services-grid">
              {services.map((srv) => {
                const Icon = srv.icon;
                return (
                  <div key={srv.label} className="mb-service-row">
                    <span className="mb-service-icon" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                    <div className="mb-service-copy">
                      <strong>{srv.label}</strong>
                      <span>{srv.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-order-callout">
            <p className="mb-order-kicker">Direct Counter Desk</p>
            <h2>Order Medicines Easily</h2>
            <p className="mb-order-copy">
              {showDelivery && p.homeDeliveryNote
                ? `${p.homeDeliveryNote}. Share your prescription or stock question directly with our store.`
                : 'Share your prescription or ask about medicine availability directly with our counter.'}
            </p>
            <div className="mb-order-actions">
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
              <a href="#mb-contact-form" className="mb-cta-secondary">
                Send Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Medicine Directory — elevated clean Swiss table */}
      {w.showMedicines && (
        <section id="medicines" className="mb-wrap mb-directory" aria-labelledby="mb-directory-title">
          <div className="mb-directory-shell">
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
              <div className="mb-directory-controls">
                <select
                  aria-label="Filter medicines by availability"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Availability</option>
                  {AVAILABILITY_STATUSES.filter(
                    (s) => !stock.hideOutOfStock || s !== 'OUT_OF_STOCK',
                  ).map((s) => (
                    <option key={s} value={s}>
                      {availabilityLabel(s)}
                    </option>
                  ))}
                </select>
                <DownloadStockPdfButton stock={stock} tone="light" compact />
              </div>
            </div>

            <MedicineShowcase medicines={filtered} tone="light">
              {filtered.length ? (
                <div className="mb-table-wrap">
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
                </div>
              ) : (
                <div className="mb-empty">
                  {stock.totalListed > 0 ? (
                    <>
                      No medicines matched your search. <button onClick={clear}>Clear filters</button>
                    </>
                  ) : (
                    'No medicines have been listed yet.'
                  )}
                </div>
              )}
            </MedicineShowcase>

            <div className="mb-directory-foot">
              <InfiniteScrollSentinel stock={stock} tone="light" />
              <p className="mb-fine">
                Availability may change. Contact the pharmacy to confirm current stock. A dash means the value was not provided.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Clean Horizontal Health Tips Strip */}
      <section className="mb-wrap mb-tips-band" aria-label="Health tips">
        <div className="mb-tips-strip">
          <img src="/images/health-tip-water.jpg" alt="Hydration health tip" />
          <div className="mb-tips-content">
            <span className="mb-tips-label">
              <Leaf size={13} aria-hidden="true" /> Health Tips
            </span>
            <strong>{currentTip.title}</strong>
            <p>{currentTip.body}</p>
          </div>
          <div className="mb-tips-nav">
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
            <button
              type="button"
              className="mb-tip-next"
              onClick={() => setActiveTipIdx((i) => (i + 1) % healthTips.length)}
            >
              Next tip <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
