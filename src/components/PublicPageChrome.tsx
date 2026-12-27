import { PUBLIC_PAGE_META, usePublicPage, type PublicPage } from '../engine/PublicRouterContext.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import { ComplianceUpfsdaPage } from '../pages/ComplianceUpfsdaPage.js';
import { PrivacyPolicyPage } from '../pages/PrivacyPolicyPage.js';
import { ContactUsPage } from '../pages/ContactUsPage.js';

export function PublicNavLinks({
  tone = 'light',
  compact = false,
}: {
  tone?: 'light' | 'dark' | 'warm' | 'classic';
  compact?: boolean;
}) {
  const { currentPage, navigatePage, upPharmacy } = usePublicPage();

  return (
    <nav
      aria-label="Website page navigation"
      className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-1.5'} text-xs sm:text-[13px] font-medium`}
    >
      {PUBLIC_PAGE_META.map((item) => {
        const active = currentPage === item.page;
        let cls = '';
        if (tone === 'classic') {
          cls = active
            ? 'rounded-lg bg-[#E9F2FF] text-[#1D4ED8] font-semibold px-3 py-1.5'
            : 'rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100';
        } else if (tone === 'dark') {
          cls = active
            ? 'rounded-lg bg-cyan-500/20 text-cyan-300 font-semibold px-3 py-1.5 border border-cyan-500/30'
            : 'rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800 hover:text-white';
        } else if (tone === 'warm') {
          cls = active
            ? 'rounded-lg bg-amber-900 text-amber-50 font-semibold px-3 py-1.5'
            : 'rounded-lg px-3 py-1.5 text-stone-700 hover:bg-amber-900/10';
        } else {
          cls = active
            ? 'rounded-lg bg-slate-900 text-white font-semibold px-3 py-1.5'
            : 'rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900';
        }

        return (
          <button
            key={item.page}
            type="button"
            onClick={() => navigatePage(item.page)}
            aria-current={active ? 'page' : undefined}
            className={`${cls} transition-colors cursor-pointer`}
          >
            {item.page === 'compliance' && !upPharmacy ? 'Pharmacy disclosures' : item.label}
          </button>
        );
      })}
    </nav>
  );
}

export function PublicFooterPageLinks({ dark = false }: { dark?: boolean }) {
  const { navigatePage, upPharmacy } = usePublicPage();
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
      {PUBLIC_PAGE_META.map((item) => (
        <button
          key={item.page}
          type="button"
          onClick={() => navigatePage(item.page)}
          className={`hover:underline cursor-pointer ${
            dark ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          {item.page === 'compliance' && !upPharmacy ? 'Pharmacy disclosures' : item.label}
        </button>
      ))}
    </div>
  );
}

export function PublicSubpageContent({
  data,
  minimalBlue,
  strictPublicData,
  page,
  tone = 'light',
}: {
  data: PublicPharmacySiteData;
  minimalBlue?: boolean;
  strictPublicData?: boolean;
  page: Exclude<PublicPage, 'home'>;
  tone?: 'light' | 'dark' | 'warm';
}) {
  const strict = Boolean(minimalBlue || strictPublicData);
  if (page === 'compliance') {
    return <ComplianceUpfsdaPage data={data} minimalBlue={strict} tone={tone} />;
  }
  if (page === 'privacy-policy') {
    return <PrivacyPolicyPage data={data} minimalBlue={strict} tone={tone} />;
  }
  if (page === 'contact') {
    return <ContactUsPage data={data} minimalBlue={strict} tone={tone} />;
  }
  return null;
}
