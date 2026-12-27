'use client';
import useSWR from 'swr';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { occasions } from '@/lib/constants/occasions';
import { progress } from '@/lib/events/pass';
type Booking = {
  id: string;
  serviceDate: string;
  passCode: string;
  status: string;
  businessName: string;
  serviceDescription: string;
  notes: string;
  vendorNotes: string;
  contractUrl: string;
  quotedAmount: string;
  finalAmount: string;
};
type Row = {
  id: string;
  eventDate: string;
  passCode: string;
  title: string;
  status: string;
  milestones: string[];
  eventType: string;
  coverImageUrl?: string;
};
export async function fetchData(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw Error();
  return r.json();
}
export function Passes({ events }: { events: Row[] }) {
  return (
    <section id="passes" className="sk-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>My Event Passes</h2>
        <Link className="chip" href="/track-event">
          Track Event
        </Link>
        <Link className="chip" href="/vendors">
          Explore vendors
        </Link>
      </div>
      {!events.length && <Link href="/host/events/new">Create your first celebration →</Link>}
      <div className="sk-rail">
        {events.map((e) => (
          <Link href={'/host/events/' + e.id + '/pass'} key={e.id}>
            <Image
              src={
                e.coverImageUrl ||
                occasions.find((o) => o.key === e.eventType)?.photo ||
                '/images/occasions/diya.webp'
              }
              alt={e.title}
              width={450}
              height={240}
              className="aspect-video object-cover"
            />
            <h3>{e.title}</h3>
            <code className="text-xs break-all">{e.passCode}</code>
            <p>
              {e.eventDate} · {e.status} · {progress(e).percent}%
            </p>
            View Event Pass →
          </Link>
        ))}
      </div>
      <Calendar
        days={events
          .filter((e) => e.status !== 'cancelled')
          .map((e) => ({ date: e.eventDate, label: e.title }))}
      />
    </section>
  );
}
function Calendar({ days }: { days: { date: string; label: string }[] }) {
  const [month, set] = useState(new Date().toISOString().slice(0, 7));
  const start = new Date(month + '-01T12:00');
  return (
    <details className="mt-4">
      <summary>Event calendar</summary>
      <input
        type="month"
        aria-label="Calendar month"
        className="rounded border p-2"
        value={month}
        onChange={(e) => set(e.target.value)}
      />
      <div className="my-4 grid grid-cols-7 text-center text-sm">
        {'SMTWTFS'.split('').map((d, i) => (
          <b key={i}>{d}</b>
        ))}
        {Array.from({ length: start.getDay() }, (_, i) => (
          <span key={i} />
        ))}
        {Array.from(
          { length: new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate() },
          (_, i) => (
            <span
              key={i}
              className={
                days.some((d) => d.date === month + '-' + String(i + 1).padStart(2, '0'))
                  ? 'rounded bg-[#5C0A38] text-white'
                  : ''
              }
            >
              {i + 1}
            </span>
          )
        )}
      </div>
      {days
        .filter((d) => d.date.startsWith(month))
        .map((d, i) => (
          <p key={i}>
            {d.date} · {d.label}
          </p>
        ))}
    </details>
  );
}
export function BookingList({ eventId, vendor = false }: { eventId?: string; vendor?: boolean }) {
  const { data, error, mutate } = useSWR<{ bookings: Booking[] }>(
    '/api/bookings' + (eventId ? '?eventId=' + eventId : ''),
    fetchData
  );
  const rows = data?.bookings || [];
  const completed = rows.filter((b) => b.status === 'completed');
  return (
    <section className="sk-panel">
      <h2>{vendor ? 'Bookings & availability' : 'Vendor bookings'}</h2>
      {error
        ? 'Unable to load bookings.'
        : !data
          ? 'Checking bookings…'
          : !rows.length
            ? 'No bookings yet.'
            : null}
      {vendor && data && (
        <>
          <p>
            {rows.filter((b) => b.status === 'inquiry').length} inquiries · {completed.length}{' '}
            completed · ₹
            {completed
              .reduce((n, b) => n + Number(b.finalAmount || b.quotedAmount || 0), 0)
              .toLocaleString('en-IN')}{' '}
            completed booking value
          </p>
          <Calendar
            days={rows
              .filter((b) => ['confirmed', 'in_progress'].includes(b.status))
              .map((b) => ({ date: b.serviceDate, label: b.passCode }))}
          />
        </>
      )}
      {rows.map((b) => (
        <article key={b.id} id={b.id} className="mt-3 border-t py-4">
          <strong>
            {b.businessName} · {b.serviceDate} · {b.status}
          </strong>
          <p>{b.passCode}</p>
          <p>
            {b.serviceDescription} {b.notes}
          </p>
          <p>
            {b.quotedAmount && '₹' + b.quotedAmount} {b.vendorNotes}
          </p>
          {b.contractUrl?.startsWith('https://') && (
            <a href={b.contractUrl} className="underline">
              Contract document
            </a>
          )}
          {((vendor && b.status === 'inquiry') || (!vendor && b.status === 'quoted')) && (
            <form
              className="my-3 flex flex-wrap gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                try {
                  const res = await fetch('/api/bookings/' + b.id, {
                    method: 'PATCH',
                    body: JSON.stringify(
                      vendor
                        ? {
                            action: 'quote',
                            quotedAmount: Number(fd.get('amount')),
                            vendorNotes: fd.get('message'),
                          }
                        : { action: 'confirm' }
                    ),
                  });
                  if (!res.ok) throw Error();
                  await mutate();
                } catch {
                  toast.error('Could not update this booking');
                }
              }}
            >
              {vendor && (
                <>
                  <input
                    className="max-w-full border p-2"
                    type="number"
                    min="1"
                    required
                    name="amount"
                    placeholder="Quote in ₹"
                    aria-label="Quote in rupees"
                  />
                  <input
                    className="max-w-full border p-2"
                    name="message"
                    aria-label="Message to client"
                    placeholder="Message to client"
                  />
                </>
              )}
              <button className="sk-btn">{vendor ? 'Send quote' : 'Confirm booking'}</button>
            </form>
          )}
        </article>
      ))}
    </section>
  );
}
export function Inbox({ eventId }: { eventId?: string }) {
  const { data, error } = useSWR<{
    notifications: {
      id: string;
      title: string;
      body: string;
      data?: { eventId?: string };
      actionUrl?: string;
    }[];
  }>('/api/notifications?limit=20', fetchData);
  const rows = data?.notifications.filter(
    (n) => !eventId || n.data?.eventId === eventId || n.actionUrl?.includes(eventId)
  );
  return (
    <section className="sk-panel">
      <h2>Recent notifications</h2>
      {error
        ? 'Notifications unavailable.'
        : !rows
          ? 'Loading…'
          : !rows.length
            ? 'No recent updates.'
            : rows.map((n) => (
                <p key={n.id}>
                  <b>{n.title}</b> {n.body}
                </p>
              ))}
    </section>
  );
}
export function Documents({ eventId }: { eventId: string }) {
  const { data, error } = useSWR<{ documents: { name: string; url: string }[] }>(
    '/api/events/' + eventId + '/documents',
    fetchData
  );
  return (
    <section className="sk-panel" id="documents">
      <h2>Documents</h2>
      {error ? (
        'Documents unavailable.'
      ) : !data ? (
        'Loading…'
      ) : data.documents.length ? (
        data.documents.map((item, i) => (
          <a className="block underline" href={item.url} key={i} target="_blank" rel="noreferrer">
            {item.name}
          </a>
        ))
      ) : (
        <p>
          Booking contracts and budget receipts will appear here.{' '}
          <Link className="underline" href={'/host/events/' + eventId + '/budget'}>
            Manage receipts
          </Link>
        </p>
      )}
    </section>
  );
}
