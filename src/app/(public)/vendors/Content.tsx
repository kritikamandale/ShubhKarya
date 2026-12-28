'use client';

import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import useSWRInfinite from 'swr/infinite';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownUp,
  Loader2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { VendorCard, type VendorCardData } from '@/components/vendors/VendorCard';
import {
  VendorFilters,
  DEFAULT_FILTERS,
  type FilterState,
} from '@/components/vendors/VendorFilters';
import { VendorDiscoveryHero } from '@/components/vendors/VendorDiscoveryHero';
import { CategoryShowcase } from '@/components/vendors/CategoryShowcase';
import {
  NoMatchingVendors,
  VendorCardSkeleton,
  VendorServiceUnavailable,
} from '@/components/vendors/VendorStates';
import { BookingModal } from '@/components/vendors/BookingModal';
import {
  DISCOVERY_CATEGORIES,
  VENDOR_CATEGORIES,
  type DiscoveryCategory,
} from '@/lib/constants/vendorCategories';
import { occasions } from '@/lib/constants/occasions';
import { staggerContainer, fadeInUp } from '@/lib/animations';

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
  { value: 'reviews', label: 'Most Reviews' },
];

interface VendorsResponse {
  items: VendorCardData[];
  nextCursor: string | null;
  total: number;
  hasMore?: boolean;
}

class VendorsFetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function fetcher(url: string): Promise<VendorsResponse> {
  const res = await fetch(url);
  if (!res.ok) {
    let message = 'Vendor listings are temporarily unavailable. Please try again shortly.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error && res.status < 500) message = body.error;
      else if (body?.error) message = body.error;
    } catch {
      // keep default honest message
    }
    throw new VendorsFetchError(message, res.status);
  }
  return res.json() as Promise<VendorsResponse>;
}

function buildUrl(
  filters: FilterState,
  occasion: string,
  date: string,
  cursor?: string | null,
): string {
  const p = new URLSearchParams();
  if (filters.search.trim()) p.set('search', filters.search.trim());
  if (filters.category) p.set('category', filters.category);
  if (filters.city.trim()) p.set('city', filters.city.trim());
  if (filters.minPrice > 0) p.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice < 500000) p.set('maxPrice', String(filters.maxPrice));
  if (filters.minRating > 0) p.set('minRating', String(filters.minRating));
  if (filters.verified) p.set('verified', 'true');
  if (filters.sortBy !== 'relevance') p.set('sortBy', filters.sortBy);
  if (occasion) p.set('occasion', occasion);
  if (date) p.set('date', date);
  if (cursor) p.set('cursor', cursor);
  p.set('limit', '20');
  return `/api/vendors?${p.toString()}`;
}

function getSelectedCategoryKey(category: string, search: string): string {
  if (category === 'photography' && search.toLowerCase().includes('cinemat')) return 'film';
  return DISCOVERY_CATEGORIES.some((c) => c.key === category) ? category : '';
}

function formatBudgetShort(val: number): string {
  if (val >= 500000) return '₹5L+';
  if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
  return `₹${val}`;
}

