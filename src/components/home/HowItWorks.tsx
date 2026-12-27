'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useMotionPreference} from '@/hooks/useMotionPreference'
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Lotus } from '@/components/layout/Brand';
import { cn } from '@/lib/utils/cn';

interface JourneyStage {
  numeral: string;
  chapter: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  frameStyle: 'invitation' | 'jharokha' | 'plaque' | 'pass' | 'scroll';
  href: string;
  linkLabel: string;
}

const JOURNEY_STAGES: readonly JourneyStage[] = [
  {
    numeral: 'I',
    chapter: 'Choose Your Occasion',
    title: 'Begin with Your Celebration.',
    description:
      'Choose your occasion, whether it is a wedding, engagement, Haldi, Mehendi, birthday or another special gathering.',
    image: '/images/how/stage-1-occasion.webp',
    imageAlt:
      'Illustrated heirloom Indian wedding invitation card with gold paisley filigree, marigold blossoms, jasmine buds, and a brass kalash',
    frameStyle: 'invitation',
    href: '#occasions',
    linkLabel: 'Explore occasions',
  },
  {
    numeral: 'II',
    chapter: 'Create Your Event',
    title: 'Give Your Celebration Its Identity.',
    description:
      'Add your event details, date, location and preferences to create your personalized event workspace.',
    image: '/images/how/stage-2-event.webp',
    imageAlt:
      'Illustrated wine-maroon velvet wedding planning folio with open ivory pages, brass fountain pen, and silk ribbon bookmark',
    frameStyle: 'jharokha',
    href: '/host/events/new',
    linkLabel: 'Create your event',
  },
  {
    numeral: 'III',
    chapter: 'Discover & Coordinate Vendors',
    title: 'Bring Your Dream Team Together.',
    description:
      'Discover professional agencies and vendors, explore their work, compare services and coordinate your bookings.',
    image: '/images/how/stage-3-vendors.webp',
    imageAlt:
      'Illustrated moodboard of Indian wedding artistry with a mandap miniature, marigold garland, vintage camera, saffron bowl, silk fabric, and henna paisley swatch',
    frameStyle: 'plaque',
    href: '/vendors',
    linkLabel: 'Browse marketplace',
  },
  {
    numeral: 'IV',
    chapter: 'Receive Your Event Pass',
    title: 'Your Celebration Gets Its Own Identity.',
    description:
      'Receive your unique ShubhKarya Event ID and access your event information through your personalized Event Pass.',
    image: '/images/how/stage-4-pass.webp',
    imageAlt:
      'Illustrated maroon and antique gold scalloped arch heirloom celebration pass with lotus filigree crest, silk tassel, and glowing diya',
    frameStyle: 'pass',
    href: '/host/events/new',
    linkLabel: 'Preview Event Pass',
  },
  {
    numeral: 'V',
    chapter: 'Track Your Celebration',
    title: 'Stay Connected to Every Detail.',
    description:
      'Monitor your event progress, upcoming milestones, bookings and important updates from one place.',
    image: '/images/how/stage-5-track.webp',
    imageAlt:
      'Illustrated ceremonial Indian timeline scroll adorned with diyas, marigold blossoms, and golden milestone vines',
    frameStyle: 'scroll',
    href: '/track-event',
    linkLabel: 'Track an event',
  },
];

