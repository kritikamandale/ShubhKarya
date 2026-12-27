'use client';

import { useCallback } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';
import { VENDOR_CATEGORIES } from '@/lib/constants/vendorCategories';
import { TIER1_CITIES, TIER2_CITIES } from '@/lib/constants/indianCities';
import { occasions } from '@/lib/constants/occasions';
import { cn } from '@/lib/utils/cn';

export interface FilterState {
  search: string;
  category: string;
  city: string;
  eventType: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  verified: boolean;
  sortBy: string;
}

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  category: '',
  city: '',
  eventType: '',
  minPrice: 0,
  maxPrice: 500000,
  minRating: 0,
  verified: false,
  sortBy: 'relevance',
};

interface VendorFiltersProps {
  filters: FilterState;
  occasion?: string;
  date?: string;
  resultCount?: number | null;
  hasError?: boolean;
  onChange: (f: FilterState) => void;
  onOccasionChange?: (occasion: string) => void;
  onDateChange?: (date: string) => void;
  onApply?: () => void;
  onReset?: () => void;
  isMobile?: boolean;
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2.5 font-poppins text-[11px] font-semibold uppercase tracking-[0.18em] text-[#925B14]">
      {children}
    </p>
  );
}

function formatBudget(val: number): string {
  if (val >= 500000) return '₹5L+';
  if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
  return `₹${val}`;
}

