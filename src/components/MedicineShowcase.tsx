import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MedicineDisplayStyle } from '../shared/config.js';
import type { PublicMedicineItem } from '../shared/types.js';
import { safeCloudinaryImage } from '../lib/image.js';
import { usePublicMedicines } from '../engine/PublicStockContext.js';
import { usePublicPage } from '../engine/PublicRouterContext.js';

function getDiscountPct(mrp?: number, sellingPrice?: number): number | null {
  if (
    typeof mrp !== 'number' ||
    typeof sellingPrice !== 'number' ||
    !Number.isFinite(mrp) ||
    !Number.isFinite(sellingPrice) ||
    mrp <= 0 ||
    sellingPrice < 0 ||
    sellingPrice >= mrp
  ) {
    return null;
  }
  const pct = Math.round(((mrp - sellingPrice) / mrp) * 100);
  return pct > 0 ? pct : null;
}

function formatPriceNumber(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

function ShowcasePrice({
  mrp,
  sellingPrice,
  tone,
}: {
  mrp?: number;
  sellingPrice?: number;
  tone: 'light' | 'dark' | 'warm';
}) {
  const discount = getDiscountPct(mrp, sellingPrice);
  const dark = tone === 'dark';

  if (discount !== null && typeof mrp === 'number' && typeof sellingPrice === 'number') {
    return (
      <div className="space-y-0.5 leading-snug">
        <p className="text-xs line-through text-slate-400">₹{mrp.toFixed(2)}</p>
        <p
          className={`text-sm font-bold flex flex-wrap items-baseline gap-1.5 ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          <span>₹{formatPriceNumber(sellingPrice)}</span>
          <span className={`text-xs font-semibold ${dark ? 'text-rose-400' : 'text-rose-500'}`}>
            {discount}% OFF
          </span>
        </p>
      </div>
    );
  }

  if (typeof sellingPrice === 'number' && Number.isFinite(sellingPrice) && typeof mrp !== 'number') {
    return (
      <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
        ₹{formatPriceNumber(sellingPrice)}
      </p>
    );
  }

  if (typeof mrp === 'number' && Number.isFinite(mrp)) {
    return (
      <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
        MRP ₹{formatPriceNumber(mrp)}
      </p>
    );
  }

  return (
    <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
      Check price
    </p>
  );
}

function ProductCard({
  item,
  tone,
  className = '',
}: {
  item: PublicMedicineItem;
  tone: 'light' | 'dark' | 'warm';
  className?: string;
}) {
  const dark = tone === 'dark';
  const warm = tone === 'warm';
  const imgUrl = safeCloudinaryImage(item.imageUrl);
  const title = item.brandName?.trim() || item.name;

  return (
    <article className={`group flex flex-col gap-2.5 ${className}`}>
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-xl border transition-shadow duration-150 group-hover:shadow-md flex items-center justify-center ${
          dark
            ? 'border-slate-700 bg-white'
            : warm
              ? 'border-amber-900/15 bg-white'
              : 'border-slate-200/90 bg-white'
        }`}
      >
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="text-xs text-slate-400">No image</span>
        )}

        {item.availabilityStatus === 'LOW_STOCK' ? (
          <span className="absolute left-2 top-2 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
            Low Stock
          </span>
        ) : item.availabilityStatus === 'OUT_OF_STOCK' ? (
          <span className="absolute left-2 top-2 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-semibold text-red-700">
            Out of Stock
          </span>
        ) : null}
      </div>

      <div className="space-y-1 min-w-0">
        <h3
          className={`text-sm font-semibold leading-snug line-clamp-2 min-h-[2.5em] ${
            dark ? 'text-slate-100' : warm ? 'text-stone-900' : 'text-slate-900'
          }`}
          title={title}
        >
          {title}
        </h3>
        <ShowcasePrice mrp={item.mrp} sellingPrice={item.sellingPrice} tone={tone} />
      </div>
    </article>
  );
}

function ProductCarousel({
  items,
  tone,
  heading,
}: {
  items: PublicMedicineItem[];
  tone: 'light' | 'dark' | 'warm';
  heading?: string;
}) {
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  const syncArrows = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  React.useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncArrows();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncArrows) : null;
    ro?.observe(el);
    window.addEventListener('resize', syncArrows);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncArrows);
    };
  }, [items.length, syncArrows]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, Math.round(el.clientWidth * 0.78)), behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <div className="relative space-y-3">
      {heading ? (
        <h3
          className={`text-base font-bold ${
            tone === 'dark' ? 'text-white' : tone === 'warm' ? 'text-stone-900' : 'text-slate-900'
          }`}
        >
          {heading}
        </h3>
      ) : null}

      <div className="relative">
        <div
          ref={scrollerRef}
          onScroll={syncArrows}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, idx) => (
            <ProductCard
              key={`${item.name}-${item.serialNumber ?? idx}-${idx}`}
              item={item}
              tone={tone}
              className="w-[162px] sm:w-[178px] shrink-0"
            />
          ))}
        </div>

        {canPrev ? (
          <button
            type="button"
            aria-label="Scroll products left"
            onClick={() => scrollByDir(-1)}
            className="hidden sm:flex absolute left-0 top-[34%] -translate-y-1/2 -translate-x-2 h-9 w-9 items-center justify-center rounded-full bg-slate-800/90 text-white shadow-lg hover:bg-slate-900 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        {canNext ? (
          <button
            type="button"
            aria-label="Scroll products right"
            onClick={() => scrollByDir(1)}
            className="hidden sm:flex absolute right-0 top-[34%] -translate-y-1/2 translate-x-2 h-9 w-9 items-center justify-center rounded-full bg-slate-800/90 text-white shadow-lg hover:bg-slate-900 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ProductGrid({
  items,
  tone,
}: {
  items: PublicMedicineItem[];
  tone: 'light' | 'dark' | 'warm';
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {items.map((item, idx) => (
        <ProductCard
          key={`${item.name}-${item.serialNumber ?? idx}-${idx}`}
          item={item}
          tone={tone}
        />
      ))}
    </div>
  );
}

