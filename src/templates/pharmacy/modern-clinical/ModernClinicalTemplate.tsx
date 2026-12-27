import { useMemo, type CSSProperties } from 'react';
import { usePublicPage } from '../../../engine/PublicRouterContext.js';
import type { TemplateProps } from '../../../types/index.js';
import { HomePage } from './HomePage.js';
import {
  AboutPage,
  CompliancePage,
  ContactPage,
  PharmacistsPage,
  PrivacyPage,
  ServicesPage,
} from './InnerPages.js';
import { EditorialFooter, EditorialHeader } from './Layout.js';
import { MedicinesPage } from './MedicineDirectory.js';
import { resolveTemplate03Palette, sanitizeSiteForTemplate03 } from './helpers.js';
import './modern-clinical.css';

export function ModernClinicalTemplate({ data: rawData }: TemplateProps) {
  const data = useMemo(() => sanitizeSiteForTemplate03(rawData), [rawData]);
  const palette = useMemo(() => resolveTemplate03Palette(data.website), [data.website]);
  const { currentPage } = usePublicPage();

  return (
    <div
      className="mc03"
      style={
        {
          '--mc-plum': palette.plum,
          '--mc-teal': palette.teal,
        } as CSSProperties
      }
    >
      <EditorialHeader data={data} />

      <main id="top" className="mc-main">
        {currentPage === 'medicines' ? (
          <MedicinesPage data={data} />
        ) : currentPage === 'about' ? (
          <AboutPage data={data} />
        ) : currentPage === 'services' ? (
          <ServicesPage data={data} />
        ) : currentPage === 'pharmacists' ? (
          <PharmacistsPage data={data} />
        ) : currentPage === 'compliance' ? (
          <CompliancePage data={data} />
        ) : currentPage === 'contact' ? (
          <ContactPage data={data} />
        ) : currentPage === 'privacy-policy' ? (
          <PrivacyPage data={data} />
        ) : (
          <HomePage data={data} />
        )}
      </main>

      <EditorialFooter data={data} />
    </div>
  );
}
