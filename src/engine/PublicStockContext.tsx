import * as React from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import type { MedicineDisplayStyle } from '../shared/config.js';
import type {
  PublicMedicineCounts,
  PublicMedicineItem,
  PublicPharmacySiteData,
} from '../shared/types.js';
import {
  downloadWholeStockPdf,
  fetchPublicMedicinesPage,
  type LiveSite,
} from '../services/pharmacy-data.js';
import { usePublicPage } from './PublicRouterContext.js';

export const PUBLIC_MEDICINE_PAGE_SIZE = 50;

export interface PublicStockContextValue {
  items: PublicMedicineItem[];
  featuredMedicines: PublicMedicineItem[];
  displayStyle: MedicineDisplayStyle;
  hideOutOfStock: boolean;
  isFeaturedQuery: boolean;
  query: string;
  setQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  totalListed: number;
  totalMatching: number;
  countsByStatus: PublicMedicineCounts;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  fetchNextPage: () => void;
  refetch: () => void;
  downloadPdf: () => Promise<void>;
  pdfDownloading: boolean;
  pdfError: string | null;
  pdfDisabledReason: string | null;
  isPaginated: boolean;
}

const PublicStockContext = React.createContext<PublicStockContextValue | null>(null);

function filterLocalMedicines(
  medicines: PublicMedicineItem[],
  query: string,
  statusFilter: string,
  hideOutOfStock = false,
  featuredOnly = false,
): PublicMedicineItem[] {
  const q = query.trim().toLowerCase();
  return medicines.filter((m) => {
    if (featuredOnly && (!m.showOnWebsite || !m.imageUrl)) return false;
    if (statusFilter !== 'ALL') {
      if (m.availabilityStatus !== statusFilter) return false;
    } else if (hideOutOfStock && m.availabilityStatus === 'OUT_OF_STOCK') {
      return false;
    }
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      (m.brandName?.toLowerCase().includes(q) ?? false) ||
      (m.genericName?.toLowerCase().includes(q) ?? false) ||
      (m.strength?.toLowerCase().includes(q) ?? false) ||
      (m.category?.toLowerCase().includes(q) ?? false) ||
      (m.storageCondition?.toLowerCase().includes(q) ?? false) ||
      (m.packing?.toLowerCase().includes(q) ?? false) ||
      (m.units?.toLowerCase().includes(q) ?? false) ||
      (m.batchNo?.toLowerCase().includes(q) ?? false) ||
      (m.manufacturer?.toLowerCase().includes(q) ?? false)
    );
  });
}

function computeCounts(medicines: PublicMedicineItem[]): PublicMedicineCounts {
  return medicines.reduce<PublicMedicineCounts>(
    (acc, m) => {
      if (m.availabilityStatus in acc) {
        acc[m.availabilityStatus] += 1;
      }
      return acc;
    },
    { IN_STOCK: 0, LOW_STOCK: 0, OUT_OF_STOCK: 0 },
  );
}

