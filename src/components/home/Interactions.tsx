'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import useSWR from 'swr';
import { VendorCard, type VendorCardData } from '@/components/vendors/VendorCard';
export function Reveal({ children, hero = false }: { children: React.ReactNode; hero?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={false}
      whileInView={reduced ? {} : { y: [hero ? 10 : 24, 0], opacity: [0.45, 1] }}
      transition={{ duration: 0.73 }}
      viewport={{ once: true, amount: 0.09 }}
    >
      {children}
    </motion.div>
  );
}
export function Rail({ children, title }: { children: React.ReactNode; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="sk-wrap">
      <div className="flex items-center justify-between gap-4">
        <h2>{title}</h2>
        <div className="flex gap-2">
          {[-1, 1].map((d) => (
            <button
              className="rounded-full border p-3"
              aria-label={(d < 0 ? 'Previous ' : 'Next ') + title}
              key={d}
              onClick={() => {
                const el = ref.current;
                if (el) el.scrollBy({ left: d * (el.children[0].clientWidth + 20) });
              }}
            >
              {d < 0 ? <ArrowLeft /> : <ArrowRight />}
            </button>
          ))}
        </div>
      </div>
      <div className="sk-rail" ref={ref}>
        {children}
      </div>
    </section>
  );
}
export function Vendors() {
  const anchorHandled = useRef(false);
  const { data, error, mutate, isValidating } = useSWR<VendorCardData[]>(
    '/api/vendors?limit=3',
    async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw Error('unavailable');
      return (await r.json()).items;
    },
    { shouldRetryOnError: false }
  );

  // WebKit can position a fragment before the three vendor placeholders collapse.
  // Only correct the initial landing, never a later refresh or a manual scroll.
  const settled = Boolean(data || error);
  useEffect(() => {
    const hash = window.location.hash;
    if (anchorHandled.current || !['#faq', '#how'].includes(hash)) return;
    const cancel = () => { anchorHandled.current = true; };
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    inputs.forEach((event) => window.addEventListener(event, cancel, { passive: true }));
    let disposed = false;
    if (settled) {
      void document.fonts.ready.then(() => {
        if (disposed || anchorHandled.current || window.location.hash !== hash) return;
        anchorHandled.current = true;
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }
    return () => {
      disposed = true;
      inputs.forEach((event) => window.removeEventListener(event, cancel));
    };
  }, [settled]);

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#5C0A38]/20 bg-[#FFFDF8] px-6 py-5 text-left"
      >
        <div>
          <p className="font-serif text-lg font-semibold text-[#5C0A38]">
            Featured vendors are temporarily unavailable
          </p>
          <p className="mt-0.5 text-sm text-[#6B4E44]">
            We could not reach the vendor directory right now. Please try again shortly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => mutate()}
          disabled={isValidating}
          className="rounded-xl border border-[#C09020] px-4 py-2 text-xs font-medium text-[#5C0A38] transition hover:bg-[#F7EEDC] disabled:opacity-60"
        >
          {isValidating ? 'Retrying…' : 'Try Again'}
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-2xl border border-[#EADCC4] bg-[#F6ECDA]"
          />
        ))}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="rounded-2xl border border-[#EADCC4] bg-[#FFFDF8] px-6 py-8 text-center text-sm text-[#6B4E44]">
        Vendor listings will appear here as professionals join ShubhKarya.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {data.map((v) => (
        <VendorCard key={v.id} vendor={v} />
      ))}
    </div>
  );
}
