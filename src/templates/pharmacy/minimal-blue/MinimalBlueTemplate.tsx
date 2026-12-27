import { useMemo, useState, type CSSProperties } from 'react';
import { Menu, X } from 'lucide-react';
import { formatTelUrl } from '../../../components/shared.js';
import { PublicFooterPageLinks, PublicSubpageContent } from '../../../components/PublicPageChrome.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import { Details, IdentityImage, displayData } from './Details.js';
import { Directory } from './Directory.js';
import './minimal-blue.css';

const labels = { RETAIL: 'Retail pharmacy', HOSPITAL: 'Hospital pharmacy', WHOLESALE: 'Wholesale pharmacy', BOTH: 'Retail & wholesale pharmacy' };

export function MinimalBlueTemplate({ data: original }: TemplateProps) {
  const data = useMemo(() => displayData(original), [original]);
  const { pharmacy: p, website: w } = data;
  const { currentPage, navigatePage } = usePublicPage();
  const [open, setOpen] = useState(false);
  const phone = p.contact.phone;
  const links = [
    ...(w.showMedicines ? [['medicines', 'Medicines']] : []),
    ['licence', w.showLicence ? 'Licence' : 'Information'],
    ...(w.showPharmacists ? [['pharmacists', 'Pharmacist']] : []),
    ['contact', 'Contact'],
  ];
  const primary = w.primaryColor;
  const accent = /^#[0-9a-f]{6}$/i.test(w.accentColor) ? w.accentColor : '#0284C7';
  const type = p.storeType ? labels[p.storeType] : 'Pharmacy';
  return <div className="mb02" style={{ '--mb-brand': primary, '--mb-accent': accent } as CSSProperties}>
    <header onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
      <div className="mb-wrap mb-header">
        <button type="button" className="mb-identity" onClick={() => { setOpen(false); navigatePage('home'); }}>
          <IdentityImage logo src={p.logoUrl} alt="" />
          <span><strong>{p.name || 'Pharmacy'}</strong>
            <small>{[type, p.servesInPatients && p.storeType !== 'HOSPITAL' && 'Inpatient supply', p.address.city].filter(Boolean).join(' · ')}</small>
          </span>
        </button>
        <button type="button" className="mb-menu" aria-controls="mb-links" aria-expanded={open}
          aria-label="Section navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="mb-links" aria-label="Pharmacy sections" data-open={open}>
          {links.map(([id, text]) => <a key={id} href={'#' + id} onClick={event => {
            setOpen(false);
            if (currentPage !== 'home') {
              event.preventDefault();
              navigatePage('home', id);
            }
          }}>{text}</a>)}
        </nav>
        {phone && <a className="mb-call" href={formatTelUrl(phone)}>Call<span> pharmacy</span></a>}
      </div>
    </header>
    {currentPage === 'home'
      ? <main><Directory data={data} /><Details data={data} /></main>
      : <main><PublicSubpageContent data={data} page={currentPage} tone="light" minimalBlue /></main>}
    <footer className="mb-footer">
      <div className="mb-wrap"><span>{p.name} · Powered by DeskOMS Healthcare</span><PublicFooterPageLinks dark /></div>
    </footer>
  </div>;
}
