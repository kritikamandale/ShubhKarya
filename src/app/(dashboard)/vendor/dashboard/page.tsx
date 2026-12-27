'use client';
import Link from 'next/link';
import useSWR from 'swr';
import { BookingList, Inbox, fetchData } from '@/components/events/Coordination';
export default function Business() {
  const { data, error } = useSWR('/api/vendors/me', fetchData);
  const v = data?.vendor;
  return (
    <div className="space-y-6">
      <section className="sk-panel">
        <p className="eyebrow">Business overview</p>
        <h2>{v?.businessName || 'Vendor dashboard'}</h2>
        <p>
          {error
            ? 'Profile unavailable'
            : !data
              ? 'Loading profile…'
              : v
                ? [v.category, v.city, v.isVerified].join(' · ')
                : 'Add your business details to get started.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/vendor/profile" className="sk-btn">
            Profile & portfolio
          </Link>
          <Link href="/vendor/earnings" className="chip">
            Earnings
          </Link>
          {v && (
            <Link className="chip" href={'/vendors/' + v.slug}>
              Public profile
            </Link>
          )}
        </div>
        <h3>Service packages</h3>
        {v?.packages?.map((p: { name: string; price: number }, i: number) => (
          <p key={i}>
            {p.name} · ₹{p.price}
          </p>
        ))}
        {!v?.packages?.length && <Link href="/vendor/profile">Manage packages →</Link>}
      </section>
      <BookingList vendor />
      <Inbox />
    </div>
  );
}
