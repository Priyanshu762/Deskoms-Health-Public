import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  downloadWholeStockPdf,
  fetchPublicMedicinesPage,
} from './services/pharmacy-data.js';
import {
  DownloadStockPdfButton,
  InfiniteScrollSentinel,
} from './components/StockControls.js';
import { PublicRouterProvider } from './engine/PublicRouterContext.js';
import { PublicStockProvider, usePublicMedicines } from './engine/PublicStockContext.js';
import { makeSampleSite } from '../tests/site-fixture.js';

const host = 'alpha.health.test';
function bound() {
  const site = makeSampleSite('minimal-blue', 'RETAIL');
  const siteKey = 'a'.repeat(43);
  const resolution = {
    host,
    siteKey,
    templateId: site.website.templateId,
    slug: site.pharmacy.slug,
    publicUrl: 'https://' + host,
  };
  return {
    ...site,
    pharmacy: {
      ...site.pharmacy,
      id: siteKey,
      medicineTotal: 120,
      medicinesNextCursor: 'cursor-1',
      medicinesPaginated: true,
    },
    website: { ...site.website, ...resolution },
    resolution,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('Stock PDF download and infinite-scroll helpers', () => {
  it('forwards pagination/search/status query params and rejects mismatched resolution', async () => {
    const site = bound();
    const fetchFn = vi.fn(async () =>
      Response.json({
        success: true,
        data: {
          items: site.pharmacy.medicines,
          nextCursor: 'cursor-2',
          hasMore: true,
          totalMatching: 120,
          totalListed: 120,
          countsByStatus: { IN_STOCK: 100, LOW_STOCK: 15, OUT_OF_STOCK: 5 },
          resolution: site.resolution,
        },
      }),
    );

    const page = await fetchPublicMedicinesPage({
      site,
      cursor: 'cursor-1',
      limit: 50,
      search: 'Dolo',
      status: 'IN_STOCK',
      featuredOnly: true,
      apiBase: '/api/v1',
      hostname: host,
      fetchFn,
    });
    expect(page.nextCursor).toBe('cursor-2');
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/v1/public/medicines?limit=50&cursor=cursor-1&search=Dolo&status=IN_STOCK&featuredOnly=true',
      expect.objectContaining({
        method: 'GET',
        headers: { 'x-public-site-key': site.resolution.siteKey },
        credentials: 'omit',
        redirect: 'error',
      }),
    );

    const wrongBinding = vi.fn(async () =>
      Response.json({
        success: true,
        data: {
          items: site.pharmacy.medicines,
          nextCursor: null,
          hasMore: false,
          totalMatching: 1,
          totalListed: 1,
          countsByStatus: { IN_STOCK: 1, LOW_STOCK: 0, OUT_OF_STOCK: 0 },
          resolution: { ...site.resolution, host: 'other.health.test' },
        },
      }),
    );
    await expect(
      fetchPublicMedicinesPage({
        site,
        apiBase: '/api/v1',
        hostname: host,
        fetchFn: wrongBinding,
      }),
    ).rejects.toThrow('Unable to load more medicines');

    await expect(
      fetchPublicMedicinesPage({
        site,
        apiBase: '/api/v1',
        hostname: 'beta.health.test',
        fetchFn,
      }),
    ).rejects.toThrow('Website not configured');
  });

  it('validates PDF MIME type, parses Content-Disposition filename, and surfaces 429 errors', async () => {
    const site = bound();
    const createObjectURL = vi.fn(() => 'blob:mock-pdf');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));

    const okFetch = vi.fn(async () =>
      new Response('%PDF-1.4\n%mock', {
        status: 200,
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': 'attachment; filename="kashi-stock-2026-12-27.pdf"',
        },
      }),
    );
    const filename = await downloadWholeStockPdf(site, {
      apiBase: '/api/v1',
      hostname: host,
      fetchFn: okFetch,
    });
    expect(filename).toBe('kashi-stock-2026-12-27.pdf');
    expect(okFetch).toHaveBeenCalledWith(
      '/api/v1/public/medicines/export.pdf',
      expect.objectContaining({
        headers: { 'x-public-site-key': site.resolution.siteKey },
        credentials: 'omit',
      }),
    );

    const htmlFetch = vi.fn(async () =>
      new Response('<html>error</html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      }),
    );
    await expect(
      downloadWholeStockPdf(site, {
        apiBase: '/api/v1',
        hostname: host,
        fetchFn: htmlFetch,
      }),
    ).rejects.toThrow('invalid PDF response');

    const rateLimitFetch = vi.fn(async () => new Response(null, { status: 429 }));
    await expect(
      downloadWholeStockPdf(site, {
        apiBase: '/api/v1',
        hostname: host,
        fetchFn: rateLimitFetch,
      }),
    ).rejects.toThrow('Too many PDF downloads');
  });

  it('renders DownloadStockPdfButton states accurately', () => {
    const idleHtml = renderToStaticMarkup(
      <DownloadStockPdfButton
        stock={{
          downloadPdf: async () => {},
          pdfDownloading: false,
          pdfError: null,
          pdfDisabledReason: null,
        }}
      />,
    );
    expect(idleHtml).toContain('Download Stock PDF');
    expect(idleHtml).not.toContain('disabled=""');

    const disabledHtml = renderToStaticMarkup(
      <DownloadStockPdfButton
        stock={{
          downloadPdf: async () => {},
          pdfDownloading: false,
          pdfError: null,
          pdfDisabledReason: 'Stock PDF download is available on the live published website.',
        }}
      />,
    );
    expect(disabledHtml).toContain('disabled=""');
    expect(disabledHtml).toContain('Stock PDF download is available on the live published website.');

    const errorHtml = renderToStaticMarkup(
      <DownloadStockPdfButton
        stock={{
          downloadPdf: async () => {},
          pdfDownloading: true,
          pdfError: 'Too many PDF downloads.',
          pdfDisabledReason: null,
        }}
      />,
    );
    expect(errorHtml).toContain('Preparing PDF...');
    expect(errorHtml).toContain('role="alert"');
    expect(errorHtml).toContain('Too many PDF downloads.');
  });

  it('renders InfiniteScrollSentinel count, load-more button, loading, and retry states', () => {
    const base = {
      items: makeSampleSite('minimal-blue').pharmacy.medicines.slice(0, 1),
      totalMatching: 120,
      totalListed: 120,
      hasNextPage: true,
      isFetchingNextPage: false,
      isLoading: false,
      isError: false,
      errorMessage: null,
      fetchNextPage: () => {},
      refetch: () => {},
      isPaginated: true,
    };

    const html = renderToStaticMarkup(<InfiniteScrollSentinel stock={base} />);
    expect(html).toContain('Showing 1 of 120 medicines');
    expect(html).toContain('Load More Medicines');

    const loadingHtml = renderToStaticMarkup(
      <InfiniteScrollSentinel stock={{ ...base, isLoading: true }} />,
    );
    expect(loadingHtml).toContain('Loading medicines...');

    const fetchingNextHtml = renderToStaticMarkup(
      <InfiniteScrollSentinel stock={{ ...base, isFetchingNextPage: true }} />,
    );
    expect(fetchingNextHtml).toContain('Loading more medicines...');

    const errorHtml = renderToStaticMarkup(
      <InfiniteScrollSentinel
        stock={{ ...base, isError: true, errorMessage: 'Network down' }}
      />,
    );
    expect(errorHtml).toContain('Network down');
    expect(errorHtml).toContain('Retry');

    const filteredHtml = renderToStaticMarkup(
      <InfiniteScrollSentinel stock={{ ...base, totalMatching: 12, hasNextPage: false }} />,
    );
    expect(filteredHtml).toContain('Showing 1 of 12 matching (120 listed)');
    expect(filteredHtml).not.toContain('Load More Medicines');
  });

  it('seeds TanStack Query initial page and disables PDF download in preview mode', () => {
    const site = bound();
    const previewUrl = new URL('http://localhost:5175/?preview=1');
    vi.stubGlobal('window', {
      location: {
        origin: previewUrl.origin,
        pathname: previewUrl.pathname,
        search: previewUrl.search,
        hash: '',
        hostname: 'localhost',
        host: 'localhost:5175',
        port: '5175',
      },
      parent: {},
      self: {},
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    const queryClient = new QueryClient();
    function Probe() {
      const stock = usePublicMedicines(site.pharmacy.medicines);
      return (
        <div>
          <span data-total={stock.totalListed}>{stock.items.length}</span>
          <DownloadStockPdfButton stock={stock} />
          <InfiniteScrollSentinel stock={stock} />
        </div>
      );
    }

    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <PublicRouterProvider upPharmacy>
          <PublicStockProvider data={site} enablePagination pageSize={50}>
            <Probe />
          </PublicStockProvider>
        </PublicRouterProvider>
      </QueryClientProvider>,
    );
    expect(html).toContain('data-total="120"');
    expect(html).toContain('Stock PDF download is available on the live published website.');
    expect(html).toContain('disabled=""');
  });
});
