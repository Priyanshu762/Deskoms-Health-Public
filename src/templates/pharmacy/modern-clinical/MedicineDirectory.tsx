import { useMemo, useRef, useState } from 'react';
import { MessageCircle, Phone, Search, X } from 'lucide-react';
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
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import { MedicineShowcase } from '../../../components/MedicineShowcase.js';
import type { TemplateProps } from '../../../types/index.js';
import { InnerPageHero, PageLink } from './Layout.js';
import { formatIstDate } from './helpers.js';

type MedicineRow = TemplateProps['data']['pharmacy']['medicines'][number];

function formatPrice(value?: number): string {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? formatMedicineMrp(value)
    : '—';
}

function formatSchedule(schedule?: string): string {
  if (!schedule) return '';
  if (schedule === 'OTC') return 'OTC';
  return schedule.replace('SCHEDULE_', 'Schedule ');
}

function DirectoryRow({ item, hospital }: { item: MedicineRow; hospital: boolean }) {
  const displayName = item.brandName?.trim() || item.name;
  const distinctMedicineName =
    item.name && item.brandName?.trim() && item.name.trim() !== item.brandName.trim()
      ? item.name.trim()
      : '';
  const status = item.availabilityStatus;
  const metaParts = [item.strength, formatSchedule(item.scheduleType), item.category].filter(Boolean);
  const packParts = [
    item.units,
    typeof item.totalUnits === 'number' ? `${item.totalUnits} units` : '',
  ].filter(Boolean);

  return (
    <tr>
      <th scope="row">
        <strong className="mc-med-name">{displayName || 'Name not provided'}</strong>
        {hospital && !item.brandName?.trim() && (
          <span className="mc-med-meta">Brand not provided</span>
        )}
        {distinctMedicineName && (
          <span className="mc-med-meta">Medicine: {distinctMedicineName}</span>
        )}
        {metaParts.length > 0 && <span className="mc-med-meta">{metaParts.join(' · ')}</span>}
        {item.storageCondition && (
          <span className="mc-med-meta">Storage: {item.storageCondition}</span>
        )}
      </th>

      <td className="mc-col-generic">
        <span className="mc-cell-label">Generic / Composition</span>
        <span>{item.genericName || '—'}</span>
      </td>

      <td className="mc-col-pack">
        <span className="mc-cell-label">Pack</span>
        <span>{item.packing || '—'}</span>
        {packParts.length > 0 && <span className="mc-med-meta">{packParts.join(' · ')}</span>}
        {item.serialNumber != null && (
          <span className="mc-med-meta">Serial no. {item.serialNumber}</span>
        )}
      </td>

      <td className="mc-col-avail">
        <span className="mc-status" data-state={status}>
          {AVAILABILITY_STATUSES.includes(status) ? availabilityLabel(status) : 'Not provided'}
        </span>
        {hospital && (
          <span className="mc-med-meta">Quantity: {item.currentStock ?? '—'}</span>
        )}
      </td>

      {hospital && (
        <>
          <td className="mc-col-maker">
            <span className="mc-cell-label">Manufacturer &amp; Batch</span>
            <span>{item.manufacturer || '—'}</span>
            <span className="mc-med-meta">Batch: {item.batchNo || '—'}</span>
            <span className="mc-med-meta">Expiry: {item.expiryDate || '—'}</span>
          </td>
          <td className="mc-money">
            <span className="mc-cell-label">Purchase (PTR)</span>
            <span>{formatPrice(item.ptr)}</span>
          </td>
          <td className="mc-money">
            <span className="mc-cell-label">Sale (PTC)</span>
            <span>{formatPrice(item.ptc)}</span>
          </td>
        </>
      )}

      <td className="mc-money mc-mrp">
        <span className="mc-cell-label">{hospital ? 'MRP' : 'Price (MRP)'}</span>
        <span>{formatPrice(item.mrp)}</span>
      </td>
    </tr>
  );
}

