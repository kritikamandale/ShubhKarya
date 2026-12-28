'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  RotateCcw,
  Star,
  X,
  ZoomIn,
} from 'lucide-react';
import { VENDOR_CATEGORIES } from '@/lib/constants/vendorCategories';
import { BookingModal } from '@/components/vendors/BookingModal';
import { ReviewForm } from '@/components/vendors/ReviewForm';
import { Lotus } from '@/components/layout/Brand';
import { fadeInUp } from '@/lib/animations';
import { cn } from '@/lib/utils/cn';

interface Package {
  name: string;
  price: number;
  inclusions: string[];
}

interface FAQ {
  question: string;
  answer: string;
}

interface VendorProfileResponse {
  vendor: {
    id: string;
    businessName: string;
    tagline: string | null;
    category: string;
    logoUrl: string | null;
    coverImageUrl: string | null;
    city: string;
    state: string;
    description: string | null;
    websiteUrl: string | null;
    instagramUrl: string | null;
    phone: string;
    priceStartingFrom: string | null;
    pricePerUnit?: string | null;
    averageRating: string;
    totalReviews: number;
    isVerified: string;
    responseTimeHours: number;
    yearsExperience: number;
    totalEventsDone: number;
    packages: Package[];
    faq: FAQ[];
    metadata: {
      gallery?: string[];
      eventTypes?: string[];
      languages?: string[];
      serviceAreas?: string[];
    };
  };
  reviews: Array<{
    id: string;
    rating: number;
    title: string | null;
    reviewText: string | null;
    isVerifiedBooking: boolean;
    vendorResponse: string | null;
    createdAt: string;
    reviewerName: string;
    reviewerAvatar: string | null;
  }>;
}

class ProfileFetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function fetchVendor(url: string): Promise<VendorProfileResponse> {
  const res = await fetch(url);
  if (!res.ok) {
    let msg = 'Vendor details are temporarily unavailable.';
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) msg = body.error;
    } catch {
      // keep default
    }
    throw new ProfileFetchError(msg, res.status);
  }
  return res.json() as Promise<VendorProfileResponse>;
}

function StarRow({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              'h-4 w-4',
              i < Math.round(rating)
                ? 'fill-[#C09020] text-[#C09020]'
                : 'fill-transparent text-[#DFC79C]',
            )}
          />
        ))}
      </div>
      <span className="font-serif text-base font-semibold text-[#5C0A38]">
        {Number(rating).toFixed(1)}
      </span>
      <span className="font-poppins text-xs text-[#795844]">
        ({count} {count === 1 ? 'review' : 'reviews'})
      </span>
    </div>
  );
}

function RatingBreakdown({ reviews }: { reviews: Array<{ rating: number }> }) {
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));
  const total = reviews.length || 1;

  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-[#EADCC4] bg-[#FFFAF1] p-4">
      {counts.map(({ star, count }) => (
        <div key={star} className="flex items-center gap-2 font-poppins text-xs">
          <span className="w-3 font-medium text-[#583C35]">{star}</span>
          <Star className="h-3 w-3 fill-[#C09020] text-[#C09020]" />
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EADCC4]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5C0A38] to-[#C09020] transition-all"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
          <span className="w-5 text-right text-[#795844]">{count}</span>
        </div>
      ))}
    </div>
  );
}

