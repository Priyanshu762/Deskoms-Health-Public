import { stateCode } from '../shared/healthcare.js';
import { ClinicalProfilePage } from '../pages/ClinicalProfilePage.js';
import type { TemplateId } from '../shared/config.js';
import type { PublicPharmacySiteData } from '../shared/types.js';
import { TEMPLATE_REGISTRY } from '../templates/pharmacy/index.js';
import { ClinicTemplate } from '../templates/clinic/index.js';
import { DiagnosticsTemplate } from '../templates/diagnostics/index.js';
import { PublicRouterProvider, type PublicPage } from './PublicRouterContext.js';
import { PublicStockProvider } from './PublicStockContext.js';

export { TEMPLATE_REGISTRY };

export function TemplateRenderer({
  data,
  overrideTemplateId,
  initialPage,
  enableStockPagination = false,
}: {
  data: PublicPharmacySiteData;
  overrideTemplateId?: TemplateId;
  initialPage?: PublicPage;
  enableStockPagination?: boolean;
}) {
  const effectiveTemplateId = overrideTemplateId ?? data.website.templateId;
  const TemplateComponent =
    TEMPLATE_REGISTRY[effectiveTemplateId] ?? TEMPLATE_REGISTRY['classic-professional'];
  const ClinicalTemplate = data.pharmacy.businessType === 'CLINIC' ? ClinicTemplate
    : data.pharmacy.businessType === 'DIAGNOSTIC' ? DiagnosticsTemplate : ClinicalProfilePage;

  const siteTitle = [data.pharmacy.name, data.pharmacy.address.city].filter(Boolean).join(' — ');
  const missingDisclosures = data.missingDisclosures ?? [];

  const isPharmacy = !data.pharmacy.businessType || data.pharmacy.businessType === 'PHARMACY';
  return (
    <PublicRouterProvider
      initialPage={initialPage}
      siteTitle={siteTitle}
      upPharmacy={stateCode(data.pharmacy.address.state) === 'UP'}
      enableExtendedPages={effectiveTemplateId === 'modern-clinical' && isPharmacy}
      respectReducedMotion={
        (effectiveTemplateId === 'minimal-blue' || effectiveTemplateId === 'modern-clinical') &&
        isPharmacy
      }
    >
      {missingDisclosures.length > 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
        >
          <div className="max-w-6xl mx-auto flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-semibold">Some store details are missing:</span>
            <span>
              {missingDisclosures.map((item, idx) => (
                <span key={item.id}>
                  {idx > 0 ? ' · ' : ''}
                  <strong>{item.title}</strong> ({item.explanation})
                </span>
              ))}
            </span>
          </div>
        </div>
      ) : null}
      <PublicStockProvider data={data} enablePagination={enableStockPagination}>
        {data.pharmacy.businessType && data.pharmacy.businessType !== 'PHARMACY'
          ? <ClinicalTemplate data={data} templateId={effectiveTemplateId} />
          : <TemplateComponent data={data} />}
      </PublicStockProvider>
    </PublicRouterProvider>
  );
}