function useDebouncedValue(value: string, delayMs: number): string {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    if (!value.trim()) {
      setDebounced('');
      return;
    }
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function PaginatedStockProvider({
  data,
  pageSize,
  children,
}: {
  data: PublicPharmacySiteData;
  pageSize: number;
  children: React.ReactNode;
}) {
  const { isPreviewMode, upPharmacy } = usePublicPage();
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [pdfDownloading, setPdfDownloading] = React.useState(false);
  const [pdfError, setPdfError] = React.useState<string | null>(null);

  const liveSite = data as Partial<LiveSite>;
  const hasLiveBinding = Boolean(!isPreviewMode && liveSite.resolution?.siteKey);
  const debouncedQuery = useDebouncedValue(query, hasLiveBinding ? 300 : 0);
  const displayStyle: MedicineDisplayStyle = data.website.medicineDisplayStyle ?? 'table';
  const hideOutOfStock = Boolean(data.website.hideOutOfStock);
  const isFeaturedQuery =
    !upPharmacy &&
    (displayStyle === 'carousel' || displayStyle === 'grid' || displayStyle === 'compact-cards');

  const featuredMedicines = React.useMemo(() => {
    const source = data.pharmacy.featuredMedicines?.length
      ? data.pharmacy.featuredMedicines
      : data.pharmacy.medicines.filter((m) => m.showOnWebsite && m.imageUrl);
    return hideOutOfStock
      ? source.filter((m) => m.availabilityStatus !== 'OUT_OF_STOCK')
      : source;
  }, [data.pharmacy.featuredMedicines, data.pharmacy.medicines, hideOutOfStock]);

  const defaultCounts = React.useMemo(
    () => data.pharmacy.medicineCounts ?? computeCounts(data.pharmacy.medicines),
    [data.pharmacy.medicineCounts, data.pharmacy.medicines],
  );
  const defaultTotal = data.pharmacy.medicineTotal ?? data.pharmacy.medicines.length;

  const isDefaultUnfiltered = debouncedQuery.trim() === '' && statusFilter === 'ALL';
  const useInitialServerPage = Boolean(
    hasLiveBinding && isDefaultUnfiltered && !isFeaturedQuery && data.pharmacy.medicinesPaginated,
  );

  const infinite = useInfiniteQuery({
    queryKey: [
      'public-medicines',
      hasLiveBinding ? liveSite.resolution!.host : 'preview',
      hasLiveBinding ? liveSite.resolution!.siteKey : data.pharmacy.id,
      debouncedQuery.trim(),
      statusFilter,
      hideOutOfStock,
      isFeaturedQuery,
      pageSize,
    ],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam, signal }) => {
      if (hasLiveBinding) {
        return fetchPublicMedicinesPage({
          site: data,
          cursor: pageParam,
          limit: pageSize,
          search: debouncedQuery.trim(),
          status: statusFilter,
          featuredOnly: isFeaturedQuery,
          signal,
        });
      }
      const matched = filterLocalMedicines(
        data.pharmacy.medicines,
        debouncedQuery,
        statusFilter,
        hideOutOfStock,
        isFeaturedQuery,
      );
      const offset = pageParam ? Math.max(0, Number.parseInt(pageParam, 10) || 0) : 0;
      const slice = matched.slice(offset, offset + pageSize);
      const nextOffset = offset + slice.length;
      const hasMore = nextOffset < matched.length;
      return {
        items: slice,
        nextCursor: hasMore ? String(nextOffset) : null,
        hasMore,
        totalMatching: matched.length,
        totalListed: defaultTotal,
        countsByStatus: defaultCounts,
        resolution: liveSite.resolution ?? {
          host: 'preview',
          siteKey: data.pharmacy.id,
          slug: data.pharmacy.slug,
          templateId: data.website.templateId,
          publicUrl: data.website.publicUrl,
        },
      };
    },
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
    initialData: useInitialServerPage
      ? {
          pages: [
            {
              items: data.pharmacy.medicines,
              nextCursor: data.pharmacy.medicinesNextCursor ?? null,
              hasMore: Boolean(data.pharmacy.medicinesNextCursor),
              totalMatching: defaultTotal,
              totalListed: defaultTotal,
              countsByStatus: defaultCounts,
              resolution: liveSite.resolution!,
            },
          ],
          pageParams: [null],
        }
      : undefined,
  });

  const items = React.useMemo(
    () => infinite.data?.pages.flatMap((page) => page.items) ?? [],
    [infinite.data],
  );
  const firstPage = infinite.data?.pages[0];
  const totalListed = firstPage?.totalListed ?? defaultTotal;
  const totalMatching = firstPage?.totalMatching ?? items.length;
  const countsByStatus = firstPage?.countsByStatus ?? defaultCounts;

  const pdfDisabledReason = isPreviewMode
    ? 'Stock PDF download is available on the live published website.'
    : !hasLiveBinding
      ? 'Stock PDF download is unavailable in this view.'
      : totalListed === 0
        ? 'No medicines listed yet.'
        : null;

  const downloadPdf = React.useCallback(async () => {
    if (pdfDisabledReason || pdfDownloading) return;
    setPdfError(null);
    setPdfDownloading(true);
    try {
      await downloadWholeStockPdf(data);
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Unable to download stock PDF. Please try again.',
      );
    } finally {
      setPdfDownloading(false);
    }
  }, [data, pdfDisabledReason, pdfDownloading]);

  const value = React.useMemo<PublicStockContextValue>(
    () => ({
      items,
      featuredMedicines,
      displayStyle,
      hideOutOfStock,
      isFeaturedQuery,
      query,
      setQuery,
      statusFilter,
      setStatusFilter,
      totalListed,
      totalMatching,
      countsByStatus,
      hasNextPage: Boolean(infinite.hasNextPage),
      isFetchingNextPage: infinite.isFetchingNextPage,
      isLoading: infinite.isLoading,
      isError: infinite.isError,
      errorMessage: infinite.error instanceof Error ? infinite.error.message : null,
      fetchNextPage: () => {
        if (infinite.hasNextPage && !infinite.isFetchingNextPage) {
          void infinite.fetchNextPage();
        }
      },
      refetch: () => {
        void infinite.refetch();
      },
      downloadPdf,
      pdfDownloading,
      pdfError,
      pdfDisabledReason,
      isPaginated: true,
    }),
    [
      items,
      featuredMedicines,
      displayStyle,
      hideOutOfStock,
      isFeaturedQuery,
      query,
      statusFilter,
      totalListed,
      totalMatching,
      countsByStatus,
      infinite.hasNextPage,
      infinite.isFetchingNextPage,
      infinite.isLoading,
      infinite.isError,
      infinite.error,
      infinite.fetchNextPage,
      infinite.refetch,
      downloadPdf,
      pdfDownloading,
      pdfError,
      pdfDisabledReason,
    ],
  );

  return <PublicStockContext.Provider value={value}>{children}</PublicStockContext.Provider>;
}

