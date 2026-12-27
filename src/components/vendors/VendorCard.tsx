'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { VENDOR_CATEGORIES } from '@/lib/constants/vendorCategories';
import { cn } from '@/lib/utils/cn';

export interface VendorCardData {
  id: string;
  slug: string;
  businessName: string;
  tagline?: string | null;
  descriptionExcerpt?: string | null;
  category: string;
  logoUrl?: string | null;
  coverImageUrl?: string | null;
  galleryPreview?: string[];
  city: string;
  state: string;
  priceStartingFrom?: string | null;
  pricePerUnit?: string | null;
  currency: string;
  averageRating: string;
  totalReviews: number;
  isVerified: string;
  isFeatured: boolean;
  responseTimeHours: number;
  yearsExperience?: number;
  totalEventsDone?: number;
}

interface VendorCardProps {
  vendor: VendorCardData;
  onGetQuote?: (vendorId: string) => void;
  layout?: 'standard' | 'editorial';
  className?: string;
}

function getCategoryLabel(category: string): string {
  return VENDOR_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export function VendorCard({
  vendor,
  onGetQuote,
  layout = 'standard',
  className,
}: VendorCardProps) {
  const categoryLabel = getCategoryLabel(vendor.category);
  const rating = parseFloat(vendor.averageRating ?? '0');

  // Build preview list strictly from authentic vendor-supplied DB media
  const mediaList = [
    vendor.coverImageUrl,
    ...(vendor.galleryPreview ?? []),
  ].filter((url, idx, arr): url is string => !!url && arr.indexOf(url) === idx).slice(0, 4);

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const activeImage = mediaList[activeMediaIdx] ?? null;
  const isEditorial = layout === 'editorial';
  const summaryText = vendor.tagline || vendor.descriptionExcerpt;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] text-[#583C35] shadow-[0_6px_24px_rgba(92,10,56,0.06)] transition-shadow duration-300 hover:border-[#C09020]/70 hover:shadow-[0_14px_38px_rgba(92,10,56,0.12)]',
        isEditorial ? 'grid md:grid-cols-12' : 'flex flex-col',
        className,
      )}
    >
      {/* Visual portfolio cover */}
      <div
        className={cn(
          'relative flex flex-col bg-[#2D081B]',
          isEditorial ? 'md:col-span-6 lg:col-span-6' : '',
        )}
      >
        <Link
          href={`/vendors/${vendor.slug}`}
          className={cn(
            'relative block overflow-hidden',
            isEditorial ? 'aspect-[4/3] md:h-full md:min-h-[300px] md:aspect-auto' : 'aspect-[4/3]',
          )}
        >
          {activeImage ? (
            <Image
              src={activeImage}
              alt={`${vendor.businessName} — ${categoryLabel} in ${vendor.city}`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes={
                isEditorial
                  ? '(max-width: 768px) 100vw, 50vw'
                  : '(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw'
              }
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#4E092C] to-[#2B0417] px-6 text-center">
              <span className="font-poppins text-[10px] font-semibold uppercase tracking-[0.24em] text-[#FAD481]/80">
                {categoryLabel}
              </span>
              <span className="mt-2 font-serif text-2xl font-semibold text-[#FFFAF1]/90">
                {vendor.businessName}
              </span>
              <span className="mt-1 font-poppins text-xs text-[#E8D4B2]/75">
                Portfolio photos coming soon
              </span>
            </div>
          )}

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#240414]/45 via-transparent to-transparent"
          />

          {/* Top status badges — shown only when real in DB */}
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            {vendor.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C09020] px-2.5 py-1 font-poppins text-[11px] font-semibold text-[#2A0810] shadow-sm">
                <Sparkles className="h-3 w-3" />
                Featured
              </span>
            )}
            {vendor.isVerified === 'verified' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FAD481]/60 bg-[#FFFAF1]/95 px-2.5 py-1 font-poppins text-[11px] font-semibold text-[#5C0A38] shadow-sm backdrop-blur-sm">
                <BadgeCheck className="h-3.5 w-3.5 text-[#5C0A38]" />
                Verified
              </span>
            )}
          </div>
        </Link>

        {/* Genuine portfolio thumbnail switcher when multiple DB photos exist */}
        {mediaList.length > 1 && (
          <div className="flex items-center gap-1.5 border-t border-[#C09020]/20 bg-[#FFFAF1] px-3 py-2">
            {mediaList.map((imgUrl, idx) => (
              <button
                key={imgUrl}
                type="button"
                onClick={() => setActiveMediaIdx(idx)}
                aria-label={`Preview photo ${idx + 1} for ${vendor.businessName}`}
                className={cn(
                  'relative h-10 w-14 overflow-hidden rounded-md border transition',
                  activeMediaIdx === idx
                    ? 'border-[#5C0A38] ring-1 ring-[#C09020]'
                    : 'border-[#EADCC4] opacity-75 hover:opacity-100',
                )}
              >
                <Image
                  src={imgUrl}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </button>
            ))}
            <span className="ml-auto font-poppins text-[10px] font-medium uppercase tracking-[0.12em] text-[#795844]">
              Portfolio
            </span>
          </div>
        )}
      </div>

      {/* Editorial body */}
      <div
        className={cn(
          'flex flex-1 flex-col',
          isEditorial ? 'p-6 sm:p-7 md:col-span-6 lg:col-span-6' : 'p-5',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-poppins text-[11px] font-semibold uppercase tracking-[0.16em] text-[#925B14]">
            {categoryLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-poppins text-xs text-[#6B4E44]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B57E21]" />
            {vendor.city}
          </span>
        </div>

        <div className="mt-2.5 flex items-start gap-3">
          {vendor.logoUrl && (
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#DFC79C] bg-[#FFFAF1]">
              <Image
                src={vendor.logoUrl}
                alt={`${vendor.businessName} emblem`}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <Link
              href={`/vendors/${vendor.slug}`}
              className={cn(
                'block font-serif font-semibold leading-snug text-[#5C0A38] transition-colors hover:text-[#925B14]',
                isEditorial ? 'text-2xl sm:text-[1.75rem]' : 'line-clamp-1 text-xl',
              )}
            >
              {vendor.businessName}
            </Link>
            <p className="mt-0.5 font-poppins text-xs text-[#795844]">
              {vendor.city}, {vendor.state}
            </p>
          </div>
        </div>

        {summaryText && (
          <p
            className={cn(
              'mt-3 font-poppins text-sm leading-relaxed text-[#5C433B]',
              isEditorial ? 'line-clamp-3' : 'line-clamp-2',
            )}
          >
            {summaryText}
          </p>
        )}

        {/* Rating & Response Time (shown honestly) */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-poppins text-xs text-[#6B4E44]">
          {vendor.totalReviews > 0 && (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#C09020] text-[#C09020]" />
              <strong className="font-semibold text-[#3E2000]">{rating.toFixed(1)}</strong>
              <span className="text-[#795844]">({vendor.totalReviews})</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#B57E21]" />
            Replies in{' '}
            {vendor.responseTimeHours < 24
              ? `${vendor.responseTimeHours}h`
              : `${Math.round(vendor.responseTimeHours / 24)}d`}
          </span>
        </div>

        {/* Footer price + actions */}
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#EADCC4] pt-4">
          <div>
            {vendor.priceStartingFrom ? (
              <>
                <span className="block font-poppins text-[10px] font-semibold uppercase tracking-[0.14em] text-[#795844]">
                  Starting from
                </span>
                <p className="font-serif text-xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                  ₹{Number(vendor.priceStartingFrom).toLocaleString('en-IN')}
                  {vendor.pricePerUnit && (
                    <span className="ml-1 font-poppins text-xs font-normal text-[#795844]">
                      / {vendor.pricePerUnit}
                    </span>
                  )}
                </p>
              </>
            ) : (
              <span className="font-poppins text-xs font-medium text-[#795844]">
                Pricing on enquiry
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/vendors/${vendor.slug}`}
              className="inline-flex items-center gap-1 rounded-[10px] border border-[#D4B37B] bg-transparent px-3.5 py-2 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#F7EEDC]"
            >
              View Profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            {onGetQuote && (
              <button
                type="button"
                onClick={() => onGetQuote(vendor.id)}
                className="inline-flex items-center gap-1 rounded-[10px] bg-[#5C0A38] px-3.5 py-2 font-poppins text-xs font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724] active:scale-[0.98]"
              >
                Enquire
              </button>
            )}
          </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