export function VendorFilters({
  filters,
  occasion = '',
  date = '',
  resultCount,
  hasError = false,
  onChange,
  onOccasionChange,
  onDateChange,
  onApply,
  onReset,
  isMobile = false,
}: VendorFiltersProps) {
  const set = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
      onChange({ ...filters, [key]: value }),
    [filters, onChange],
  );

  const activeCount = [
    filters.search.trim().length > 0,
    filters.category.length > 0,
    filters.city.length > 0,
    occasion.length > 0,
    date.length > 0,
    filters.minPrice > 0 || filters.maxPrice < 500000,
    filters.minRating > 0,
    filters.verified,
  ].filter(Boolean).length;

  const handleReset = () => {
    if (onReset) {
      onReset();
      return;
    }
    onChange(DEFAULT_FILTERS);
    onOccasionChange?.('');
    onDateChange?.('');
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-5 text-[#583C35]',
        !isMobile &&
          'rounded-2xl border border-[#E6D4B7] bg-[#FFFDF8] p-5 shadow-[0_8px_28px_rgba(92,10,56,0.05)]',
      )}
    >
      {/* Header */}
      {!isMobile && (
        <div className="flex items-center justify-between border-b border-[#EADCC4] pb-3.5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#B57E21]" />
            <h2 className="font-serif text-xl font-semibold text-[#5C0A38]">
              Refine Search
            </h2>
            {activeCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#5C0A38] px-1.5 font-poppins text-[10px] font-semibold text-[#FFFAF1]">
                {activeCount}
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-poppins text-xs font-medium text-[#925B14] transition hover:text-[#5C0A38]"
            >
              <RotateCcw className="h-3 w-3" />
              Clear all
            </button>
          )}
        </div>
      )}

      {/* Search */}
      <div>
        <SectionHeading>Keyword</SectionHeading>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B57E21]" />
          <input
            type="text"
            placeholder="Name, style, service…"
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            className="w-full rounded-[10px] border border-[#DFC79C] bg-[#FFFAF1] py-2.5 pl-9 pr-3 font-poppins text-sm text-[#3E2000] placeholder:text-[#8E7368] transition focus:border-[#5C0A38] focus:outline-none focus:ring-2 focus:ring-[#C09020]/20"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <SectionHeading>Service Category</SectionHeading>
        <select
          value={filters.category}
          onChange={(e) => set('category', e.target.value)}
          className="w-full rounded-[10px] border border-[#DFC79C] bg-[#FFFAF1] px-3 py-2.5 font-poppins text-sm text-[#3E2000] transition focus:border-[#5C0A38] focus:outline-none focus:ring-2 focus:ring-[#C09020]/20"
        >
          <option value="">All Service Categories</option>
          {VENDOR_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Occasion (real backend filter) */}
      {onOccasionChange && (
        <div>
          <SectionHeading>Occasion</SectionHeading>
          <select
            value={occasion}
            onChange={(e) => onOccasionChange(e.target.value)}
            className="w-full rounded-[10px] border border-[#DFC79C] bg-[#FFFAF1] px-3 py-2.5 font-poppins text-sm text-[#3E2000] transition focus:border-[#5C0A38] focus:outline-none focus:ring-2 focus:ring-[#C09020]/20"
          >
            <option value="">All Occasions</option>
            {occasions.map((o) => (
              <option key={o.key} value={o.key}>
                {o.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* City */}
      <div>
        <SectionHeading>City / Location</SectionHeading>
        <select
          value={filters.city}
          onChange={(e) => set('city', e.target.value)}
          className="w-full rounded-[10px] border border-[#DFC79C] bg-[#FFFAF1] px-3 py-2.5 font-poppins text-sm text-[#3E2000] transition focus:border-[#5C0A38] focus:outline-none focus:ring-2 focus:ring-[#C09020]/20"
        >
          <option value="">All Cities across India</option>
          <optgroup label="Major Cities">
            {TIER1_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
          <optgroup label="More Cities">
            {TIER2_CITIES.slice(0, 35).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Availability Date (real backend filter) */}
      {onDateChange && (
        <div>
          <SectionHeading>Availability Date</SectionHeading>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B57E21]" />
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full rounded-[10px] border border-[#DFC79C] bg-[#FFFAF1] py-2.5 pl-9 pr-3 font-poppins text-sm text-[#3E2000] transition focus:border-[#5C0A38] focus:outline-none focus:ring-2 focus:ring-[#C09020]/20"
            />
          </div>
          <p className="mt-1.5 font-poppins text-[11px] leading-snug text-[#795844]">
            Excludes blocked dates and confirmed bookings.
          </p>
        </div>
      )}

      {/* Budget Range */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <SectionHeading>Budget Range</SectionHeading>
          <span className="mb-2.5 font-poppins text-xs font-semibold text-[#5C0A38]">
            {formatBudget(filters.minPrice)} – {formatBudget(filters.maxPrice)}
          </span>
        </div>
        <Slider.Root
          min={0}
          max={500000}
          step={5000}
          value={[filters.minPrice, filters.maxPrice]}
          onValueChange={([min, max]) => onChange({ ...filters, minPrice: min, maxPrice: max })}
          aria-label="Budget range"
          className="relative flex h-5 w-full touch-none select-none items-center"
        >
          <Slider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[#EADCC4]">
            <Slider.Range className="absolute h-full bg-gradient-to-r from-[#5C0A38] to-[#C09020]" />
          </Slider.Track>
          {[0, 1].map((i) => (
            <Slider.Thumb
              key={i}
              aria-label={i === 0 ? 'Minimum budget' : 'Maximum budget'}
              className="block h-4.5 w-4.5 rounded-full border-2 border-[#C09020] bg-[#FFFAF1] shadow-sm transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-[#5C0A38]/30"
            />
          ))}
        </Slider.Root>
        <div className="mt-1 flex justify-between font-poppins text-[10px] text-[#795844]">
          <span>₹0</span>
          <span>₹2.5L</span>
          <span>₹5L+</span>
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <SectionHeading>Minimum Rating</SectionHeading>
        <div className="grid grid-cols-4 gap-1.5">
          {[0, 3, 4, 4.5].map((r) => {
            const active = filters.minRating === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => set('minRating', r)}
                aria-pressed={active}
                className={cn(
                  'inline-flex items-center justify-center gap-1 rounded-lg border py-2 font-poppins text-xs font-medium transition',
                  active
                    ? 'border-[#5C0A38] bg-[#5C0A38] text-[#FFFAF1]'
                    : 'border-[#DFC79C] bg-[#FFFAF1] text-[#583C35] hover:border-[#C09020]',
                )}
              >
                {r === 0 ? (
                  'Any'
                ) : (
                  <>
                    <Star
                      className={cn(
                        'h-3 w-3',
                        active
                          ? 'fill-[#FAD481] text-[#FAD481]'
                          : 'fill-[#C09020] text-[#C09020]',
                      )}
                    />
                    {r}+
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Verification Status */}
      <div className="border-t border-[#EADCC4] pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-poppins text-sm font-medium text-[#3E2000]">
            <BadgeCheck className="h-4 w-4 text-[#5C0A38]" />
            Verified Vendors Only
          </span>
          <input
            type="checkbox"
            checked={filters.verified}
            onChange={(e) => set('verified', e.target.checked)}
            className="h-4.5 w-4.5 accent-[#5C0A38]"
          />
        </label>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-1">
        {onApply && (
          <button
            type="button"
            onClick={onApply}
            className="w-full rounded-[10px] bg-[#5C0A38] py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724] active:scale-[0.99]"
          >
            {!hasError && typeof resultCount === 'number' && resultCount > 0
              ? `Apply Filters (${resultCount.toLocaleString('en-IN')})`
              : 'Apply Filters'}
          </button>
        )}
        {isMobile && activeCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-[10px] border border-[#D4B37B] bg-transparent py-2.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:bg-[#F7EEDC]"
          >
            Clear All Filters ({activeCount})
          </button>
        )}
      </div>
    </div>
  );
}