function CompactCards({
  items,
  tone,
}: {
  items: PublicMedicineItem[];
  tone: 'light' | 'dark' | 'warm';
}) {
  const dark = tone === 'dark';
  const warm = tone === 'warm';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {items.map((item, idx) => {
        const imgUrl = safeCloudinaryImage(item.imageUrl);
        const title = item.brandName?.trim() || item.name;
        return (
          <article
            key={`${item.name}-${item.serialNumber ?? idx}-${idx}`}
            className={`flex items-center gap-3.5 rounded-xl border p-3 ${
              dark
                ? 'border-slate-800 bg-slate-900/80'
                : warm
                  ? 'border-amber-900/15 bg-white'
                  : 'border-slate-200 bg-white'
            }`}
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white flex items-center justify-center">
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full object-contain p-1.5"
                />
              ) : (
                <span className="text-[10px] text-slate-400">No image</span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3
                  className={`text-sm font-semibold truncate ${
                    dark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {title}
                </h3>
                {item.availabilityStatus === 'LOW_STOCK' ? (
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    Low Stock
                  </span>
                ) : item.availabilityStatus === 'OUT_OF_STOCK' ? (
                  <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                    Out of Stock
                  </span>
                ) : null}
              </div>
              {item.genericName || item.packing ? (
                <p className={`text-xs truncate ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {[item.genericName, item.packing].filter(Boolean).join(' · ')}
                </p>
              ) : null}
              <ShowcasePrice mrp={item.mrp} sellingPrice={item.sellingPrice} tone={tone} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

/**
 * Shared showcase wrapper that enables all 5 medicine display styles
 * across every pharmacy website template while preserving UP stock disclosures.
 */
export function MedicineShowcase({
  medicines,
  tone = 'light',
  overrideStyle,
  children,
}: {
  medicines: PublicMedicineItem[];
  tone?: 'light' | 'dark' | 'warm';
  overrideStyle?: MedicineDisplayStyle;
  children: React.ReactNode;
}) {
  const ctx = usePublicMedicines(medicines);
  const { upPharmacy } = usePublicPage();

  const style: MedicineDisplayStyle = overrideStyle ?? ctx.displayStyle ?? 'table';
  const hideOutOfStock = Boolean(ctx.hideOutOfStock);

  const isFiltered = Boolean(ctx.query.trim()) || ctx.statusFilter !== 'ALL';
  const showcaseSource =
    style === 'spotlight-list'
      ? ctx.featuredMedicines.length > 0
        ? ctx.featuredMedicines
        : medicines
      : ctx.isFeaturedQuery && style === ctx.displayStyle
        ? ctx.isLoading && !isFiltered && ctx.featuredMedicines.length > 0
          ? ctx.featuredMedicines
          : medicines
        : !isFiltered && ctx.featuredMedicines.length > 0
          ? ctx.featuredMedicines
          : medicines;

  const showcaseItems = React.useMemo(() => {
    const q = ctx.query.trim().toLowerCase();
    return showcaseSource.filter((m) => {
      if (!m.showOnWebsite || !safeCloudinaryImage(m.imageUrl)) return false;
      if (hideOutOfStock && m.availabilityStatus === 'OUT_OF_STOCK') return false;
      if (style !== 'spotlight-list' && ctx.statusFilter !== 'ALL' && m.availabilityStatus !== ctx.statusFilter) {
        return false;
      }
      if (style !== 'spotlight-list' && q) {
        const hay = [m.name, m.brandName, m.genericName, m.category, m.packing]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [showcaseSource, hideOutOfStock, style, ctx.statusFilter, ctx.query]);

  if (style === 'table') {
    return <>{children}</>;
  }

  if (style === 'spotlight-list') {
    return (
      <div className="space-y-6">
        {showcaseItems.length > 0 ? (
          <ProductCarousel items={showcaseItems} tone={tone} heading="Featured Products" />
        ) : null}
        {children}
      </div>
    );
  }

  const emptyNote = (
    <div
      className={`rounded-xl border border-dashed p-6 text-center text-sm ${
        tone === 'dark'
          ? 'border-slate-700 text-slate-400'
          : tone === 'warm'
            ? 'border-amber-900/20 text-stone-500'
            : 'border-slate-200 text-slate-500'
      }`}
    >
      No featured products matched your filter. Please contact the pharmacy for availability.
    </div>
  );

  const visualSection =
    showcaseItems.length === 0 ? (
      emptyNote
    ) : style === 'carousel' ? (
      <ProductCarousel items={showcaseItems} tone={tone} />
    ) : style === 'grid' ? (
      <ProductGrid items={showcaseItems} tone={tone} />
    ) : (
      <CompactCards items={showcaseItems} tone={tone} />
    );

  // UP compliance pharmacies always keep the full stock disclosure register visible beneath showcase cards.
  if (upPharmacy) {
    return (
      <div className="space-y-6">
        {visualSection}
        <div className="space-y-2">
          <h3 className={`text-sm font-bold ${tone === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            Full Stock Disclosure Register
          </h3>
          {children}
        </div>
      </div>
    );
  }

  return visualSection;
}
