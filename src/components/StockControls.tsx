import * as React from 'react';
import { Download, Loader2, RefreshCw } from 'lucide-react';
import type { PublicStockContextValue } from '../engine/PublicStockContext.js';

export function DownloadStockPdfButton({
  stock,
  tone = 'light',
  accentColor,
  compact = false,
}: {
  stock: Pick<
    PublicStockContextValue,
    'downloadPdf' | 'pdfDownloading' | 'pdfError' | 'pdfDisabledReason'
  >;
  tone?: 'light' | 'dark' | 'warm';
  accentColor?: string;
  compact?: boolean;
}) {
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';
  const disabled = Boolean(stock.pdfDisabledReason) || stock.pdfDownloading;

  const baseCls = isDark
    ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
    : isWarm
      ? 'border-amber-900/25 bg-amber-50 text-amber-950 hover:bg-amber-100'
      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={disabled}
        title={stock.pdfDisabledReason ?? 'Download the complete medicine stock list as PDF'}
        onClick={() => void stock.downloadPdf()}
        style={
          !disabled && accentColor && !isDark
            ? { borderColor: `${accentColor}55`, color: accentColor }
            : undefined
        }
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
        } ${baseCls}`}
      >
        {stock.pdfDownloading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{stock.pdfDownloading ? 'Preparing PDF...' : 'Download Stock PDF'}</span>
      </button>
      {stock.pdfError ? (
        <span role="alert" className="text-[11px] font-medium text-red-600">
          {stock.pdfError}
        </span>
      ) : null}
    </div>
  );
}

export function InfiniteScrollSentinel({
  stock,
  tone = 'light',
}: {
  stock: Pick<
    PublicStockContextValue,
    | 'items'
    | 'totalMatching'
    | 'totalListed'
    | 'hasNextPage'
    | 'isFetchingNextPage'
    | 'isLoading'
    | 'isError'
    | 'errorMessage'
    | 'fetchNextPage'
    | 'refetch'
    | 'isPaginated'
  >;
  tone?: 'light' | 'dark' | 'warm';
}) {
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const isDark = tone === 'dark';
  const isWarm = tone === 'warm';

  React.useEffect(() => {
    if (!stock.isPaginated || !stock.hasNextPage || stock.isFetchingNextPage || stock.isError) {
      return;
    }
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          stock.fetchNextPage();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [stock.isPaginated, stock.hasNextPage, stock.isFetchingNextPage, stock.isError, stock.fetchNextPage]);

  if (!stock.isPaginated && stock.totalMatching === 0) return null;

  const mutedCls = isDark ? 'text-slate-400' : isWarm ? 'text-stone-500' : 'text-slate-500';
  const btnCls = isDark
    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
    : isWarm
      ? 'border-amber-900/20 bg-white text-stone-800 hover:bg-amber-50'
      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50';

  return (
    <div
      ref={sentinelRef}
      className="flex flex-col items-center justify-center gap-2.5 pt-3 text-center"
    >
      {stock.isLoading ? (
        <p className={`inline-flex items-center gap-2 text-xs font-medium ${mutedCls}`}>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Loading medicines...
        </p>
      ) : stock.isError ? (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span role="alert" className="text-red-600 font-medium">
            {stock.errorMessage || 'Unable to load medicines.'}
          </span>
          <button
            type="button"
            onClick={() => stock.refetch()}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${btnCls}`}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : stock.totalMatching > 0 ? (
        <>
          <p role="status" className={`text-xs ${mutedCls}`}>
            Showing {stock.items.length} of {stock.totalMatching}
            {stock.totalMatching !== stock.totalListed ? ` matching (${stock.totalListed} listed)` : ' medicines'}
          </p>
          {stock.hasNextPage ? (
            <button
              type="button"
              disabled={stock.isFetchingNextPage}
              onClick={() => stock.fetchNextPage()}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${btnCls}`}
            >
              {stock.isFetchingNextPage ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Loading more medicines...
                </>
              ) : (
                'Load More Medicines'
              )}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