function OrnamentalFrame({
  style,
  active,
  children,
}: {
  style: JourneyStage['frameStyle'];
  active: boolean;
  children: React.ReactNode;
}) {
  const frameClasses: Record<JourneyStage['frameStyle'], string> = {
    // Traditional wedding invitation card frame with double hairline corners
    invitation:
      'rounded-xl border border-[#D4B37B] bg-[#FFFAF1] p-2 outline outline-1 outline-[#C09020]/30 -outline-offset-[7px]',
    // Rajasthani jharokha arch-window silhouette
    jharokha:
      'rounded-t-[999px] rounded-b-2xl border border-[#C09020]/70 bg-[#FFFAF1] p-2 shadow-[inset_0_0_0_1px_rgba(192,144,32,0.2)]',
    // Ornamental gallery plaque with subtle beveled corner feel
    plaque:
      'rounded-[28px_6px_28px_6px] border border-[#DFC79C] bg-[#FFFAF1] p-2 outline outline-1 outline-[#5C0A38]/12 outline-offset-[5px]',
    // Heirloom maroon-kissed Event Pass crest arch
    pass:
      'rounded-t-[68px] rounded-b-xl border-2 border-[#C09020]/65 bg-[#FFFDF8] p-2 outline outline-1 outline-[#5C0A38]/20 -outline-offset-[6px]',
    // Textile-bordered ceremonial scroll
    scroll:
      'rounded-2xl border border-dashed border-[#B57E21]/80 bg-[#FFFAF1] p-2.5 outline outline-1 outline-[#DFC79C] outline-offset-[4px]',
  };

  return (
    <div
      className={cn(
        'relative mx-auto w-full max-w-[260px] transition-all duration-500',
        frameClasses[style],
        active
          ? 'shadow-[0_18px_42px_rgba(92,10,56,0.14)] ring-1 ring-[#C09020]/60'
          : 'shadow-[0_8px_24px_rgba(92,10,56,0.06)] group-hover:shadow-[0_16px_36px_rgba(92,10,56,0.12)]',
      )}
    >
      {children}
    </div>
  );
}

function DiamondSeal({ numeral, active }: { numeral: string; active: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      <span
        aria-hidden
        className={cn(
          'flex h-10 w-10 rotate-45 items-center justify-center rounded-[5px] border transition-all duration-300',
          active
            ? 'border-[#C09020] bg-[#5C0A38] shadow-[0_6px_18px_rgba(92,10,56,0.28)]'
            : 'border-[#C09020]/80 bg-[#FFFDF8] group-hover:bg-[#5C0A38]',
        )}
      >
        <span className="h-7 w-7 rounded-[3px] border border-[#C09020]/45" />
      </span>
      <span
        className={cn(
          'pointer-events-none absolute font-serif text-sm font-semibold tracking-wider transition-colors duration-300',
          active
            ? 'text-[#FAD481]'
            : 'text-[#5C0A38] group-hover:text-[#FAD481]',
        )}
      >
        {numeral}
      </span>
    </div>
  );
}

