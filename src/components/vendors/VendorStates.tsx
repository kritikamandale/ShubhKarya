'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { fadeInUp } from '@/lib/animations';

export function NoMatchingVendors({
  hasFilters,
  onClearFilters,
  onExploreCategories,
}: {
  hasFilters: boolean;
  onClearFilters: () => void;
  onExploreCategories: () => void;
}) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-[28px] border border-[#EADCC4] bg-[#FFFAF1] px-6 py-14 text-center sm:px-12 sm:py-16"
    >
      {/* Subtle corner gold accents */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-4 top-4 h-7 w-7 border-l border-t border-[#C09020]/50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute right-4 top-4 h-7 w-7 border-r border-t border-[#C09020]/50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 border-b border-l border-[#C09020]/50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 border-b border-r border-[#C09020]/50"
      />

      <div className="mx-auto max-w-md">
        <div className="relative mx-auto mb-5 h-44 w-44 sm:h-52 sm:w-52">
          <Image
            src="/images/vendors/empty-rangoli.webp"
            alt="Illustrated Indian marigold and lotus floral rangoli"
            fill
            sizes="208px"
            className="object-contain mix-blend-multiply [filter:brightness(1.045)_contrast(1.07)]"
          />
        </div>

        <p className="font-poppins text-[11px] font-semibold uppercase tracking-[0.22em] text-[#925B14]">
          Curated Marketplace
        </p>
        <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#5C0A38] sm:text-3xl">
          Your Perfect Celebration Partner Is Yet to Be Discovered.
        </h3>
        <p className="mt-3 font-poppins text-sm leading-relaxed text-[#6B4E44]">
          Try another category or location to explore more celebration professionals.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#5C0A38] px-5 py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C09020]"
            >
              <RotateCcw className="h-4 w-4" />
              Clear Filters
            </button>
          )}
          <button
            type="button"
            onClick={onExploreCategories}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#C09020]/60 bg-[#FFFDF8] px-5 py-3 font-poppins text-sm font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#F7EEDC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C09020]"
          >
            <Sparkles className="h-4 w-4 text-[#B57E21]" />
            Explore All Categories
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function VendorServiceUnavailable({
  message,
  onRetry,
  isRetrying,
}: {
  message?: string;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <motion.div
      role="alert"
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-[28px] border border-[#5C0A38]/20 bg-[#FFFDF8] px-6 py-12 text-center shadow-[0_8px_32px_rgba(92,10,56,0.06)] sm:px-12 sm:py-16"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#C09020] to-transparent"
      />
      <div className="mx-auto max-w-lg">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#5C0A38]/15 bg-[#5C0A38]/[0.06] text-[#5C0A38]">
          <AlertCircle className="h-7 w-7" strokeWidth={1.6} />
        </div>

        <p className="font-poppins text-[11px] font-semibold uppercase tracking-[0.22em] text-[#925B14]">
          Service Status
        </p>
        <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-[#5C0A38] sm:text-3xl">
          Vendor Listings Are Temporarily Unavailable
        </h3>
        <p className="mt-3 font-poppins text-sm leading-relaxed text-[#6B4E44]">
          {message ||
            'We could not connect to our vendor directory right now. Your filters are saved — please try again in a moment.'}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#5C0A38] px-5 py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C09020]"
          >
            <RotateCcw className={isRetrying ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            {isRetrying ? 'Retrying…' : 'Try Again'}
          </button>
          <Link
            href="/#occasions"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#D4B37B] bg-transparent px-5 py-3 font-poppins text-sm font-medium text-[#5C0A38] transition hover:bg-[#F7EEDC]"
          >
            Explore Occasions
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-6 font-poppins text-xs text-[#795844]">
          Already planning an event?{' '}
          <Link href="/host/events/new" className="font-medium text-[#5C0A38] underline underline-offset-4">
            Create your celebration workspace
          </Link>{' '}
          and add vendors once the directory reconnects.
        </p>
      </div>
    </motion.div>
  );
}

export function VendorCardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div
      className={
        featured
          ? 'grid animate-pulse overflow-hidden rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] md:grid-cols-12'
          : 'flex animate-pulse flex-col overflow-hidden rounded-2xl border border-[#EADCC4] bg-[#FFFDF8]'
      }
    >
      <div
        className={
          featured
            ? 'aspect-[4/3] bg-[#F2E5CF] md:col-span-6 md:aspect-auto md:min-h-[280px]'
            : 'aspect-[4/3] bg-[#F2E5CF]'
        }
      />
      <div className={featured ? 'flex flex-col gap-3 p-6 md:col-span-6' : 'flex flex-col gap-3 p-5'}>
        <div className="flex justify-between">
          <div className="h-3 w-24 rounded bg-[#EADCC4]" />
          <div className="h-3 w-16 rounded bg-[#EADCC4]" />
        </div>
        <div className="h-6 w-3/4 rounded bg-[#E6D4B7]" />
        <div className="h-3 w-full rounded bg-[#F0E2CB]" />
        <div className="h-3 w-2/3 rounded bg-[#F0E2CB]" />
        <div className="mt-auto flex items-center justify-between border-t border-[#EADCC4] pt-4">
          <div className="h-6 w-24 rounded bg-[#E6D4B7]" />
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-lg bg-[#F0E2CB]" />
            <div className="h-9 w-20 rounded-lg bg-[#E6D4B7]" />
          </div>
        </div>
      </div>
    </div>
  );
}