export function MedicinesPage({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();
  const visible = Boolean(w.showMedicines || upPharmacy);

  const hospital = isHospitalOrInPatient(p.storeType, p.servesInPatients);
  const stock = usePublicMedicines(p.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(
    () =>
      [...new Set(stock.items.map((m) => m.category?.trim()).filter(Boolean) as string[])].sort(),
    [stock.items],
  );

  const visibleRows = useMemo(() => {
    if (categoryFilter === 'ALL') return filtered;
    return filtered.filter((m) => (m.category?.trim() ?? '') === categoryFilter);
  }, [filtered, categoryFilter]);

  const review = p.stockConfirmation;
  const confirmedDate = formatIstDate(review?.lastConfirmedAt);
  const nextDueDate = formatIstDate(review?.nextDueAt);
  const confirmationAlert =
    !review?.lastConfirmedAt ||
    review.status === 'UNCONFIRMED' ||
    review.status === 'OVERDUE' ||
    review.status === 'DUE_SOON';

  const hasFilters =
    Boolean(query.trim()) || statusFilter !== 'ALL' || categoryFilter !== 'ALL';

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    searchInputRef.current?.focus();
  };

  if (!visible) {
    return (
      <>
        <InnerPageHero
          pageLabel="Medicines"
          title="Medicine directory"
          subtitle="Published inventory is currently unavailable online."
        />
        <section className="mc-section">
          <div className="mc-wrap mc-empty-box">
            <p>
              Medicine stock is not published on this website right now. Please contact{' '}
              {p.name || 'the pharmacy'} directly for current availability.
            </p>
            <div className="mc-empty-actions">
              {p.contact.phone && (
                <a href={formatTelUrl(p.contact.phone)} className="mc-btn-plum">
                  <Phone size={15} aria-hidden="true" />
                  <span>Call {p.contact.phone}</span>
                </a>
              )}
              <PageLink page="contact" className="mc-btn-outline-sm">
                <span>Contact pharmacy</span>
              </PageLink>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <InnerPageHero
        pageLabel="Medicines"
        title="Medicine directory"
        subtitle={
          hospital
            ? 'Check published availability, manufacturer, batch, purchase rate (PTR), sale price (PTC) and MRP.'
            : 'Check published medicine availability, generic composition, packing and retail MRP.'
        }
        meta={[
          hospital ? 'Hospital / in-patient stock disclosures' : 'Retail directory',
          confirmedDate ? `Stock confirmation: ${confirmedDate}` : 'Unconfirmed stock list',
          nextDueDate ? `Next review: ${nextDueDate}` : '',
        ]
          .filter(Boolean)
          .join('  |  ')}
      />

      <section id="medicines" className="mc-section" aria-labelledby="mc-results-heading">
        <div className="mc-wrap mc-directory-stack">
          <h2 id="mc-results-heading" className="sr-only">
            Published medicine list
          </h2>

          <div className="mc-freshness-bar" data-alert={confirmationAlert}>
            <span>
              <strong>
                {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                  ? 'Weekly confirmation overdue. Check availability with the pharmacy.'
                  : stockConfirmationLabel(review)}
              </strong>
              {review?.lastConfirmedAt &&
                review.status === 'DUE_SOON' &&
                ' · Review due within 24 hours'}
            </span>
            <span role="status" className="mc-count">
              {hasFilters
                ? `Showing ${visibleRows.length} of ${stock.totalListed} medicines`
                : `${stock.totalListed} ${stock.totalListed === 1 ? 'medicine' : 'medicines'} listed`}
            </span>
          </div>

          <div className="mc-directory-toolbar">
            <form
              role="search"
              className="mc-search-form"
              onSubmit={(e) => e.preventDefault()}
            >
              <Search size={18} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search medicines"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by medicine, brand, generic name or salt..."
              />
              {query && (
                <button
                  type="button"
                  className="mc-icon-clear"
                  aria-label="Clear search"
                  onClick={clearFilters}
                >
                  <X size={16} />
                </button>
              )}
            </form>

            <select
              aria-label="Filter medicines by availability"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mc-select"
            >
              <option value="ALL">All availability</option>
              {AVAILABILITY_STATUSES.filter(
                (st) => !stock.hideOutOfStock || st !== 'OUT_OF_STOCK',
              ).map((st) => (
                <option key={st} value={st}>
                  {availabilityLabel(st)}
                </option>
              ))}
            </select>

            {categories.length > 0 && (
              <select
                aria-label="Filter medicines by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="mc-select"
              >
                <option value="ALL">All categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {hasFilters && (
              <button type="button" onClick={clearFilters} className="mc-reset-btn">
                Reset
              </button>
            )}

            <DownloadStockPdfButton stock={stock} tone="warm" compact />
          </div>

          <MedicineShowcase medicines={visibleRows} tone="warm">
            {visibleRows.length > 0 ? (
              <div className="mc-table-shell">
                <table
                  className={`mc-table ${hospital ? 'mc-hospital' : 'mc-retail'}`}
                  aria-labelledby="mc-results-heading"
                >
                  <thead>
                    <tr>
                      <th scope="col">Medicine (Brand)</th>
                      <th scope="col">Generic / Composition</th>
                      <th scope="col">Pack</th>
                      <th scope="col">Availability</th>
                      {hospital && (
                        <>
                          <th scope="col">Manufacturer &amp; Batch</th>
                          <th scope="col" className="mc-money">
                            Purchase (PTR)
                          </th>
                          <th scope="col" className="mc-money">
                            Sale (PTC)
                          </th>
                        </>
                      )}
                      <th scope="col" className="mc-money">
                        {hospital ? 'MRP' : 'Price (MRP)'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((item, idx) => (
                      <DirectoryRow
                        key={`${item.name}-${item.batchNo ?? idx}-${idx}`}
                        item={item}
                        hospital={hospital}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mc-empty-box">
                {stock.totalListed > 0 ? (
                  <>
                    <p>
                      No medicines matched your search
                      {query.trim() ? ` for "${query.trim()}"` : ''}.
                    </p>
                    <div className="mc-empty-actions">
                      <button type="button" onClick={clearFilters} className="mc-btn-outline-sm">
                        Clear search &amp; filters
                      </button>
                      {p.contact.phone && (
                        <a href={formatTelUrl(p.contact.phone)} className="mc-btn-plum">
                          Call {p.contact.phone}
                        </a>
                      )}
                    </div>
                  </>
                ) : (
                  <p>No medicines have been listed yet. Contact the pharmacy directly for stock confirmation.</p>
                )}
              </div>
            )}
          </MedicineShowcase>

          <InfiniteScrollSentinel stock={stock} tone="warm" />

          <p className="mc-footnote">
            Availability may change during dispensing hours. Contact the pharmacy to confirm urgent stock. A dash (—) means the value was not provided.
          </p>

          <div className="mc-help-strip">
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
        </div>
      </section>
    </>
  );
}