function PackageCard({
  pkg,
  onEnquire,
}: {
  pkg: Package;
  onEnquire: () => void;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-[#DFC79C] bg-[#FFFAF1] p-5 outline outline-1 outline-[#C09020]/20 -outline-offset-[6px] transition hover:border-[#5C0A38]/40 hover:shadow-[0_10px_28px_rgba(92,10,56,0.08)]">
      <h4 className="font-serif text-xl font-semibold text-[#5C0A38]">{pkg.name}</h4>
      <p className="mt-1 font-serif text-2xl font-semibold text-[#925B14] [font-variant-numeric:lining-nums_tabular-nums]">
        ₹{Number(pkg.price).toLocaleString('en-IN')}
      </p>
      {pkg.inclusions?.length > 0 && (
        <ul className="mt-4 flex flex-1 flex-col gap-2">
          {pkg.inclusions.map((inc, i) => (
            <li
              key={i}
              className="flex items-start gap-2 font-poppins text-sm leading-snug text-[#583C35]"
            >
              <span className="mt-0.5 text-[#B57E21]">◆</span>
              <span>{inc}</span>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={onEnquire}
        className="mt-5 w-full rounded-[10px] border border-[#5C0A38] bg-transparent py-2.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:bg-[#5C0A38] hover:text-[#FFFAF1]"
      >
        Enquire About This Package
      </button>
    </div>
  );
}

function FAQItem({ faq }: { faq: FAQ }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#EADCC4] py-4 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <span className="font-serif text-lg font-medium text-[#5C0A38]">{faq.question}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#B57E21]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#B57E21]" />
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden font-poppins text-sm leading-relaxed text-[#5E4239]"
          >
            <span className="mt-2.5 block">{faq.answer}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function VendorProfilePage({
  slug, initial,
}: {
  slug: string;
  initial?: VendorProfileResponse;
}) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<VendorProfileResponse>(
    `/api/vendors/${encodeURIComponent(slug)}`,
    fetchVendor,
    { shouldRetryOnError: false, fallbackData: initial, revalidateOnMount: !initial },
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const vendor = data?.vendor;
  const reviews = data?.reviews ?? [];
  const gallery: string[] = Array.isArray(vendor?.metadata?.gallery)
    ? vendor.metadata.gallery.filter((u): u is string => typeof u === 'string' && u.length > 0)
    : vendor?.coverImageUrl
      ? [vendor.coverImageUrl]
      : [];

  // Keyboard controls for gallery lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight' && gallery.length > 1) {
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + gallery.length) % gallery.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, gallery.length]);

  if (isLoading && !data) {
    return (
      <div className="vendor-detail flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-[#FFFAF1]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#EADCC4] border-t-[#5C0A38]" />
        <p className="font-poppins text-sm text-[#795844]">Loading vendor portfolio…</p>
      </div>
    );
  }

  // Distinguish service unavailability (5xx/network) from true 404 Not Found
  const isNotFound = error instanceof ProfileFetchError && error.status === 404;

  if (error && !isNotFound) {
    return (
      <div className="vendor-detail flex min-h-[70vh] items-center justify-center bg-[#FFFAF1] px-4 py-16">
        <div
          role="alert"
          className="max-w-lg rounded-[28px] border border-[#5C0A38]/20 bg-[#FFFDF8] p-10 text-center shadow-[0_8px_30px_rgba(92,10,56,0.06)]"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5C0A38]/[0.06] text-[#5C0A38]">
            <AlertCircle className="h-7 w-7" />
          </div>
          <p className="font-poppins text-[11px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
            Service Status
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#5C0A38]">
            Portfolio Temporarily Unavailable
          </h1>
          <p className="mt-3 font-poppins text-sm text-[#6B4E44]">
            {error instanceof Error
              ? error.message
              : 'We could not load this vendor profile right now.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => mutate()}
              disabled={isValidating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5C0A38] px-5 py-2.5 font-poppins text-sm font-medium text-[#FFFAF1] hover:bg-[#420724]"
            >
              <RotateCcw className={isValidating ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              Try Again
            </button>
            <Link
              href="/vendors"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D4B37B] px-5 py-2.5 font-poppins text-sm font-medium text-[#5C0A38] hover:bg-[#F7EEDC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!vendor || isNotFound) {
    return (
      <div className="vendor-detail flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-[#FFFAF1] px-4 text-center">
        <div className="text-[#B57E21]">
          <Lotus />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#5C0A38]">Vendor Not Found</h1>
        <p className="max-w-md font-poppins text-sm text-[#6B4E44]">
          This listing may have moved or is no longer active on ShubhKarya.
        </p>
        <Link
          href="/vendors"
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-[#5C0A38] px-5 py-2.5 font-poppins text-sm font-medium text-[#FFFAF1] hover:bg-[#420724]"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse All Vendors
        </Link>
      </div>
    );
  }

  const categoryMeta = VENDOR_CATEGORIES.find((c) => c.value === vendor.category);
  const rating = parseFloat(vendor.averageRating ?? '0');

  return (
    <div className="vendor-detail min-h-screen bg-[#FFFAF1] pb-28 text-[#583C35]">
      {/* Portfolio Cover Hero */}
      <div
        className={cn(
          'relative w-full overflow-hidden',
          vendor.coverImageUrl
            ? 'h-[300px] sm:h-[380px] lg:h-[440px]'
            : 'h-[200px] bg-gradient-to-br from-[#4E092C] via-[#5C0A38] to-[#34051C]',
        )}
      >
        {vendor.coverImageUrl && (
          <Image
            src={vendor.coverImageUrl}
            alt={vendor.businessName}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-[#240414]/82 via-[#240414]/25 to-[#240414]/35"
        />

        {/* Breadcrumb */}
        <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-6 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center gap-2 rounded-full border border-[#FAD481]/30 bg-[#240414]/55 px-4 py-1.5 font-poppins text-xs text-[#F5E9DB] backdrop-blur-sm"
          >
            <Link href="/vendors" className="inline-flex items-center gap-1 hover:text-[#FAD481]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Find Vendors
            </Link>
            <span aria-hidden className="text-[#FAD481]/60">
              /
            </span>
            <Link
              href={`/vendors?category=${vendor.category}`}
              className="hover:text-[#FAD481]"
            >
              {categoryMeta?.label ?? vendor.category}
            </Link>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        {/* Identity Header Card */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="relative z-10 -mt-16 mb-10 flex flex-col gap-5 rounded-[24px] border border-[#E6D4B7] bg-[#FFFDF8] p-6 shadow-[0_14px_42px_rgba(92,10,56,0.1)] sm:p-8 md:flex-row md:items-end"
        >
          {/* Logo / Monogram */}
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-[#C09020]/70 bg-[#FFFAF1] shadow-md sm:h-28 sm:w-28">
            {vendor.logoUrl ? (
              <Image
                src={vendor.logoUrl}
                alt={vendor.businessName}
                fill
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-[#5C0A38] text-[#FAD481]">
                <span className="font-serif text-3xl font-semibold">
                  {vendor.businessName.slice(0, 1).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-poppins text-[11px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                {categoryMeta?.label ?? vendor.category}
              </span>
              {vendor.isVerified === 'verified' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C09020]/50 bg-[#F7EEDC] px-2.5 py-0.5 font-poppins text-[11px] font-semibold text-[#5C0A38]">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#5C0A38]" />
                  Verified Professional
                </span>
              )}
            </div>

            <h1 className="mt-1.5 font-serif text-3xl font-semibold leading-tight text-[#5C0A38] sm:text-4xl">
              {vendor.businessName}
            </h1>

            {vendor.tagline && (
              <p className="mt-1.5 max-w-2xl font-poppins text-sm leading-relaxed text-[#6B4E44]">
                {vendor.tagline}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-poppins text-xs text-[#583C35]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#B57E21]" />
                {vendor.city}, {vendor.state}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#B57E21]" />
                Responds within {vendor.responseTimeHours}h
              </span>
              {vendor.totalReviews > 0 && (
                <StarRow rating={rating} count={vendor.totalReviews} />
              )}
            </div>
          </div>

          {/* Desktop Primary Action */}
          <div className="hidden flex-col items-end gap-2.5 md:flex">
            {vendor.priceStartingFrom && (
              <div className="text-right">
                <p className="font-poppins text-[10px] font-semibold uppercase tracking-[0.16em] text-[#795844]">
                  Starting From
                </p>
                <p className="font-serif text-3xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                  ₹{Number(vendor.priceStartingFrom).toLocaleString('en-IN')}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowBookingModal(true)}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#5C0A38] px-6 py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-md transition hover:bg-[#420724]"
            >
              <CalendarCheck2 className="h-4 w-4 text-[#FAD481]" />
              Send Enquiry
            </button>
          </div>
        </motion.div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Main Portfolio Content */}
          <div className="min-w-0 flex-1 space-y-8">
            {/* Portfolio Gallery */}
            {gallery.length > 0 && (
              <section className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-6 sm:p-8">
                <div className="mb-5 flex items-baseline justify-between">
                  <div>
                    <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                      Showcase
                    </p>
                    <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#5C0A38]">
                      Portfolio Gallery
                    </h2>
                  </div>
                  <span className="font-poppins text-xs text-[#795844]">
                    {gallery.length} {gallery.length === 1 ? 'photo' : 'photos'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gallery.map((img, i) => (
                    <button
                      type="button"
                      key={`${img}-${i}`}
                      onClick={() => setLightboxIdx(i)}
                      className={cn(
                        'group relative overflow-hidden rounded-xl border border-[#EADCC4] bg-[#2D081B]',
                        i === 0 && gallery.length >= 3
                          ? 'col-span-2 row-span-2 aspect-[4/3] sm:min-h-[260px] sm:aspect-auto'
                          : 'aspect-square',
                      )}
                    >
                      <Image
                        src={img}
                        alt={`${vendor.businessName} portfolio photograph ${i + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, 33vw"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#240414]/0 opacity-0 transition group-hover:bg-[#240414]/35 group-hover:opacity-100">
                        <ZoomIn className="h-6 w-6 text-[#FFFAF1]" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* About & Highlights */}
            {vendor.description && (
              <section className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-6 sm:p-8">
                <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                  Story &amp; Craft
                </p>
                <h2 className="mt-0.5 mb-4 font-serif text-2xl font-semibold text-[#5C0A38]">
                  About {vendor.businessName}
                </h2>
                <p className="whitespace-pre-wrap font-poppins text-sm leading-[1.8] text-[#583C35]">
                  {vendor.description}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#EADCC4] pt-6">
                  <div>
                    <p className="font-serif text-3xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                      {vendor.yearsExperience}+
                    </p>
                    <p className="mt-0.5 font-poppins text-xs text-[#795844]">Years Experience</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                      {vendor.totalEventsDone}+
                    </p>
                    <p className="mt-0.5 font-poppins text-xs text-[#795844]">Celebrations Done</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                      {vendor.totalReviews}
                    </p>
                    <p className="mt-0.5 font-poppins text-xs text-[#795844]">Published Reviews</p>
                  </div>
                </div>
              </section>
            )}

            {/* Services & Packages */}
            {vendor.packages?.length > 0 && (
              <section className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-6 sm:p-8">
                <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                  Offerings
                </p>
                <h2 className="mt-0.5 mb-5 font-serif text-2xl font-semibold text-[#5C0A38]">
                  Services &amp; Packages
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {vendor.packages.map((pkg, i) => (
                    <PackageCard
                      key={`${pkg.name}-${i}`}
                      pkg={pkg}
                      onEnquire={() => setShowBookingModal(true)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            <section className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-6 sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                    Voices
                  </p>
                  <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#5C0A38]">
                    Reviews ({vendor.totalReviews})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReviewForm((v) => !v)}
                  className="rounded-lg border border-[#D4B37B] px-3.5 py-1.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:bg-[#F7EEDC]"
                >
                  {showReviewForm ? 'Cancel' : 'Write a Review'}
                </button>
              </div>

              {reviews.length > 0 && (
                <div className="mb-6">
                  <RatingBreakdown reviews={reviews} />
                </div>
              )}

              <AnimatePresence>
                {showReviewForm && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mb-6 overflow-hidden rounded-xl border border-[#DFC79C] bg-[#FFFAF1] p-5"
                  >
                    <ReviewForm
                      vendorId={vendor.id}
                      bookingId=""
                      eventId=""
                      onSuccess={() => {
                        setShowReviewForm(false);
                        mutate();
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-4">
                {reviews.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DFC79C] bg-[#FFFAF1] px-5 py-8 text-center font-poppins text-sm text-[#795844]">
                    No reviews published yet. Share your experience after celebrating together.
                  </p>
                ) : (
                  reviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-xl border border-[#EADCC4] bg-[#FFFAF1] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {review.reviewerAvatar ? (
                            <Image
                              src={review.reviewerAvatar}
                              alt={review.reviewerName}
                              width={38}
                              height={38}
                              className="rounded-full border border-[#DFC79C] object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5C0A38] font-serif text-sm font-semibold text-[#FAD481]">
                              {review.reviewerName?.[0]?.toUpperCase() ?? 'G'}
                            </div>
                          )}
                          <div>
                            <p className="font-poppins text-sm font-medium text-[#3E2000]">
                              {review.reviewerName}
                            </p>
                            <p className="font-poppins text-xs text-[#795844]">
                              {new Date(review.createdAt).toLocaleDateString('en-IN', {
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                'h-3.5 w-3.5',
                                i < review.rating
                                  ? 'fill-[#C09020] text-[#C09020]'
                                  : 'fill-transparent text-[#DFC79C]',
                              )}
                            />
                          ))}
                          {review.isVerifiedBooking && (
                            <span className="ml-1.5 font-poppins text-[11px] font-medium text-[#5C0A38]">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                      </div>
                      {review.title && (
                        <p className="mt-3 font-serif text-base font-semibold text-[#5C0A38]">
                          {review.title}
                        </p>
                      )}
                      {review.reviewText && (
                        <p className="mt-1.5 font-poppins text-sm leading-relaxed text-[#583C35]">
                          {review.reviewText}
                        </p>
                      )}
                      {review.vendorResponse && (
                        <div className="mt-3 rounded-lg border-l-2 border-[#C09020] bg-[#FFFDF8] p-3.5 font-poppins text-xs text-[#583C35]">
                          <p className="font-semibold text-[#5C0A38]">Response from vendor</p>
                          <p className="mt-1 leading-relaxed">{review.vendorResponse}</p>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </section>

            {/* FAQ */}
            {vendor.faq?.length > 0 && (
              <section className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-6 sm:p-8">
                <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                  Details
                </p>
                <h2 className="mt-0.5 mb-2 font-serif text-2xl font-semibold text-[#5C0A38]">
                  Frequently Asked Questions
                </h2>
                {vendor.faq.map((item, i) => (
                  <FAQItem key={`${item.question}-${i}`} faq={item} />
                ))}
              </section>
            )}
          </div>

          {/* Sticky Enquiry Sidebar */}
          <aside className="lg:w-[320px] lg:shrink-0">
            <div className="sticky top-[96px] space-y-5 rounded-2xl border border-[#DFC79C] bg-[#FFFDF8] p-6 shadow-[0_10px_30px_rgba(92,10,56,0.06)]">
              <div>
                <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#925B14]">
                  Availability &amp; Enquiry
                </p>
                {vendor.priceStartingFrom ? (
                  <p className="mt-1 font-serif text-3xl font-semibold text-[#5C0A38] [font-variant-numeric:lining-nums_tabular-nums]">
                    ₹{Number(vendor.priceStartingFrom).toLocaleString('en-IN')}
                    <span className="block font-poppins text-xs font-normal text-[#795844]">
                      Starting investment{vendor.pricePerUnit ? ` / ${vendor.pricePerUnit}` : ''}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 font-serif text-xl font-semibold text-[#5C0A38]">
                    Custom Quote on Enquiry
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowBookingModal(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#5C0A38] py-3.5 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm transition hover:bg-[#420724]"
              >
                <CalendarCheck2 className="h-4 w-4 text-[#FAD481]" />
                Send Enquiry / Request Quote
              </button>

              {vendor.isVerified === 'verified' && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#EADCC4] bg-[#FFFAF1] p-3.5">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5C0A38]" />
                  <p className="font-poppins text-xs leading-relaxed text-[#583C35]">
                    Verified on ShubhKarya. Always confirm exact dates and deliverables in your
                    written quote.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2.5 border-t border-[#EADCC4] pt-4 font-poppins text-sm text-[#583C35]">
                {vendor.phone && (
                  <a
                    href={`tel:${vendor.phone}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#5C0A38]"
                  >
                    <Phone className="h-4 w-4 text-[#B57E21]" />
                    {vendor.phone}
                  </a>
                )}
                {vendor.websiteUrl && (
                  <a
                    href={vendor.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-[#5C0A38]"
                  >
                    <Globe className="h-4 w-4 text-[#B57E21]" />
                    Visit Website
                  </a>
                )}
                {vendor.instagramUrl && (
                  <a
                    href={vendor.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-[#5C0A38]"
                  >
                    <ExternalLink className="h-4 w-4 text-[#B57E21]" />
                    Instagram Portfolio
                  </a>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && gallery[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A030E]/92 p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              aria-label="Close gallery"
              className="absolute right-4 top-4 rounded-full bg-[#FFFAF1]/10 p-2 text-[#FFFAF1] hover:bg-[#FFFAF1]/20"
              onClick={() => setLightboxIdx(null)}
            >
              <X className="h-6 w-6" />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-[#FFFAF1]/15 p-2.5 text-[#FFFAF1] hover:bg-[#FFFAF1]/25"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
                  }}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-[#FFFAF1]/15 p-2.5 text-[#FFFAF1] hover:bg-[#FFFAF1]/25"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % gallery.length);
                  }}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <div
              className="relative aspect-[16/10] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={gallery[lightboxIdx]}
                alt={`${vendor.businessName} gallery view ${lightboxIdx + 1}`}
                fill
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking / Enquiry Modal */}
      <AnimatePresence>
        {showBookingModal && (
          <BookingModal
            vendorId={vendor.id}
            onClose={() => setShowBookingModal(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile sticky footer */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#EADCC4] bg-[#FFFDF8]/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-4">
          {vendor.priceStartingFrom ? (
            <div>
              <p className="font-poppins text-[10px] uppercase tracking-wider text-[#795844]">
                Starting from
              </p>
              <p className="font-serif text-xl font-semibold text-[#5C0A38]">
                ₹{Number(vendor.priceStartingFrom).toLocaleString('en-IN')}
              </p>
            </div>
          ) : (
            <span className="font-poppins text-xs text-[#795844]">Custom quote</span>
          )}
          <button
            type="button"
            onClick={() => setShowBookingModal(true)}
            className="flex-1 rounded-xl bg-[#5C0A38] py-3 font-poppins text-sm font-medium text-[#FFFAF1] shadow-sm"
          >
            Send Enquiry
          </button>
        </div>
      </div>
    </div>
  );
}