export default function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = use(searchParams);
  const initialFilters: FilterState = {
    ...DEFAULT_FILTERS,
    city: query.city || '',
    category: query.category === 'film' ? 'photography' : query.category || '',
    search: query.category === 'film' ? 'cinemat' : query.search || '',
  };

  const [date, setDate] = useState(query.date || '');
  const [occasion, setOccasion] = useState(query.occasion || '');
  const [activeDate, setActiveDate] = useState(query.date || '');
  const [activeOccasion, setActiveOccasion] = useState(query.occasion || '');
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [activeFilters, setActiveFilters] = useState<FilterState>(initialFilters);
  const [showMobileFilters, setMobileFilters] = useState(false);
  const [bookingVendorId, setBookingVendorId] = useState<string | null>(null);

  const loaderRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const categoriesRef = useRef<HTMLElement | null>(null);

  // Debounce filter updates smoothly so typing feels effortless
  useEffect(() => {
    const t = setTimeout(() => {
      setActiveFilters(filters);
      setActiveOccasion(occasion);
      setActiveDate(date);
    }, 350);
    return () => clearTimeout(t);
  }, [filters, occasion, date]);

  const getKey = useCallback(
    (pageIndex: number, previousPageData: VendorsResponse | null) => {
      if (previousPageData && !previousPageData.nextCursor) return null;
      const cursor = pageIndex === 0 ? null : previousPageData?.nextCursor;
      return buildUrl(activeFilters, activeOccasion, activeDate, cursor);
    },
    [activeFilters, activeOccasion, activeDate],
  );

  const { data, error, mutate, setSize, isLoading, isValidating } = useSWRInfinite(
    getKey,
    fetcher,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );

  const allVendors = data?.flatMap((p) => p.items) ?? [];
  const total = data?.[0]?.total ?? null;
  const hasMore = !!data?.at(-1)?.nextCursor;
  const selectedCategoryKey = getSelectedCategoryKey(filters.category, filters.search);

  const applyImmediately = useCallback(
    (scrollToResults = false) => {
      setActiveFilters(filters);
      setActiveOccasion(occasion);
      setActiveDate(date);
      if (scrollToResults) {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [filters, occasion, date],
  );

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setOccasion('');
    setDate('');
    setActiveFilters(DEFAULT_FILTERS);
    setActiveOccasion('');
    setActiveDate('');
  }, []);

  const handleCategoryTileSelect = useCallback((cat: DiscoveryCategory | null) => {
    if (!cat) {
      setFilters((prev) => ({
        ...prev,
        category: '',
        search:
          prev.category === 'photography' && prev.search.toLowerCase().includes('cinemat')
            ? ''
            : prev.search,
      }));
      setActiveFilters((prev) => ({
        ...prev,
        category: '',
        search:
          prev.category === 'photography' && prev.search.toLowerCase().includes('cinemat')
            ? ''
            : prev.search,
      }));
      return;
    }

    const nextSearch = cat.filterSearch
      ? cat.filterSearch
      : filters.category === 'photography' && filters.search.toLowerCase().includes('cinemat')
        ? ''
        : filters.search;

    const updated: FilterState = {
      ...filters,
      category: cat.filterCategory,
      search: nextSearch,
    };
    setFilters(updated);
    setActiveFilters(updated);
  }, [filters]);

  const handleHeroCategoryChange = useCallback(
    (key: string) => {
      if (!key) {
        handleCategoryTileSelect(null);
        return;
      }
      const found = DISCOVERY_CATEGORIES.find((c) => c.key === key) ?? null;
      handleCategoryTileSelect(found);
    },
    [handleCategoryTileSelect],
  );

  // Active filter indicator pills
  const activePills = useMemo(() => {
    const pills: Array<{ id: string; label: string; onRemove: () => void }> = [];
    if (filters.search.trim()) {
      pills.push({
        id: 'search',
        label: `"${filters.search.trim()}"`,
        onRemove: () => {
          setFilters((f) => ({ ...f, search: '' }));
          setActiveFilters((f) => ({ ...f, search: '' }));
        },
      });
    }
    if (filters.category) {
      const catLabel =
        selectedCategoryKey === 'film'
          ? 'Cinematography'
          : (VENDOR_CATEGORIES.find((c) => c.value === filters.category)?.label ?? filters.category);
      pills.push({
        id: 'category',
        label: catLabel,
        onRemove: () => {
          setFilters((f) => ({ ...f, category: '' }));
          setActiveFilters((f) => ({ ...f, category: '' }));
        },
      });
    }
    if (occasion) {
      const oLabel = occasions.find((o) => o.key === occasion)?.name ?? occasion;
      pills.push({
        id: 'occasion',
        label: oLabel.split(' ·')[0],
        onRemove: () => {
          setOccasion('');
          setActiveOccasion('');
        },
      });
    }
    if (filters.city.trim()) {
      pills.push({
        id: 'city',
        label: filters.city.trim(),
        onRemove: () => {
          setFilters((f) => ({ ...f, city: '' }));
          setActiveFilters((f) => ({ ...f, city: '' }));
        },
      });
    }
    if (date) {
      pills.push({
        id: 'date',
        label: new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        onRemove: () => {
          setDate('');
          setActiveDate('');
        },
      });
    }
    if (filters.minPrice > 0 || filters.maxPrice < 500000) {
      pills.push({
        id: 'price',
        label: `${formatBudgetShort(filters.minPrice)} – ${formatBudgetShort(filters.maxPrice)}`,
        onRemove: () => {
          setFilters((f) => ({ ...f, minPrice: 0, maxPrice: 500000 }));
          setActiveFilters((f) => ({ ...f, minPrice: 0, maxPrice: 500000 }));
        },
      });
    }
    if (filters.minRating > 0) {
      pills.push({
        id: 'rating',
        label: `${filters.minRating}+ ★`,
        onRemove: () => {
          setFilters((f) => ({ ...f, minRating: 0 }));
          setActiveFilters((f) => ({ ...f, minRating: 0 }));
        },
      });
    }
    if (filters.verified) {
      pills.push({
        id: 'verified',
        label: 'Verified only',
        onRemove: () => {
          setFilters((f) => ({ ...f, verified: false }));
          setActiveFilters((f) => ({ ...f, verified: false }));
        },
      });
    }
    return pills;
  }, [filters, occasion, date, selectedCategoryKey]);

  // Infinite scroll
  useEffect(() => {
    const el = loaderRef.current;
    if (!el || error) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isValidating) setSize((s) => s + 1);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, isValidating, error, setSize]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!showMobileFilters) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showMobileFilters]);

  const activeFilterCount = activePills.length;

  return (
    <div className="sk-marketplace min-h-screen bg-[#FFFAF1] pb-24 text-[#583C35]">
      {/* Editorial Discovery Hero + Integrated Search */}
      <VendorDiscoveryHero
        search={filters.search}
        selectedCategoryKey={selectedCategoryKey}
        city={filters.city}
        occasion={occasion}
        date={date}
        total={total}
        hasError={!!error}
        onSearchChange={(val) => setFilters((f) => ({ ...f, search: val }))}
        onCategoryChange={handleHeroCategoryChange}
        onCityChange={(val) => setFilters((f) => ({ ...f, city: val }))}
        onClearOccasion={() => {
          setOccasion('');
          setActiveOccasion('');
        }}
        onClearDate={() => {
          setDate('');
          setActiveDate('');
        }}
        onSubmitSearch={() => applyImmediately(true)}
      />

      {/* Photographic Category Discovery Strip */}
      <CategoryShowcase
        selectedKey={selectedCategoryKey}
        onSelect={handleCategoryTileSelect}
        sectionRef={categoriesRef}
      />

      {/* Ornamental divider between categories and curated listings */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3 py-2 text-[#C09020]/50">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#DFC79C] to-[#DFC79C]" />
          <span className="h-2 w-2 rotate-45 border border-[#C09020] bg-[#FFFAF1]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#DFC79C] to-[#DFC79C]" />
        </div>
      </div>

      {/* Main Directory Grid */}
      <div
        ref={resultsRef}
        className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8 lg:px-10"
      >
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Refined Desktop Filter Rail */}
          <aside className="hidden w-[300px] shrink-0 lg:block xl:w-[316px]">
            <div className="sticky top-[96px] max-h-[calc(100vh-116px)] overflow-y-auto pr-1 [scrollbar-width:thin]">
              <VendorFilters
                filters={filters}
                occasion={occasion}
                date={date}
                resultCount={total}
                hasError={!!error}
                onChange={setFilters}
                onOccasionChange={setOccasion}
                onDateChange={setDate}
                onApply={() => applyImmediately(false)}
                onReset={clearAllFilters}
              />
            </div>
          </aside>

          {/* Results Column */}
          <div className="min-w-0 flex-1">
            {/* Toolbar: count, active filter chips, sort, mobile filter trigger */}
            <div className="mb-5 flex flex-col gap-3 border-b border-[#EADCC4] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#5C0A38]">
                    {selectedCategoryKey
                      ? (DISCOVERY_CATEGORIES.find((c) => c.key === selectedCategoryKey)?.label ??
                        'Vendor Portfolios')
                      : 'Curated Vendor Portfolios'}
                  </h2>
                  <p className="mt-0.5 font-poppins text-xs text-[#795844]">
                    {error
                      ? 'Directory connection interrupted'
                      : isLoading
                        ? 'Finding celebration experts…'
                        : total !== null && total > 0
                          ? `Showing ${allVendors.length} of ${total.toLocaleString('en-IN')} matching professionals`
                          : 'No matching listings for the current selection'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Mobile filter button */}
                  <button
                    type="button"
                    onClick={() => setMobileFilters(true)}
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#D4B37B] bg-[#FFFDF8] px-3.5 py-2.5 font-poppins text-xs font-medium text-[#5C0A38] shadow-sm transition hover:border-[#5C0A38] lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-[#B57E21]" />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5C0A38] px-1 text-[10px] font-semibold text-[#FFFAF1]">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  {/* Sort selector */}
                  <label className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#DFC79C] bg-[#FFFDF8] px-3 py-2 text-xs text-[#583C35] shadow-sm focus-within:border-[#5C0A38]">
                    <ArrowDownUp className="h-3.5 w-3.5 text-[#B57E21]" />
                    <span className="sr-only">Sort vendors</span>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => {
                        const sortBy = e.target.value;
                        setFilters((f) => ({ ...f, sortBy }));
                        setActiveFilters((f) => ({ ...f, sortBy }));
                      }}
                      className="bg-transparent font-poppins text-xs font-medium text-[#5C0A38] focus:outline-none"
                    >
                      {SORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {/* Active filter chips */}
              {activePills.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activePills.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={pill.onRemove}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C09020]/50 bg-[#F7EEDC] px-3 py-1 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#5C0A38] hover:text-[#FFFAF1]"
                    >
                      {pill.label}
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-2 font-poppins text-xs font-medium text-[#925B14] underline underline-offset-4 hover:text-[#5C0A38]"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Content States — STRICTLY separate error vs empty! */}
            {error ? (
              <VendorServiceUnavailable
                message={error instanceof Error ? error.message : undefined}
                onRetry={() => mutate()}
                isRetrying={isValidating}
              />
            ) : isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <VendorCardSkeleton featured />
                </div>
                {Array.from({ length: 4 }).map((_, i) => (
                  <VendorCardSkeleton key={i} />
                ))}
              </div>
            ) : allVendors.length === 0 ? (
              <NoMatchingVendors
                hasFilters={activeFilterCount > 0}
                onClearFilters={clearAllFilters}
                onExploreCategories={() => {
                  clearAllFilters();
                  categoriesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              />
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid gap-6 sm:grid-cols-2"
              >
                {allVendors.map((vendor, index) => {
                  // Vary visual composition: first vendor gets a grand horizontal editorial showcase when 2+ vendors exist
                  const useEditorial = index === 0 && allVendors.length >= 2;
                  return (
                    <motion.div
                      key={vendor.id}
                      variants={fadeInUp}
                      className={useEditorial ? 'sm:col-span-2' : undefined}
                    >
                      <VendorCard
                        vendor={vendor}
                        layout={useEditorial ? 'editorial' : 'standard'}
                        onGetQuote={(id) => setBookingVendorId(id)}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

            {/* Infinite scroll trigger */}
            {!error && (
              <div ref={loaderRef} className="mt-10 flex justify-center">
                {isValidating && !isLoading && (
                  <span className="inline-flex items-center gap-2 font-poppins text-xs text-[#795844]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#B57E21]" />
                    Loading more vendor portfolios…
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-over Filter Drawer */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#240414]/55 backdrop-blur-xs"
              onClick={() => setMobileFilters(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filter vendors"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[min(92vw,390px)] flex-col border-l border-[#E6D4B7] bg-[#FFFAF1] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EADCC4] px-5 py-4">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-[#B57E21]" />
                  <h2 className="font-serif text-xl font-semibold text-[#5C0A38]">
                    Refine Search
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFilters(false)}
                  aria-label="Close filters"
                  className="rounded-full p-2 text-[#583C35] hover:bg-[#F7EEDC]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <VendorFilters
                  filters={filters}
                  occasion={occasion}
                  date={date}
                  resultCount={total}
                  hasError={!!error}
                  onChange={setFilters}
                  onOccasionChange={setOccasion}
                  onDateChange={setDate}
                  onApply={() => {
                    applyImmediately(true);
                    setMobileFilters(false);
                  }}
                  onReset={clearAllFilters}
                  isMobile
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Booking / Enquiry Modal */}
      <AnimatePresence>
        {bookingVendorId && (
          <BookingModal
            vendorId={bookingVendorId}
            onClose={() => setBookingVendorId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