function JourneyStationCard({
  stage,
  index,
  isActive,
  onFocus,
}: {
  stage: JourneyStage;
  index: number;
  isActive: boolean;
  onFocus: () => void;
}) {
  const reduced = useMotionPreference();

  return (
    <motion.article
      onMouseEnter={onFocus}
      onFocus={onFocus}
      initial={reduced ? false : { opacity: 0.92, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col items-center text-center"
    >
      {/* Visual illustration in distinct traditional frame */}
      <OrnamentalFrame style={stage.frameStyle} active={isActive}>
        <div
          className={cn(
            'relative aspect-square w-full overflow-hidden bg-[#FFFAF1]',
            stage.frameStyle === 'jharokha' && 'rounded-t-[999px] rounded-b-xl',
            stage.frameStyle === 'pass' && 'rounded-t-[60px] rounded-b-lg',
            stage.frameStyle === 'plaque' && 'rounded-[20px_4px_20px_4px]',
            stage.frameStyle === 'invitation' && 'rounded-lg',
            stage.frameStyle === 'scroll' && 'rounded-xl',
          )}
        >
          <Image
            src={stage.image}
            alt={stage.imageAlt}
            fill
            sizes="(max-width: 768px) 240px, 260px"
            className="object-contain mix-blend-multiply [filter:brightness(1.045)_contrast(1.07)] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </OrnamentalFrame>

      {/* Ornamental diamond seal (replaces circular number badges) */}
      <div className="relative z-10 -mt-5 mb-4">
        <DiamondSeal numeral={stage.numeral} active={isActive} />
      </div>

      {/* Text content */}
      <p className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
        {stage.chapter}
      </p>
      <h3 className="mt-1.5 max-w-[18ch] font-serif text-[1.45rem] font-semibold leading-[1.2] tracking-[-0.015em] text-[#5C0A38] sm:text-[1.55rem]">
        {stage.title}
      </h3>
      <p className="mt-2.5 max-w-[33ch] font-poppins text-[13.5px] leading-[1.7] text-[#5E4239]">
        {stage.description}
      </p>
      <Link
        href={stage.href}
        className="mt-3.5 inline-flex items-center gap-1.5 border-b border-[#C09020]/50 pb-0.5 font-poppins text-xs font-medium text-[#5C0A38] transition hover:border-[#5C0A38] hover:text-[#925B14]"
      >
        {stage.linkLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </motion.article>
  );
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useMotionPreference();
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 75%', 'end 65%'],
  });

  const pathProgress = useTransform(scrollYProgress, [0, 1], [0.12, 1]);

  return (
    <section
      ref={sectionRef}
      id="how"
      aria-labelledby="how-heading"
      className="sk-journey relative isolate overflow-hidden border-y border-[#E6D4B7] bg-[#FFFAF1] py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle heirloom gold hairline border top/bottom */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-3 bottom-3 border border-[#C09020]/20 sm:inset-x-8"
      />

      {/* Whisper-quiet corner botanical SVG flourishes — never behind body text */}
      <svg
        aria-hidden
        viewBox="0 0 180 180"
        className="pointer-events-none absolute left-4 top-4 h-28 w-28 text-[#C09020]/[0.16] sm:left-8 sm:h-40 sm:w-40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M8 140 Q8 8 140 8" />
        <path d="M20 110 Q20 20 110 20" />
        <circle cx="38" cy="38" r="10" />
        <path d="M38 18 Q48 30 38 38 Q28 30 38 18Z" />
        <path d="M18 38 Q30 48 38 38 Q30 28 18 38Z" />
        <circle cx="66" cy="22" r="2.5" fill="currentColor" />
        <circle cx="22" cy="66" r="2.5" fill="currentColor" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 180 180"
        className="pointer-events-none absolute bottom-4 right-4 h-28 w-28 rotate-180 text-[#C09020]/[0.16] sm:right-8 sm:h-40 sm:w-40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M8 140 Q8 8 140 8" />
        <path d="M20 110 Q20 20 110 20" />
        <circle cx="38" cy="38" r="10" />
        <path d="M38 18 Q48 30 38 38 Q28 30 38 18Z" />
        <path d="M18 38 Q30 48 38 38 Q30 28 18 38Z" />
        <circle cx="66" cy="22" r="2.5" fill="currentColor" />
        <circle cx="22" cy="66" r="2.5" fill="currentColor" />
      </svg>

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-10">
        {/* Section Heading */}
        <motion.div
          initial={reduced ? false : { opacity: 0.95, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="ornament">
            <Lotus />
          </div>
          <p className="font-poppins text-[11px] font-semibold uppercase tracking-[0.24em] text-[#925B14]">
            The Celebration Journey
          </p>
          <h2
            id="how-heading"
            className="mt-2 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[#5C0A38] sm:text-[2.85rem] lg:text-[3.25rem]"
          >
            From Your First Idea to Your{' '}
            <em className="font-normal italic text-[#925B14]">Grand Celebration.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-poppins text-sm leading-relaxed text-[#6B4E44] sm:text-[15px]">
            Five thoughtful chapters crafted like an heirloom invitation — guiding every ritual,
            artisan, and milestone along the way.
          </p>
        </motion.div>

        {/* ─── DESKTOP: Flowing 2-Tier Asymmetrical Ornamental Journey ─── */}
        <div className="relative mt-16 hidden lg:block">
          {/* Upper Tier: Stages I, II (elevated offset), III with path strictly behind frames */}
          <div className="relative">
            <svg
              aria-hidden
              viewBox="0 0 1200 280"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 h-[280px] w-full"
            >
              <path
                d="M 220 135 C 340 85, 420 205, 560 195 C 700 185, 790 85, 980 135"
                fill="none"
                stroke="#D9BC84"
                strokeWidth="1.5"
                strokeDasharray="5 7"
              />
              <motion.path
                d="M 220 135 C 340 85, 420 205, 560 195 C 700 185, 790 85, 980 135"
                fill="none"
                stroke="url(#sk-journey-gold-top)"
                strokeWidth="2.4"
                strokeLinecap="round"
                style={reduced ? undefined : { pathLength: pathProgress }}
              />
              {[
                [385, 146],
                [810, 134],
              ].map(([cx, cy]) => (
                <g key={`${cx}-${cy}`} transform={`translate(${cx}, ${cy}) rotate(45)`}>
                  <rect x="-5" y="-5" width="10" height="10" fill="#FFFAF1" stroke="#C09020" strokeWidth="1.4" />
                  <rect x="-2" y="-2" width="4" height="4" fill="#E89A2B" />
                </g>
              ))}
              <defs>
                <linearGradient id="sk-journey-gold-top" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#C09020" />
                  <stop offset="50%" stopColor="#E89A2B" />
                  <stop offset="100%" stopColor="#5C0A38" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 grid grid-cols-3 items-start gap-10">
              <div className="pt-2">
                <JourneyStationCard
                  stage={JOURNEY_STAGES[0]}
                  index={0}
                  isActive={hoveredIdx === 0}
                  onFocus={() => setHoveredIdx(0)}
                />
              </div>
              <div className="pt-12">
                <JourneyStationCard
                  stage={JOURNEY_STAGES[1]}
                  index={1}
                  isActive={hoveredIdx === 1}
                  onFocus={() => setHoveredIdx(1)}
                />
              </div>
              <div className="pt-2">
                <JourneyStationCard
                  stage={JOURNEY_STAGES[2]}
                  index={2}
                  isActive={hoveredIdx === 2}
                  onFocus={() => setHoveredIdx(2)}
                />
              </div>
            </div>
          </div>

          {/* Floral Connector Divider Between Tiers — sits cleanly in open vertical space */}
          <div className="relative z-10 mx-auto my-10 flex max-w-2xl items-center justify-center gap-4 text-[#C09020]">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D9BC84] to-[#C09020]/70" />
            <span className="inline-flex h-2.5 w-2.5 rotate-45 border border-[#C09020] bg-[#E89A2B]/40" />
            <span className="font-poppins text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#925B14]">
              Into the Celebration
            </span>
            <span className="inline-flex h-2.5 w-2.5 rotate-45 border border-[#C09020] bg-[#E89A2B]/40" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D9BC84] to-[#C09020]/70" />
          </div>

          {/* Lower Tier: Stages IV & V with curved connector strictly behind frames */}
          <div className="relative mx-auto max-w-[920px]">
            <svg
              aria-hidden
              viewBox="0 0 920 260"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 h-[260px] w-full"
            >
              <path
                d="M 240 135 C 365 75, 555 215, 680 155"
                fill="none"
                stroke="#D9BC84"
                strokeWidth="1.5"
                strokeDasharray="5 7"
              />
              <motion.path
                d="M 240 135 C 365 75, 555 215, 680 155"
                fill="none"
                stroke="url(#sk-journey-gold-bottom)"
                strokeWidth="2.4"
                strokeLinecap="round"
                style={reduced ? undefined : { pathLength: pathProgress }}
              />
              <g transform="translate(460, 145) rotate(45)">
                <rect x="-5" y="-5" width="10" height="10" fill="#FFFAF1" stroke="#C09020" strokeWidth="1.4" />
                <rect x="-2" y="-2" width="4" height="4" fill="#E89A2B" />
              </g>
              <defs>
                <linearGradient id="sk-journey-gold-bottom" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5C0A38" />
                  <stop offset="50%" stopColor="#E89A2B" />
                  <stop offset="100%" stopColor="#C09020" />
                </linearGradient>
              </defs>
            </svg>

            <div className="relative z-10 grid grid-cols-2 items-start gap-16">
              <div>
                <JourneyStationCard
                  stage={JOURNEY_STAGES[3]}
                  index={3}
                  isActive={hoveredIdx === 3}
                  onFocus={() => setHoveredIdx(3)}
                />
              </div>
              <div className="pt-8">
                <JourneyStationCard
                  stage={JOURNEY_STAGES[4]}
                  index={4}
                  isActive={hoveredIdx === 4}
                  onFocus={() => setHoveredIdx(4)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ─── TABLET: Refined 2-Column Alternating Layout ─── */}
        <div className="relative mt-14 hidden md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-14 lg:hidden">
          {JOURNEY_STAGES.map((stage, idx) => (
            <div
              key={stage.numeral}
              className={cn(idx === 4 && 'md:col-span-2 md:mx-auto md:max-w-sm')}
            >
              <JourneyStationCard
                stage={stage}
                index={idx}
                isActive={hoveredIdx === idx}
                onFocus={() => setHoveredIdx(idx)}
              />
            </div>
          ))}
        </div>

        {/* ─── MOBILE: Vertical Ornamental Journey with Left Gold Spine ─── */}
        <div className="relative mt-12 pl-10 md:hidden">
          {/* Continuous vertical gold zari line */}
          <div
            aria-hidden
            className="absolute bottom-8 left-[19px] top-6 w-px bg-gradient-to-b from-[#C09020]/30 via-[#C09020] to-[#5C0A38]/40"
          />

          <div className="flex flex-col gap-12">
            {JOURNEY_STAGES.map((stage, idx) => (
              <motion.article
                key={stage.numeral}
                initial={reduced ? false : { opacity: 0.92, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                className="group relative"
              >
                {/* Diamond marker anchored to the vertical spine */}
                <div className="absolute -left-10 top-1">
                  <DiamondSeal numeral={stage.numeral} active={idx === 0} />
                </div>

                <div className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] p-4 shadow-[0_6px_22px_rgba(92,10,56,0.05)]">
                  <div className="mx-auto mb-3 aspect-square w-full max-w-[200px] overflow-hidden rounded-xl bg-[#FFFAF1]">
                    <Image
                      src={stage.image}
                      alt={stage.imageAlt}
                      width={240}
                      height={240}
                      className="h-full w-full object-contain mix-blend-multiply [filter:brightness(1.045)_contrast(1.07)]"
                    />
                  </div>
                  <p className="font-poppins text-[10px] font-semibold uppercase tracking-[0.2em] text-[#925B14]">
                    {stage.chapter}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-[#5C0A38]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 font-poppins text-[13.5px] leading-relaxed text-[#5E4239]">
                    {stage.description}
                  </p>
                  <Link
                    href={stage.href}
                    className="mt-3 inline-flex items-center gap-1.5 border-b border-[#C09020]/50 pb-0.5 font-poppins text-xs font-medium text-[#5C0A38]"
                  >
                    {stage.linkLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Closing invitation callout */}
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2 text-[#B57E21]">
            <span className="h-px w-10 bg-[#C09020]/50" />
            <span className="h-2 w-2 rotate-45 bg-[#C09020]" />
            <span className="h-px w-10 bg-[#C09020]/50" />
          </div>
          <Link
            href="/host/events/new"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#5C0A38] px-7 py-3.5 font-poppins text-sm font-medium text-[#FFFAF1] shadow-[0_8px_24px_rgba(92,10,56,0.18)] transition hover:-translate-y-0.5 hover:bg-[#420724]"
          >
            Begin Your Celebration
            <ArrowRight className="h-4 w-4 text-[#FAD481]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
