import { stateCode } from '../shared/healthcare.js';
import { ClinicalProfilePage } from '../pages/ClinicalProfilePage.js';
import * as React from 'react';
import type { TemplateId } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import { TEMPLATE_REGISTRY } from '../templates/pharmacy/index.js';
import { ClinicTemplate } from '../templates/clinic/index.js';
import { DiagnosticsTemplate } from '../templates/diagnostics/index.js';
import { PublicRouterProvider, type PublicPage } from './PublicRouterContext.js';

export { TEMPLATE_REGISTRY };

export function TemplateRenderer({
  data,
  overrideTemplateId,
  initialPage,
}: {
  data: PublicPharmacySiteData;
  overrideTemplateId?: TemplateId;
  initialPage?: PublicPage;
}) {
  const effectiveTemplateId = overrideTemplateId ?? data.website.templateId;
  const TemplateComponent =
    TEMPLATE_REGISTRY[effectiveTemplateId] ?? TEMPLATE_REGISTRY['classic-professional'];
  const ClinicalTemplate = data.pharmacy.businessType === 'CLINIC' ? ClinicTemplate
    : data.pharmacy.businessType === 'DIAGNOSTIC' ? DiagnosticsTemplate : ClinicalProfilePage;

  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `${data.pharmacy.name} — ${data.pharmacy.address.city}`;
    }
  }, [data.pharmacy.name, data.pharmacy.address.city]);

  return (
    <PublicRouterProvider
      initialPage={initialPage}
      upPharmacy={stateCode(data.pharmacy.address.state) === 'UP'}
      respectReducedMotion={effectiveTemplateId === 'minimal-blue' && (!data.pharmacy.businessType || data.pharmacy.businessType === 'PHARMACY')}
    >
      {data.pharmacy.businessType && data.pharmacy.businessType !== 'PHARMACY'
        ? <ClinicalTemplate data={data} templateId={effectiveTemplateId} />
        : <TemplateComponent data={data} />}
    </PublicRouterProvider>
  );
}
