'use client';

import Image from 'next/image';
import { CalendarDays, MapPin, Search, Sparkles, Tag, X } from 'lucide-react';
import {useMotionPreference} from '@/hooks/useMotionPreference'
import { motion } from 'framer-motion';
import { DISCOVERY_CATEGORIES } from '@/lib/constants/vendorCategories';
import { TIER1_CITIES, TIER2_CITIES } from '@/lib/constants/indianCities';
import { occasions } from '@/lib/constants/occasions';
import { Lotus } from '@/components/layout/Brand';

const QUICK_CITIES = [...TIER1_CITIES, ...TIER2_CITIES.slice(0, 20)];

interface VendorDiscoveryHeroProps {
  search: string;
  selectedCategoryKey: string;
  city: string;
  occasion: string;
  date: string;
  total: number | null;
  hasError: boolean;
  onSearchChange: (val: string) => void;
  onCategoryChange: (key: string) => void;
  onCityChange: (val: string) => void;
  onClearOccasion: () => void;
  onClearDate: () => void;
  onSubmitSearch: () => void;
}

export function VendorDiscoveryHero({
  search,
  selectedCategoryKey,
  city,
  occasion,
  date,
  total,
  hasError,
  onSearchChange,
  onCategoryChange,
  onCityChange,
  onClearOccasion,
  onClearDate,
  onSubmitSearch,
}: VendorDiscoveryHeroProps) {
  const reduced = useMotionPreference();
  const occasionMeta = occasions.find((o) => o.key === occasion);

  return (
    <section className="relative mb-8 sm:mb-10">
      {/* Editorial Hero Canvas */}
      <div className="relative isolate overflow-hidden bg-[#37071E] text-[#FFFAF1]">
        {/* Full-bleed authentic Rajasthani courtyard photograph */}
        <Image
          src="/images/vendors/hero-marketplace.webp"
          alt="Golden-hour Rajasthani heritage palace courtyard decorated with marigold garlands, maroon silk drapes, and glowing brass diyas"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_48%] sm:object-[68%_46%]"
        />

        {/* Editorial asymmetrical gradient veil for crisp legibility */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2E0519]/92 via-[#3C0720]/76 to-[#2E0519]/24"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B0417]/80 via-transparent to-[#2B0417]/25"
        />

        {/* Delicate gold ornamental hairline inset */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-4 top-4 bottom-12 hidden rounded-t-[28px] border border-b-0 border-[#FAD481]/20 sm:inset-x-8 sm:block lg:inset-x-10"
        />

        <div className="relative mx-auto max-w-[1440px] px-5 pt-10 pb-20 sm:px-10 sm:pt-12 sm:pb-24 lg:px-14 lg:pt-14 lg:pb-24">
          <motion.div
            initial={reduced ? false : { opacity: 0.35, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <div className="mb-3 flex items-center gap-2.5 text-[#FAD481]">
              <Lotus />
              <span className="font-poppins text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAD481] sm:text-xs">
                A Curated Marketplace for Every Indian Celebration
              </span>
            </div>

            <h1 className="sk-vendors-hero-heading font-serif text-[2.15rem] font-semibold leading-[1.09] tracking-[-0.025em] text-[#FFFAF1] sm:text-[2.85rem] lg:text-[3.35rem]">
              Find the People Who Make{' '}
              <em className="font-normal italic text-[#FAD481]">Every Celebration Special.</em>
            </h1>

            <p className="mt-4 max-w-xl font-poppins text-sm leading-relaxed text-[#F5E9DB]/90 sm:text-[15.5px]">
              Discover trusted wedding planners, photographers, decorators, caterers and
              celebration experts who bring your vision to life.
            </p>

            {/* Subtle context status line */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-poppins">
              {!hasError && total !== null && total > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAD481]/35 bg-[#37071E]/60 px-3 py-1 text-[#FAD481] backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  {total.toLocaleString('en-IN')} celebration professionals available
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAD481]/30 bg-[#37071E]/55 px-3 py-1 text-[#F5E6B3]/90 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-[#FAD481]" />
                  Verified profiles &amp; honest enquiry pricing
                </span>
              )}

              {occasionMeta && (
                <button
                  type="button"
                  onClick={onClearOccasion}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFAF1]/30 bg-[#FFFAF1]/12 px-3 py-1 text-[#FFFAF1] backdrop-blur-sm transition hover:bg-[#FFFAF1]/20"
                  aria-label={`Remove occasion filter ${occasionMeta.name}`}
                >
                  Occasion: {occasionMeta.name.split(' ·')[0]}
                  <X className="h-3 w-3" />
                </button>
              )}

              {date && (
                <button
                  type="button"
                  onClick={onClearDate}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFAF1]/30 bg-[#FFFAF1]/12 px-3 py-1 text-[#FFFAF1] backdrop-blur-sm transition hover:bg-[#FFFAF1]/20"
                  aria-label={`Remove event date filter ${date}`}
                >
                  <CalendarDays className="h-3 w-3 text-[#FAD481]" />
                  {new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Overlapping Editorial Search Bar — mirrors homepage .discovery DNA */}
      <div className="relative z-20 mx-auto -mt-12 max-w-[1320px] px-4 sm:px-8 lg:px-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="grid gap-2.5 rounded-[18px] border border-[#DFC79C] bg-[#FFFDF8] p-3 shadow-[0_14px_40px_rgba(92,10,56,0.12)] sm:grid-cols-2 sm:gap-0 sm:p-2.5 lg:grid-cols-[1.5fr_1.1fr_1fr_auto]"
        >
          {/* Vendor or service */}
          <label className="flex flex-col justify-center rounded-[10px] px-4 py-2 transition focus-within:bg-[#FAF1E2] sm:rounded-none sm:border-r sm:border-[#EADCC4] lg:rounded-l-[10px]">
            <span className="flex items-center gap-1.5 font-poppins text-[11px] font-semibold uppercase tracking-[0.14em] text-[#925B14]">
              <Search className="h-3.5 w-3.5 text-[#B57E21]" />
              Vendor or Service
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="e.g. Royal mandap, candid film…"
              className="mt-0.5 w-full bg-transparent py-0.5 font-poppins text-sm leading-normal text-[#3E2000] placeholder:text-[#8E7368] focus:outline-none"
            />
          </label>

          {/* Category */}
          <label className="flex flex-col justify-center rounded-[10px] px-4 py-2 transition focus-within:bg-[#FAF1E2] sm:rounded-none lg:border-r lg:border-[#EADCC4]">
            <span className="flex items-center gap-1.5 font-poppins text-[11px] font-semibold uppercase tracking-[0.14em] text-[#925B14]">
              <Tag className="h-3.5 w-3.5 text-[#B57E21]" />
              Category
            </span>
            <select
              value={selectedCategoryKey}
              onChange={(e) => onCategoryChange(e.target.value)}
              className="mt-0.5 w-full bg-transparent py-0.5 pr-1 font-poppins text-sm leading-normal text-[#3E2000] focus:outline-none"
            >
              <option value="">All Categories</option>
              {DISCOVERY_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.label}
                </option>
              ))}
            </select>
          </label>

          {/* Location */}
          <label className="flex flex-col justify-center rounded-[10px] px-4 py-2 transition focus-within:bg-[#FAF1E2] sm:rounded-none sm:border-r sm:border-[#EADCC4] lg:border-r-0">
            <span className="flex items-center gap-1.5 font-poppins text-[11px] font-semibold uppercase tracking-[0.14em] text-[#925B14]">
              <MapPin className="h-3.5 w-3.5 text-[#B57E21]" />
              Location
            </span>
            <input
              type="text"
              list="sk-cities-list"
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              placeholder="Jaipur, Mumbai, Udaipur…"
              className="mt-0.5 w-full bg-transparent py-0.5 font-poppins text-sm leading-normal text-[#3E2000] placeholder:text-[#8E7368] focus:outline-none"
            />
            <datalist id="sk-cities-list">
              {QUICK_CITIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          {/* Search button */}
          <button
            type="submit"
            className="inline-flex h-full min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-[#5C0A38] px-6 py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C09020] sm:col-span-2 lg:col-span-1 lg:min-w-[158px]"
          >
            <Search className="h-4 w-4 text-[#FAD481]" />
            Search Vendors
          </button>
        </form>
      </div>
    </section>
  );
}