export function PublicStockProvider({
  data,
  enablePagination = false,
  pageSize = PUBLIC_MEDICINE_PAGE_SIZE,
  children,
}: {
  data: PublicPharmacySiteData;
  enablePagination?: boolean;
  pageSize?: number;
  children: React.ReactNode;
}) {
  if (enablePagination) {
    return (
      <PaginatedStockProvider data={data} pageSize={pageSize}>
        {children}
      </PaginatedStockProvider>
    );
  }
  return <>{children}</>;
}

/**
 * Consumes TanStack Query infinite stock pagination when enabled (live & preview runtime),
 * or falls back synchronously to full inline filtering for static/SSR renders.
 */
export function usePublicMedicines(fallbackMedicines: PublicMedicineItem[]): PublicStockContextValue {
  const ctx = React.useContext(PublicStockContext);
  const [query, setQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');

  const filtered = React.useMemo(
    () => (ctx ? [] : filterLocalMedicines(fallbackMedicines, query, statusFilter)),
    [ctx, fallbackMedicines, query, statusFilter],
  );
  const counts = React.useMemo(
    () => (ctx ? { IN_STOCK: 0, LOW_STOCK: 0, OUT_OF_STOCK: 0 } : computeCounts(fallbackMedicines)),
    [ctx, fallbackMedicines],
  );

  if (ctx) return ctx;

  return {
    items: filtered,
    featuredMedicines: fallbackMedicines.filter((m) => m.showOnWebsite && m.imageUrl),
    displayStyle: 'table',
    hideOutOfStock: false,
    isFeaturedQuery: false,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    totalListed: fallbackMedicines.length,
    totalMatching: filtered.length,
    countsByStatus: counts,
    hasNextPage: false,
    isFetchingNextPage: false,
    isLoading: false,
    isError: false,
    errorMessage: null,
    fetchNextPage: () => {},
    refetch: () => {},
    downloadPdf: async () => {},
    pdfDownloading: false,
    pdfError: null,
    pdfDisabledReason:
      fallbackMedicines.length === 0
        ? 'No medicines listed yet.'
        : 'Stock PDF download is available on the live published website.',
    isPaginated: false,
  };
}
