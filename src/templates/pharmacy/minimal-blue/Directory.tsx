import { useRef } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { AVAILABILITY_STATUSES, isHospitalOrInPatient } from '../../../shared/config.js';
import { availabilityLabel, formatMedicineMrp, stockConfirmationLabel, useMedicineSearch } from '../../../components/shared.js';
import type { TemplateProps } from '../../../types/index.js';

type Entry = TemplateProps['data']['pharmacy']['medicines'][number];

function price(value?: number) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? formatMedicineMrp(value) : '—';
}

function StockRow({ item, hospital }: { item: Entry; hospital: boolean }) {
  const status = item.availabilityStatus;
  const name = item.brandName || item.name;
  return <tr>
    <th scope="row" className="mb-name">
      <strong>{name || 'Name not provided'}</strong>
      {hospital && !item.brandName?.trim() && <small>Brand not provided</small>}
      {item.name && item.name !== name && <small>Medicine: {item.name}</small>}
      {(item.genericName || hospital) && <small>Generic: {item.genericName || '—'}</small>}
      {(item.strength || item.scheduleType || item.category) &&
        <small>{[item.strength, item.scheduleType?.replace('SCHEDULE_', 'Schedule '), item.category].filter(Boolean).join(' · ')}</small>}
      {item.storageCondition && <small>Storage: {item.storageCondition}</small>}
    </th>
    <td className="mb-pack">
      <span className="mb-cell-label">Pack</span>
      {item.packing || '—'}
      {(item.units || item.totalUnits != null) &&
        <small>{[item.units, item.totalUnits != null ? item.totalUnits + ' units' : ''].filter(Boolean).join(' · ')}</small>}
      {item.serialNumber != null && <small>Serial no. {item.serialNumber}</small>}
    </td>
    <td className="mb-availability">
      <span className="mb-pill" data-state={status}>
        {AVAILABILITY_STATUSES.includes(status) ? availabilityLabel(status) : 'Not provided'}
      </span>
      {hospital && <small>Quantity: {item.currentStock ?? '—'}</small>}
    </td>
    {hospital && <>
      <td className="mb-maker"><span className="mb-cell-label">Manufacturer</span>{item.manufacturer || '—'}
        <small>Batch: {item.batchNo || '—'}</small>
        <small>Expiry: {item.expiryDate || '—'}</small>
      </td>
      <td className="mb-money"><span className="mb-cell-label">Purchase (PTR)</span>{price(item.ptr)}</td>
      <td className="mb-money"><span className="mb-cell-label">Sale (PTC)</span>{price(item.ptc)}</td>
    </>}
    <td className="mb-money mb-mrp"><span className="mb-cell-label">MRP</span>{price(item.mrp)}</td>
  </tr>;
}

export function Directory({ data }: TemplateProps) {
  const { pharmacy: p, website: w } = data;
  const hospital = isHospitalOrInPatient(p.storeType, p.servesInPatients);
  const { query, setQuery, statusFilter, setStatusFilter, filtered } = useMedicineSearch(p.medicines);
  const results = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const review = p.stockConfirmation;
  const warning = !review?.lastConfirmedAt || review.status === 'UNCONFIRMED' || review.status === 'OVERDUE';
  const customTitle = w.heroTitle?.trim() && w.heroTitle.trim() !== p.name.trim();
  const clear = () => {
    setQuery('');
    setStatusFilter('ALL');
    search.current?.focus();
  };
  return <>
    <section className="mb-hero" aria-labelledby="mb-headline">
      <div className="mb-wrap mb-hero-grid">
        <div>
          <p className="mb-kicker">{w.showMedicines ? 'Public medicine directory' : 'Pharmacy information'}</p>
          <h1 id="mb-headline">{customTitle ? w.heroTitle : w.showMedicines
            ? 'Find medicines at your local pharmacy.' : p.name || 'Pharmacy details'}</h1>
          <p className="mb-lead">{w.heroSubtitle || (w.showMedicines
            ? 'Look up medicines and view the latest published stock before visiting.' : p.tagline)}</p>
          {w.showMedicines && <>
            <form role="search" className="mb-search" onSubmit={event => {
              event.preventDefault();
              results.current?.focus({ preventScroll: true });
              results.current?.scrollIntoView({ block: 'start' });
            }}>
              <Search aria-hidden size={20} />
              <input ref={search} type="search" aria-label="Search medicines" value={query}
                placeholder="Medicine, brand or generic name" onChange={event => setQuery(event.target.value)} />
              {query && <button type="button" aria-label="Clear search" onClick={clear}><X size={17} /></button>}
              <button className="mb-submit" type="submit">Search</button>
            </form>
            <p className="mb-fresh" data-alert={warning || review?.status === 'DUE_SOON'}>
              {review?.status === 'OVERDUE' && !review.lastConfirmedAt
                ? 'Weekly confirmation overdue. Check availability with the pharmacy.'
                : stockConfirmationLabel(review)}
              {review?.lastConfirmedAt && review.status === 'DUE_SOON' && ' · Review due within 24 hours'}
            </p>
          </>}
        </div>
        <aside>
          <span className="mb-icon"><Plus size={27} strokeWidth={3} /></span>
          <h2>Know before you visit.</h2>
          <p>{w.showMedicines && w.showLicence && w.showPharmacists
            ? 'Stock, licence and pharmacist information in one place.' : 'Find pharmacy details and contact information in one place.'}</p>
        </aside>
      </div>
    </section>
    {w.showMedicines && <section id="medicines" className="mb-wrap mb-directory" aria-labelledby="mb-directory-title">
      <div className="mb-directory-head">
        <div>
          <h2 id="mb-directory-title" ref={results} tabIndex={-1}>Medicine directory</h2>
          <p role="status">{query || statusFilter !== 'ALL' ? filtered.length + ' of ' + p.medicines.length + ' medicines'
            : 'Browse this pharmacy’s published inventory.'}</p>
        </div>
        <select aria-label="Filter medicines by availability" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="ALL">All Availability</option>
          {AVAILABILITY_STATUSES.map(s => <option key={s} value={s}>{availabilityLabel(s)}</option>)}
        </select>
      </div>
      {filtered.length ? <table className={hospital ? 'mb-hospital' : 'mb-retail'} aria-labelledby="mb-directory-title">
        <thead><tr>
          <th scope="col">Medicine / Generic</th><th scope="col">Pack</th><th scope="col">Stock</th>
          {hospital && <>
            <th scope="col">Manufacturer</th>
            <th scope="col" className="mb-money">Purchase<br />(PTR)</th>
            <th scope="col" className="mb-money">Sale<br />(PTC)</th>
          </>}
          <th scope="col" className="mb-money">MRP</th>
        </tr></thead>
        <tbody>{filtered.map((item, i) => <StockRow key={i} item={item} hospital={hospital} />)}</tbody>
      </table> : <div className="mb-empty">
        {p.medicines.length ? <>No medicines matched your search. <button onClick={clear}>Clear filters</button></>
          : 'No medicines have been listed yet.'}
      </div>}
      <p className="mb-fine">Availability may change. Contact the pharmacy to confirm current stock. A dash means the value was not provided.</p>
    </section>}
  </>;
}
