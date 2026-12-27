'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Check, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import {
  DISCOVERY_CATEGORIES,
  type DiscoveryCategory,
} from '@/lib/constants/vendorCategories';
import { cn } from '@/lib/utils/cn';

interface CategoryShowcaseProps {
  selectedKey: string;
  onSelect: (category: DiscoveryCategory | null) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

export function CategoryShowcase({
  selectedKey,
  onSelect,
  sectionRef,
}: CategoryShowcaseProps) {
  const [expanded, setExpanded] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.72, 260);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="vendor-categories"
      aria-labelledby="categories-heading"
      className="mx-auto max-w-[1440px] px-4 pb-8 pt-1 sm:px-8 lg:px-10"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-poppins text-[11px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
            Browse by Craft
          </p>
          <h2
            id="categories-heading"
            className="mt-1 font-serif text-2xl font-semibold tracking-[-0.02em] text-[#5C0A38] sm:text-[1.85rem]"
          >
            Explore Celebration Categories
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {selectedKey && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="rounded-full border border-[#D4B37B] bg-[#FFFDF8] px-3.5 py-1.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#F7EEDC]"
            >
              Show All
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4B37B] bg-[#FFFDF8] px-3.5 py-1.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#F7EEDC]"
          >
            {expanded ? (
              <>
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#B57E21]" />
                Compact Row
              </>
            ) : (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-[#B57E21]" />
                View All 18
              </>
            )}
          </button>

          {!expanded && (
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Scroll categories left"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4B37B] bg-[#FFFDF8] text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#5C0A38] hover:text-[#FFFAF1]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Scroll categories right"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4B37B] bg-[#FFFDF8] text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#5C0A38] hover:text-[#FFFAF1]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Carousel vs Full Curated Grid */}
      <div
        ref={railRef}
        className={cn(
          expanded
            ? 'grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
            : 'flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-3 pt-1 [scrollbar-width:thin]',
        )}
      >
        {DISCOVERY_CATEGORIES.map((category) => {
          const isSelected = selectedKey === category.key;
          return (
            <button
              key={category.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(isSelected ? null : category)}
              className={cn(
                'group relative overflow-hidden rounded-t-[26px] rounded-b-xl border text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C09020]',
                expanded
                  ? 'w-full'
                  : 'w-[178px] shrink-0 snap-start sm:w-[196px] lg:w-[208px]',
                isSelected
                  ? 'border-[#C09020] ring-2 ring-[#5C0A38] ring-offset-2 ring-offset-[#FFFAF1] shadow-[0_10px_28px_rgba(92,10,56,0.2)]'
                  : 'border-[#E6D4B7] shadow-[0_4px_14px_rgba(92,10,56,0.06)] hover:-translate-y-0.5 hover:border-[#C09020] hover:shadow-[0_10px_26px_rgba(92,10,56,0.14)]',
              )}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#3C0B22]">
                <Image
                  src={category.image}
                  alt={category.imageAlt}
                  fill
                  sizes={
                    expanded
                      ? '(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 17vw'
                      : '210px'
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
                {/* Soft bottom vignette for legible typography */}
                <div
                  aria-hidden
                  className={cn(
                    'absolute inset-0 transition-opacity duration-300',
                    isSelected
                      ? 'bg-gradient-to-t from-[#5C0A38]/95 via-[#5C0A38]/42 to-transparent'
                      : 'bg-gradient-to-t from-[#1F0411]/92 via-[#1F0411]/36 to-transparent group-hover:from-[#3F0722]/94',
                  )}
                />

                {/* Selected seal */}
                {isSelected && (
                  <span
                    aria-hidden
                    className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#FAD481] bg-[#5C0A38] text-[#FAD481] shadow"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="font-serif text-[15px] font-semibold leading-tight text-[#FFFAF1]">
                    {category.label}
                  </p>
                  <p className="mt-0.5 line-clamp-1 font-poppins text-[11px] text-[#F5E6B3]/90">
                    {category.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
