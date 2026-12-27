import { useRef } from 'react';
import { Search, X } from 'lucide-react';
import { AVAILABILITY_STATUSES, isHospitalOrInPatient } from '../../../shared/config.js';
import {
  availabilityLabel,
  formatMedicineMrp,
  formatTelUrl,
  stockConfirmationLabel,
} from '../../../components/shared.js';
import {
  DownloadStockPdfButton,
  InfiniteScrollSentinel,
} from '../../../components/StockControls.js';
import { usePublicMedicines } from '../../../engine/PublicStockContext.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';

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
        {(item.genericName || hospital) && (
          <span className="mc-med-meta">Generic: {item.genericName || '—'}</span>
        )}
        {metaParts.length > 0 && <span className="mc-med-meta">{metaParts.join(' · ')}</span>}
        {item.storageCondition && (
          <span className="mc-med-meta">Storage: {item.storageCondition}</span>
        )}
      </th>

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
            <span className="mc-cell-label">Manufacturer</span>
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
        <span className="mc-cell-label">MRP</span>
        <span>{formatPrice(item.mrp)}</span>
      </td>
    </tr>
  );
}

export function MedicineDirectory({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const { upPharmacy } = usePublicPage();
  const visible = Boolean(w.showMedicines || upPharmacy);

  const hospital = isHospitalOrInPatient(p.storeType, p.servesInPatients);
  const stock = usePublicMedicines(p.medicines);
  const { query, setQuery, statusFilter, setStatusFilter, items: filtered } = stock;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  if (!visible) return null;

  const review = p.stockConfirmation;
  const confirmationAlert =
    !review?.lastConfirmedAt ||
    review.status === 'UNCONFIRMED' ||
    review.status === 'OVERDUE' ||
    review.status === 'DUE_SOON';

  const hasFilters = Boolean(query.trim()) || statusFilter !== 'ALL';

  const clearFilters = () => {
    setQuery('');
    setStatusFilter('ALL');
    searchInputRef.current?.focus();
  };

  return (
    <section id="medicines" className="mc-section" aria-labelledby="mc-results-heading">
      <div className="mc-wrap">
        <div className="mc-section-head">
          <div>
            <h2 id="mc-results-heading" ref={resultsHeadingRef} tabIndex={-1} className="mc-section-title">
              Find a medicine
            </h2>
            <p className="mc-section-sub">
              {hospital
                ? 'Published pharmacy inventory including manufacturer, batch, purchase rate (PTR) and sale price (PTC).'
                : 'Search available medicines, generic compositions, packing sizes and MRP.'}
            </p>
          </div>
          <p role="status" className="mc-count">
            {hasFilters
              ? `Showing ${stock.totalMatching} of ${stock.totalListed} medicines`
              : `${stock.totalListed} ${stock.totalListed === 1 ? 'medicine' : 'medicines'} listed`}
          </p>
        </div>

        <div className="mc-directory-card">
          <div className="mc-search-bar">
            <form
              role="search"
              className="mc-search-form"
              onSubmit={(e) => {
                e.preventDefault();
                resultsHeadingRef.current?.focus({ preventScroll: true });
              }}
            >
              <Search size={18} className="text-[var(--mc-muted)] shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search medicines"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine, brand, generic salt, or category..."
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
              <button type="submit" className="mc-search-submit">
                Search
              </button>
            </form>

            <div className="mc-filter-row">
              <select
                aria-label="Filter medicines by availability"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="mc-select"
              >
                <option value="ALL">All Availability</option>
                {AVAILABILITY_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {availabilityLabel(st)}
                  </option>
                ))}
              </select>
              {hasFilters && (
                <button type="button" onClick={clearFilters} className="mc-reset-btn">
                  Reset
                </button>
              )}
              <DownloadStockPdfButton stock={stock} tone="light" compact />
            </div>
          </div>

          <div className="mc-freshness-bar" data-alert={confirmationAlert}>
            <span>
              {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                ? 'Weekly confirmation overdue. Check availability with the pharmacy.'
                : stockConfirmationLabel(review)}
              {review?.lastConfirmedAt &&
                review.status === 'DUE_SOON' &&
                ' · Review due within 24 hours'}
            </span>
            {hospital && (
              <span className="font-semibold">
                Hospital / In-Patient Disclosures Included
              </span>
            )}
          </div>

          {filtered.length > 0 ? (
            <table
              className={`mc-table ${hospital ? 'mc-hospital' : 'mc-retail'}`}
              aria-labelledby="mc-results-heading"
            >
              <thead>
                <tr>
                  <th scope="col">Medicine / Generic</th>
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
                    MRP
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => (
                  <DirectoryRow
                    key={`${item.name}-${item.batchNo ?? idx}-${idx}`}
                    item={item}
                    hospital={hospital}
                  />
                ))}
              </tbody>
            </table>
          ) : (
            <div className="mc-empty-box">
              {p.medicines.length > 0 ? (
                <>
                  <p>
                    No medicines matched your search
                    {query.trim() ? ` for "${query.trim()}"` : ''}.
                  </p>
                  <div className="mc-empty-actions">
                    <button type="button" onClick={clearFilters} className="mc-btn-secondary">
                      Clear search &amp; filters
                    </button>
                    {p.contact.phone && (
                      <a href={formatTelUrl(p.contact.phone)} className="mc-btn-primary">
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

          <InfiniteScrollSentinel stock={stock} tone="light" />
          <p className="mc-footnote">
            Availability may change during dispensing hours. Contact the pharmacy to confirm urgent stock. A dash (—) means the value was not provided.
          </p>
        </div>
      </div>
    </section>
  );
}
