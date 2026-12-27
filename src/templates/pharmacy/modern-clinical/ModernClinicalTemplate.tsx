import { useMemo, type CSSProperties } from 'react';
import { PublicSubpageContent } from '../../../components/PublicPageChrome.js';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import {
  ContactAndQrSection,
  FooterSection,
  PharmacyInfoSection,
} from './ComplianceAndContact.js';
import { HeaderAndHero } from './HeroAndTrust.js';
import { MedicineDirectory } from './MedicineDirectory.js';
import { sanitizeSiteForTemplate03 } from './helpers.js';
import './modern-clinical.css';

export function ModernClinicalTemplate({ data: rawData }: TemplateProps) {
  const data = useMemo(() => sanitizeSiteForTemplate03(rawData), [rawData]);
  const { website: w } = data;
  const { currentPage } = usePublicPage();

  return (
    <div
      className="mc03"
      style={
        {
          '--mc-brand': w.primaryColor,
          '--mc-accent': w.accentColor,
        } as CSSProperties
      }
    >
      <HeaderAndHero data={data} />

      <main id="top">
        {currentPage === 'home' ? (
          <>
            <MedicineDirectory data={data} />
            <PharmacyInfoSection data={data} />
            <ContactAndQrSection data={data} />
          </>
        ) : (
          <PublicSubpageContent
            data={data}
            page={currentPage}
            tone="light"
            strictPublicData
          />
        )}
      </main>

      <FooterSection data={data} />
    </div>
  );
}
