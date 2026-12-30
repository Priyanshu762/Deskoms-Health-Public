import { authorizedPreview, portalOrigin, previewMode } from './engine/preview.js';
import * as React from 'react';
import { TEMPLATE_IDS } from './shared/config.js';
import type { PublicPharmacySiteData } from './shared/types.js';
import { TemplateRenderer } from './engine/TemplateRenderer.js';
import { loadPharmacySiteData } from './services/pharmacy-data.js';

export function App() {
  const [data, setData] = React.useState<PublicPharmacySiteData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const isPreviewMode = previewMode();
  const [session, reset] = React.useReducer(value => value + 1, 0);
  React.useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const clear = () => {
      active = false;
      controller.abort();
      setData(null);
      setLoading(true);
    };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) reset(); };
    const onMessage = (event: MessageEvent) => {
      if (active && authorizedPreview(event) && TEMPLATE_IDS.includes(event.data.payload.website.templateId)) {
        setData(event.data.payload);
      }
    };
    window.addEventListener('pagehide', clear);
    window.addEventListener('pageshow', restore);
    if (isPreviewMode) {
      setLoading(false);
      window.addEventListener('message', onMessage);
      window.parent.postMessage({ type: 'DESKOMS_PREVIEW_READY' }, portalOrigin);
    } else {
      loadPharmacySiteData(controller.signal).then(site => {
        if (active) { setData(site); setLoading(false); }
      });
    }
    return () => {
      active = false;
      controller.abort();
      window.removeEventListener('message', onMessage);
      window.removeEventListener('pagehide', clear);
      window.removeEventListener('pageshow', restore);
    };
  }, [isPreviewMode, session]);

  React.useEffect(() => {
    if (isPreviewMode) {
      if (!data) {
        document.title = 'Website Preview | DeskOMS Healthcare';
      }
      return;
    }
    if (!data) {
      document.title = loading ? 'Loading Pharmacy Website…' : 'Website Not Configured';
      return;
    }
    const description = document.createElement('meta');
    description.name = 'description';
    description.content = data.pharmacy.description || data.website.heroSubtitle || data.pharmacy.name;
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = data.website.publicUrl;
    const icon = document.createElement('link');
    icon.rel = 'icon';
    const logo = data.pharmacy.logoUrl;
    if (logo && /^https:\/\//i.test(logo)) {
      icon.href = logo;
      document.head.append(icon);
    }
    document.head.append(description, canonical);
    return () => {
      description.remove(); canonical.remove(); icon.remove();
      document.title = 'Pharmacy Website';
    };
  }, [data, loading, isPreviewMode]);

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading pharmacy website"
        className="min-h-screen bg-slate-50"
      >
        <span className="sr-only">Loading pharmacy website...</span>
        <div className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="skeleton-shimmer h-10 w-10 rounded-lg" />
              <div className="space-y-2">
                <div className="skeleton-shimmer h-4 w-44 rounded" />
                <div className="skeleton-shimmer h-3 w-28 rounded" />
              </div>
            </div>
            <div className="hidden sm:flex gap-3">
              <div className="skeleton-shimmer h-4 w-16 rounded" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
            </div>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
            <div className="skeleton-shimmer h-5 w-36 rounded-full" />
            <div className="skeleton-shimmer h-9 w-72 max-w-full rounded-lg" />
            <div className="skeleton-shimmer h-4 w-96 max-w-full rounded" />
            <div className="flex gap-3 pt-2">
              <div className="skeleton-shimmer h-10 w-36 rounded-lg" />
              <div className="skeleton-shimmer h-10 w-36 rounded-lg" />
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="skeleton-shimmer h-32 rounded-xl" />
            <div className="skeleton-shimmer h-32 rounded-xl" />
            <div className="skeleton-shimmer h-32 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center space-y-3">
          <h1 className="text-base font-semibold text-slate-900">
            {isPreviewMode ? 'Waiting for Preview Payload...' : 'Website Not Configured'}
          </h1>
          <p className="text-sm text-slate-500">
            {isPreviewMode
              ? 'Ready to receive live preview data from the DeskOMS Healthcare Admin Portal.'
              : 'This address does not have an available public website.'}
          </p>
          {!isPreviewMode ? (
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                reset();
              }}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <TemplateRenderer
      key={`${data.pharmacy.id}:${data.website.templateId}`}
      data={data}
      enableStockPagination
    />
  );
}
